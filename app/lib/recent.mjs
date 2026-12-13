// Conversations that are NOT open right now but can be resumed exactly where they stopped
// (`claude --resume <sessionId>`). Source: transcripts ~/.claude/projects/<folder>/<sessionId>.jsonl.
// "Interrupted" = a ~/.claude/sessions/<pid>.json is still there but its process is gone
// (window closed, crash, reboot): Claude removes that file on a clean exit.
import { readdirSync, readFileSync, statSync, openSync, readSync, closeSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { claudeDir } from './paths.mjs';

export const SESSION_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const HEAD_BYTES = 96 * 1024;

const fmt = (ms) => {
  const d = new Date(ms), z = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())} ${z(d.getHours())}:${z(d.getMinutes())}`;
};

function chunk(file, fromEnd) {
  const fd = openSync(file, 'r');
  try {
    const size = statSync(file).size, len = Math.min(HEAD_BYTES, size), pos = fromEnd ? size - len : 0;
    const buf = Buffer.alloc(len);
    const n = readSync(fd, buf, 0, len, pos);
    const text = buf.toString('utf8', 0, n);
    return fromEnd && pos > 0 ? text.slice(text.indexOf('\n') + 1) : text;   // drop the line cut by the offset
  } finally { closeSync(fd); }
}

const NOISE = /^(The command below was run directly|About the update above|Caveat:|\[Request interrupted|This session is being continued)/;

/** Human prompts found in a chunk of transcript, in order, plus the folder the conversation ran in. */
export function readHead(text, last = false) {
  let cwd = '', title = '', pathOnly = '';
  for (const line of text.split('\n')) {
    if (!line.startsWith('{')) continue;
    let o; try { o = JSON.parse(line); } catch { continue; }   // the last line may be cut by the byte limit
    if (!cwd && typeof o.cwd === 'string') cwd = o.cwd;
    if ((last || !title) && o.type === 'user' && !o.isSidechain && o.origin?.kind !== 'task-notification') {
      const c = o.message?.content;
      const t = typeof c === 'string' ? c : Array.isArray(c) ? (c.find((x) => x.type === 'text')?.text || '') : '';
      const clean = t.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
      const short = clean.length > 110 ? clean.slice(0, 107) + '...' : clean;
      if (!clean || NOISE.test(clean)) continue;
      if (!/\s/.test(clean) && /[\\/]/.test(clean)) { pathOnly ||= short; continue; }   // a bare path tells nothing; keep as last resort
      title = short;
      if (!last) { if (cwd) break; }
    }
    if (!last && cwd && title) break;
  }
  return { cwd, title: title || pathOnly };
}

const headCache = new Map();   // path|mtime -> parsed transcript head/tail (transcripts only grow, mtime changes)

export function listRecent({ env = process.env, liveIds = new Set(), days = 30, limit = 80, now = Date.now() } = {}) {
  const base = claudeDir(env);
  // sessionId -> name/interrupted, from leftover per-process files
  const left = new Map();
  try {
    const dir = join(base, 'sessions');
    for (const f of readdirSync(dir)) {
      if (!f.endsWith('.json')) continue;
      try {
        const s = JSON.parse(readFileSync(join(dir, f), 'utf8').replace(/^﻿/, ''));
        if (SESSION_ID.test(s.sessionId || '') && !liveIds.has(s.sessionId)) left.set(s.sessionId, { name: s.name || '', cwd: s.cwd || '' });
      } catch { /* skip */ }
    }
  } catch { /* no sessions dir */ }

  const since = now - days * 86400000;
  const files = [];
  const proj = join(base, 'projects');
  let dirs = [];
  try { dirs = readdirSync(proj, { withFileTypes: true }).filter((d) => d.isDirectory()); } catch { return []; }
  for (const d of dirs) {
    let entries = [];
    try { entries = readdirSync(join(proj, d.name)); } catch { continue; }
    for (const e of entries) {
      if (!e.endsWith('.jsonl')) continue;
      const id = e.slice(0, -6);
      if (!SESSION_ID.test(id) || liveIds.has(id)) continue;
      const p = join(proj, d.name, e);
      try { const st = statSync(p); if (st.mtimeMs >= since && st.size > 0) files.push({ id, p, ts: st.mtimeMs }); } catch { /* skip */ }
    }
  }
  files.sort((a, b) => b.ts - a.ts);

  const out = [];
  for (const f of files) {
    if (out.length >= limit) break;
    let h, tail;
    const ck = `${f.p}|${f.ts}`;
    try {
      if (!headCache.has(ck)) { if (headCache.size > 600) headCache.clear(); headCache.set(ck, { h: readHead(chunk(f.p, false)), tail: readHead(chunk(f.p, true), true) }); }
      ({ h, tail } = headCache.get(ck));
    } catch { continue; }
    const dir = h.cwd || tail.cwd || left.get(f.id)?.cwd || '';
    const lastPrompt = tail.title && tail.title !== h.title && !(/\\|\//.test(tail.title) && !/\s/.test(tail.title)) ? tail.title : '';
    if (!dir || !existsSync(dir) || !h.title) continue;   // nothing typed, or the folder is gone: nothing to resume
    const l = left.get(f.id);
    out.push({
      sessionId: f.id, dir, proj: dir.replace(/[\\/]+$/, '').split(/[\\/]/).pop() || dir,
      title: lastPrompt || (l?.name && l.name !== h.title ? l.name : h.title), first: h.title,
      ts: f.ts, fecha: fmt(f.ts), interrupted: !!l,
    });
  }
  return out;
}
