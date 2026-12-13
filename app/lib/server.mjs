// Local HTTP server: serves the UI and a tiny JSON API. Listens on 127.0.0.1 only.
// Defences: Host header check (DNS rebinding), per-launch token on every API call, only paths/pids that
// the scanner itself reported can be opened or focused, small request bodies, strict CSP.
import { createServer } from 'node:http';
import { readFileSync, writeFileSync, mkdirSync, unlinkSync } from 'node:fs';
import { randomBytes, timingSafeEqual } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { loadConfig, loadPrefs, savePrefs } from './config.mjs';
import { scan } from './scan.mjs';
import { listLive } from './live.mjs';
import { listRecent } from './recent.mjs';
import { groupProjects } from './group.mjs';
import { openClaude, openFolder, openFile, focusSession } from './platform.mjs';
import { dataDir, IS_WIN, IS_MAC } from './paths.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const UI = join(here, '..', 'ui');
const STATIC = { '/': ['index.html', 'text/html; charset=utf-8'], '/app.css': ['app.css', 'text/css; charset=utf-8'],
  '/app.js': ['app.js', 'text/javascript; charset=utf-8'], '/i18n.js': ['i18n.js', 'text/javascript; charset=utf-8'], '/icon.svg': ['icon.svg', 'image/svg+xml'] };
const CTX_PROMPT = 'Read the handoff file for this directory (the path was printed at session start) and tell me in 5 lines where we left off and the next step.';
const norm = (p) => String(p).replace(/[\\/]+$/, '').replace(/\\/g, '/').toLowerCase();

export function createApp({ dir = dataDir(), version = '0', idleMs = 45000, onIdle = null, actions = { openClaude, openFolder, openFile, focusSession } } = {}) {
  const token = randomBytes(24).toString('hex');
  let cache = { at: 0, data: null };
  let lastPing = 0, everPinged = false;
  const state = () => {
    if (!cache.data || Date.now() - cache.at > 4000) cache = { at: Date.now(), data: scan(loadConfig(dir)) };
    return cache.data;
  };
  const tokenOk = (given) => {
    const a = Buffer.from(String(given || '')), b = Buffer.from(token);
    return a.length === b.length && timingSafeEqual(a, b);
  };

  const send = (res, code, body, type = 'application/json; charset=utf-8') => {
    res.writeHead(code, {
      'Content-Type': type, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer',
      'Content-Security-Policy': "default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
    });
    res.end(typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body));
  };
  const readBody = (req) => new Promise((ok, fail) => {
    let n = 0; const chunks = [];
    req.on('data', (c) => { n += c.length; if (n > 8192) { fail(new Error('too large')); req.destroy(); } else chunks.push(c); });
    req.on('end', () => { try { ok(chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {}); } catch (e) { fail(e); } });
    req.on('error', fail);
  });

  async function handle(req, res, port) {
    const host = String(req.headers.host || '');
    if (host !== `127.0.0.1:${port}` && host !== `localhost:${port}`) return send(res, 403, { error: 'bad host' });
    const url = new URL(req.url, 'http://x');
    if (req.method === 'GET' && STATIC[url.pathname]) {
      const [file, type] = STATIC[url.pathname];
      let body = readFileSync(join(UI, file), 'utf8');
      if (file === 'index.html') body = body.replace('__TOKEN__', token).replace('__VERSION__', version).replace('__PLATFORM__', IS_WIN ? 'win' : IS_MAC ? 'mac' : 'linux');
      return send(res, 200, body, type);
    }
    if (!url.pathname.startsWith('/api/')) return send(res, 404, { error: 'not found' });
    if (!tokenOk(req.headers['x-token'])) return send(res, 401, { error: 'unauthorized' });

    try {
      if (req.method === 'GET' && url.pathname === '/api/ping') { lastPing = Date.now(); everPinged = true; return send(res, 200, { ok: true }); }
      if (req.method === 'GET' && url.pathname === '/api/state') {
        lastPing = Date.now(); everPinged = true;
        if (url.searchParams.get('fresh') === '1') cache = { at: 0, data: null };
        const s = state();
        const live = listLive();
        const recent = listRecent({ liveIds: new Set(live.map((l) => l.sessionId)) });
        return send(res, 200, { projects: groupProjects({ sessions: s.sessions, live, recent }), warnings: s.warnings, roots: s.roots, prefs: loadPrefs(dir), version });
      }
      if (req.method !== 'POST') return send(res, 405, { error: 'method' });
      const body = await readBody(req);
      if (url.pathname === '/api/prefs') return send(res, 200, savePrefs(body, dir));
      const known = state().sessions;
      const live = listLive();
      if (url.pathname === '/api/focus') {
        const hit = live.find((l) => l.pid === Number(body.pid));
        if (!hit) return send(res, 404, { error: 'unknown session' });
        return send(res, 200, actions.focusSession(hit.pid));
      }
      const recent = listRecent({ liveIds: new Set(live.map((l) => l.sessionId)) });
      if (url.pathname === '/api/resume') {
        const hit = recent.find((r) => r.sessionId === body.sessionId);
        if (!hit) return send(res, 404, { error: 'unknown conversation' });
        actions.openClaude(hit.dir, 'session', CTX_PROMPT, hit.sessionId);
        return send(res, 200, { ok: true });
      }
      const allDirs = [...known.map((s) => s.dir), ...live.map((l) => l.dir), ...recent.map((r) => r.dir)];
      const knownDirs = new Set(allDirs.map(norm));
      if (url.pathname === '/api/open' || url.pathname === '/api/folder') {
        if (!knownDirs.has(norm(body.dir))) return send(res, 404, { error: 'unknown folder' });
        const real = allDirs.find((d) => norm(d) === norm(body.dir));
        if (url.pathname === '/api/folder') { actions.openFolder(real); return send(res, 200, { ok: true }); }
        const mode = ['resume', 'pick', 'new', 'ctx'].includes(body.mode) ? body.mode : 'resume';
        actions.openClaude(real, mode, CTX_PROMPT);
        return send(res, 200, { ok: true });
      }
      if (url.pathname === '/api/file') {
        const hit = known.find((s) => s.last === body.path);
        if (!hit) return send(res, 404, { error: 'unknown file' });
        actions.openFile(hit.last);
        return send(res, 200, { ok: true });
      }
      return send(res, 404, { error: 'not found' });
    } catch (e) {
      return send(res, 400, { error: String(e.message || e) });
    }
  }

  const server = createServer((req, res) => { handle(req, res, server.address().port); });
  let timer = null;
  return {
    server, get token() { return token; },
    listen() {
      return new Promise((ok) => server.listen(0, '127.0.0.1', () => {
        const info = { port: server.address().port, pid: process.pid };
        mkdirSync(dir, { recursive: true });
        writeFileSync(join(dir, 'server.json'), JSON.stringify(info));
        if (onIdle) timer = setInterval(() => { if (everPinged && Date.now() - lastPing > idleMs) onIdle(); }, 5000).unref?.() ?? null;
        ok(info);
      }));
    },
    close() { clearInterval(timer); try { unlinkSync(join(dir, 'server.json')); } catch { /* gone */ } server.close(); },
  };
}
