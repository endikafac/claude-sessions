// One entry per project folder: its open sessions, its past conversations (newest first) and its handoff,
// so everything about a path is in the same place. Sorted: projects with an open session first, then by recency.
const norm = (p) => String(p).replace(/[\\/]+$/, '').replace(/\\/g, '/').toLowerCase();
const base = (p) => String(p).replace(/[\\/]+$/, '').split(/[\\/]/).pop() || String(p);

export function groupProjects({ sessions = [], live = [], recent = [] }) {
  const map = new Map();
  const get = (dir) => {
    const k = norm(dir);
    if (!map.has(k)) map.set(k, { key: k, dir, proj: base(dir), live: [], conversations: [], handoff: null, ts: 0 });
    return map.get(k);
  };
  for (const s of sessions) {
    const g = get(s.dir);
    g.handoff = { last: s.last, source: s.source, resumen: s.resumen, ts: s.ts, active: !!s.active };
    g.ts = Math.max(g.ts, s.ts);
  }
  for (const l of live) {
    const g = get(l.dir);
    g.dir = l.dir; g.live.push(l);
    g.ts = Math.max(g.ts, l.updatedTs || 0);
  }
  for (const r of recent) {
    const g = get(r.dir);
    g.conversations.push(r);
    g.ts = Math.max(g.ts, r.ts);
  }
  const out = [...map.values()];
  for (const g of out) {
    g.conversations.sort((a, b) => b.ts - a.ts);
    g.live.sort((a, b) => (b.updatedTs || 0) - (a.updatedTs || 0));
    g.interrupted = g.conversations.filter((c) => c.interrupted).length;
  }
  return out.sort((a, b) => (b.live.length > 0) - (a.live.length > 0) || b.ts - a.ts);
}
