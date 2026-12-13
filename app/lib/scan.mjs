// History scanner: LAST_SESSION.md files under the configured roots + central handoffs
// (~/.claude/handoffs/*.md, first line "<!-- dir: /path -->"). If a folder has both, the newest wins.
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join, basename } from 'node:path';
import { claudeDir } from './paths.mjs';

const SKIP = new Set(['node_modules', '.git', 'dist', 'build', 'target', '.next', '_sessions']);
const MAX_DEPTH = 4;
const key = (p) => p.replace(/[\\/]+$/, '').replace(/\\/g, '/').toLowerCase();

export function summarize(text) {
  let fallback = '';
  for (const raw of text.split(/\r?\n/)) {
    const t = raw.trim();
    if (!t || /^<!--/.test(t) || /^[*_\s]*(date|fecha|branch|rama|generated)[*_\s]*:/i.test(t)) continue;
    const clean = t.replace(/^[#>\-*\s]+/, '').replace(/\*\*/g, '').trim();
    if (!clean) continue;
    if (/^#/.test(t)) { fallback ||= clean; continue; }   // a heading only helps if nothing better follows
    return clip(clean);
  }
  return clip(fallback);
}
const clip = (s) => (s.length > 110 ? s.slice(0, 107) + '...' : s);

export function handoffOwner(text) {
  const m = text.match(/^\s*<!--\s*dir:\s*(.+?)\s*-->/);
  return m ? m[1] : null;
}

function walk(dir, depth, out, warn) {
  if (depth > MAX_DEPTH) return;
  let items;
  try { items = readdirSync(dir, { withFileTypes: true }); } catch { return; }
  for (const it of items) {
    if (it.isDirectory()) { if (!SKIP.has(it.name) && !it.name.startsWith('.')) walk(join(dir, it.name), depth + 1, out, warn); }
    else if (it.name.toLowerCase() === 'last_session.md') out.push(join(dir, it.name));
  }
}

/** Is the project's Claude transcript folder touched in the last N minutes? A "recent activity" hint. */
function recentlyActive(dir, minutes = 15, env = process.env) {
  try {
    const enc = dir.replace(/[^A-Za-z0-9]/g, '-');
    const p = join(claudeDir(env), 'projects', enc);
    if (!existsSync(p)) return false;
    const since = Date.now() - minutes * 60000;
    return readdirSync(p, { withFileTypes: true }).some((e) => {
      try { return statSync(join(p, e.name)).mtimeMs > since; } catch { return false; }
    });
  } catch { return false; }
}

const fmt = (d) => {
  const z = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())} ${z(d.getHours())}:${z(d.getMinutes())}`;
};

export function scan({ roots, exclude = [] }, env = process.env) {
  const warnings = [];
  const reachable = roots.filter((r) => { if (existsSync(r)) return true; warnings.push(`Root not reachable, skipped: ${r}`); return false; });
  const files = [];
  for (const r of reachable) walk(r, 0, files, warnings);
  const excluded = (p) => exclude.some((x) => p.includes(x));
  const rows = [];
  for (const f of new Set(files)) {
    if (excluded(f)) continue;
    try {
      const st = statSync(f);
      const dir = f.slice(0, f.length - 'LAST_SESSION.md'.length - 1);
      rows.push({ ts: st.mtimeMs, dir, last: f, source: 'last_session', resumen: summarize(readFileSync(f, 'utf8')) });
    } catch { /* unreadable: skip */ }
  }
  const hoDir = join(claudeDir(env), 'handoffs');
  if (existsSync(hoDir)) {
    for (const name of readdirSync(hoDir)) {
      if (!name.endsWith('.md')) continue;
      const f = join(hoDir, name);
      try {
        const text = readFileSync(f, 'utf8');
        const dir = handoffOwner(text)?.replace(/[\\/]+$/, '');
        if (!dir || !existsSync(dir) || excluded(dir)) continue;   // no owner or project gone: nowhere to resume
        rows.push({ ts: statSync(f).mtimeMs, dir, last: f, source: 'handoff', resumen: summarize(text) });
      } catch { /* skip */ }
    }
  }
  const best = new Map();
  for (const r of rows) { const k = key(r.dir); if (!best.has(k) || best.get(k).ts < r.ts) best.set(k, r); }
  const sessions = [...best.values()].sort((a, b) => b.ts - a.ts).map((r) => ({
    proj: basename(r.dir) || r.dir, dir: r.dir, last: r.last, source: r.source, resumen: r.resumen,
    ts: r.ts, fecha: fmt(new Date(r.ts)), active: recentlyActive(r.dir, 15, env),
  }));
  return { sessions, warnings, roots: reachable };
}
