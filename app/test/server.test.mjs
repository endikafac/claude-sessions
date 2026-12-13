import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { request } from 'node:http';
import { createApp } from '../lib/server.mjs';

const calls = [];
let app, port, token, base;
before(async () => {
  const dir = mkdtempSync(join(tmpdir(), 'cs-srv-')), proj = join(dir, 'proj');
  mkdirSync(proj); writeFileSync(join(proj, 'LAST_SESSION.md'), 'hi');
  writeFileSync(join(dir, 'config.json'), JSON.stringify({ roots: [dir] }));
  process.env.CLAUDE_CONFIG_DIR = join(dir, 'claude');
  app = createApp({ dir, version: 't', actions: { openClaude: (...a) => calls.push(['open', ...a]), openFolder: (d) => calls.push(['folder', d]), openFile: (f) => calls.push(['file', f]), focusSession: () => ({ ok: true }) } });
  ({ port } = await app.listen()); token = app.token; base = `http://127.0.0.1:${port}`;
});
after(() => app.close());
const get = (p, h = {}) => fetch(base + p, { headers: { 'x-token': token, ...h } });
const post = (p, b, h = {}) => fetch(base + p, { method: 'POST', headers: { 'x-token': token, 'content-type': 'application/json', ...h }, body: JSON.stringify(b) });

test('should_serve_ui_with_token_and_strict_csp', async () => {
  const r = await fetch(base + '/'); const html = await r.text();
  assert.match(html, new RegExp(token)); assert.match(r.headers.get('content-security-policy'), /default-src 'self'/);
});
test('should_reject_api_calls_without_token', async () => {
  assert.equal((await fetch(base + '/api/state')).status, 401);
  assert.equal((await fetch(base + '/api/state', { headers: { 'x-token': 'nope' } })).status, 401);
});
test('should_reject_foreign_host_header_when_dns_rebinding', async () => {
  const status = await new Promise((ok, fail) => {
    const q = request({ host: '127.0.0.1', port, path: '/api/state', headers: { 'x-token': token, host: 'evil.example' } }, (res) => { res.resume(); ok(res.statusCode); });
    q.on('error', fail); q.end();
  });
  assert.equal(status, 403);
});
test('should_return_state_with_sessions', async () => {
  const s = await (await get('/api/state')).json();
  assert.equal(s.projects.length, 1); assert.equal(s.projects[0].handoff.source, 'last_session'); assert.ok(Array.isArray(s.projects[0].live));
});
test('should_refuse_to_open_folders_that_the_scanner_did_not_report', async () => {
  assert.equal((await post('/api/open', { dir: 'C:\\Windows\\System32', mode: 'new' })).status, 404);
  assert.equal((await post('/api/folder', { dir: '/etc' })).status, 404);
  assert.equal((await post('/api/file', { path: '/etc/passwd' })).status, 404);
  assert.equal((await post('/api/focus', { pid: 1 })).status, 404);
  assert.equal((await post('/api/resume', { sessionId: '--help' })).status, 404);
  assert.equal(calls.length, 0);
});
test('should_open_a_known_folder_with_the_requested_mode', async () => {
  const s = await (await get('/api/state')).json();
  assert.equal((await post('/api/open', { dir: s.projects[0].dir, mode: 'pick' })).status, 200);
  assert.equal(calls[0][0], 'open'); assert.equal(calls[0][2], 'pick');
});
test('should_reject_oversized_bodies_and_save_valid_prefs_only', async () => {
  const big = await post('/api/prefs', { lang: 'x'.repeat(20000) }).catch(() => ({ status: 0 }));
  assert.notEqual(big.status, 200);
  const p = await (await post('/api/prefs', { lang: 'fr', theme: 'evil', openMode: 'ctx' })).json();
  assert.equal(p.lang, 'fr'); assert.equal(p.theme, 'auto'); assert.equal(p.openMode, 'ctx');
});
