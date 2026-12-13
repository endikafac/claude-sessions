// Claude Sessions UI. No frameworks, no inline handlers (strict CSP): events are delegated via data-action.
const token = document.querySelector('meta[name="token"]').content;
const VERSION = document.querySelector('meta[name="app-version"]').content;
const $ = (id) => document.getElementById(id);

import { I18N, pickLang as pick } from '/i18n.js';

const S = { open: new Set(), data: { projects: [], prefs: { lang: 'auto', openMode: 'resume', theme: 'auto' }, warnings: [], roots: [] },
  filter: 'all', q: '', shown: 12, lang: 'en', loaded: false, fails: 0 };
const PAGE = 12;

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const T = () => I18N[S.lang];
const pickLang = (pref) => pick(pref, navigator.languages || [navigator.language]);

async function api(path, body) {
  const r = await fetch(path, { method: body ? 'POST' : 'GET', headers: { 'x-token': token, ...(body ? { 'content-type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined });
  if (!r.ok) throw new Error(String(r.status));
  return r.json();
}

function ago(ms) {
  const m = Math.max(0, Math.round((Date.now() - ms) / 60000)), t = T().ago;
  if (m < 1) return t.now; if (m < 60) return t.m(m);
  const h = Math.round(m / 60); if (h < 48) return t.h(h);
  return t.d(Math.round(h / 24));
}
function toast(msg) {
  const el = $('toast'); el.textContent = msg; el.hidden = false;
  clearTimeout(toast.t); toast.t = setTimeout(() => { el.hidden = true; }, 3200);
}

function applyStatic() {
  const t = T();
  document.documentElement.lang = S.lang;
  document.querySelectorAll('[data-i18n]').forEach((el) => { const v = t[el.dataset.i18n]; if (typeof v === 'string') el.textContent = v; });
  document.querySelectorAll('[data-i18n-ph]').forEach((el) => { el.placeholder = t[el.dataset.i18nPh]; });
  document.querySelectorAll('[data-i18n-title]').forEach((el) => { el.title = t[el.dataset.i18nTitle]; });
  $('theme').setAttribute('aria-label', t.theme); $('refresh').setAttribute('aria-label', t.refresh);
  $('theme').title = t.theme; $('refresh').title = t.refresh;
  document.querySelectorAll('[data-mode]').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.mode === S.data.prefs.openMode)));
  $('lang').value = S.data.prefs.lang;
  document.documentElement.dataset.theme = S.data.prefs.theme;
  $('theme-ico').textContent = { auto: '◐', light: '☀', dark: '☾' }[S.data.prefs.theme];
}

const intCount = () => S.data.projects.reduce((n, p) => n + p.interrupted, 0);

function filtered() {
  const q = S.q.trim().toLowerCase(), now = Date.now();
  return S.data.projects.filter((p) => {
    if (S.filter === 'open' && !p.live.length) return false;
    if (S.filter === 'interrupted' && !p.interrupted) return false;
    if (S.filter === 'today' && now - p.ts > 86400000) return false;
    if (S.filter === 'week' && now - p.ts > 7 * 86400000) return false;
    if (!q) return true;
    const hay = [p.proj, p.dir, p.handoff?.resumen, ...p.conversations.map((c) => c.title), ...p.live.map((l) => l.name)].join(' ').toLowerCase();
    return hay.includes(q);
  });
}

function card(p, idx) {
  const t = T(), shownN = S.open.has(p.key) ? p.conversations.length : 3;
  const badges = [p.live.length ? `<span class="badge ok">● ${t.open_n(p.live.length)}</span>` : '', p.interrupted ? `<span class="badge warn">${t.int_n(p.interrupted)}</span>` : '',
    `<span class="badge">${esc(ago(p.ts))}</span>`].join('');
  const live = p.live.map((l, j) => {
    const st = { busy: t.working, idle: t.waiting }[l.status] || t.shell;
    return `<div class="lv ${l.status === 'busy' ? 'busy' : ''}"><div class="t">${esc(l.name || l.proj)} <span class="badge ${l.status === 'busy' ? 'warn' : 'ok'}">${esc(st)}</span><span class="m">${t.since} ${esc(l.started)}</span></div>
      <button class="btn primary" data-action="focus" data-p="${idx}" data-j="${j}" type="button">${t.focus}</button></div>`;
  }).join('');
  const convs = p.conversations.slice(0, shownN).map((c, j) => `<li class="${c.interrupted ? 'int' : ''}"><div class="c"><div class="ct">${esc(c.title)}</div>
      <div class="cm">${esc(ago(c.ts))}${c.interrupted ? ` · <b>${t.interrupted}</b>` : ''}</div></div>
      <button class="btn soft" data-action="resume" data-p="${idx}" data-j="${j}" type="button">${t.resume_btn}</button></li>`).join('');
  const more = p.conversations.length > 3 ? `<button class="lnk" data-action="toggle" data-key="${esc(p.key)}" type="button">${S.open.has(p.key) ? t.timeline_less : t.timeline_more(p.conversations.length - 3)}</button>` : '';
  return `<article class="pcard ${p.live.length ? 'has-live' : ''} ${p.interrupted ? 'has-int' : ''}"><div class="lrow"><h3 title="${esc(p.proj)}">${esc(p.proj)}</h3><span class="badges">${badges}</span></div>
    <div class="path">${esc(p.dir)}</div>${live}
    ${p.conversations.length ? `<ul class="tl">${convs}</ul>${more}` : ''}
    ${p.handoff ? `<p class="ho"><b>${t.handoff}:</b> ${esc(p.handoff.resumen)}</p>` : ''}
    <div class="acts"><button class="btn primary" data-action="open" data-p="${idx}" type="button">${t.open}</button>
      <button class="btn soft" data-action="folder" data-p="${idx}" type="button">${t.folder}</button>
      ${p.handoff ? `<button class="btn soft" data-action="file" data-p="${idx}" type="button">${t.last}</button>` : ''}</div></article>`;
}

function renderHistory() {
  const t = T(), all = S.data.projects;
  if (!S.loaded) { $('grid').innerHTML = '<div class="skeleton"></div>'.repeat(3); return; }
  const list = S.list = filtered();
  $('proj-n').textContent = list.length === all.length ? all.length : `${list.length} ${t.of} ${all.length}`;
  document.querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.filter === S.filter)));
  const ri = intCount(), btn = $('reopen-all');
  btn.hidden = ri < 2; btn.textContent = t.reopen_all(ri);
  if (!all.length) { $('grid').innerHTML = `<div class="empty"><b>${t.none_t}</b>${t.none_d}</div>`; $('more').hidden = true; return; }
  if (!list.length) { $('grid').innerHTML = `<div class="empty">${t.nomatch}</div>`; $('more').hidden = true; return; }
  $('grid').innerHTML = list.slice(0, S.shown).map((p, i) => card(p, i)).join('');
  const rest = list.length - S.shown;
  $('more').hidden = rest <= 0; if (rest > 0) $('more').textContent = t.more(Math.min(PAGE, rest));
}

function renderAll() {
  S.lang = pickLang(S.data.prefs.lang);
  applyStatic(); renderHistory();
  const w = S.data.warnings.length ? ` · ${S.data.warnings.map(esc).join(' · ')}` : '';
  $('foot').innerHTML = `v${esc(VERSION)} · ${T().roots}: ${S.data.roots.map(esc).join(', ')}${w}`;
}

async function load(fresh = false) {
  const icon = $('refresh-ico'); if (fresh) icon.classList.add('spin');
  try {
    const next = await api(`/api/state${fresh ? '?fresh=1' : ''}`);
    const key = JSON.stringify(next) + Math.floor(Date.now() / 60000);   // re-render only when something changed
    S.fails = 0; $('banner').hidden = true;
    if (!S.loaded || fresh || key !== S.key) { S.data = next; S.key = key; S.loaded = true; renderAll(); }
  } catch (e) {
    console.error('load failed', e);
    if (++S.fails >= 2) { $('banner').textContent = T().offline; $('banner').hidden = false; }
  } finally { icon.classList.remove('spin'); }
}

async function act(path, body, okMsg) {
  try { const r = await api(path, body); if (r && r.ok === false) throw new Error('fail'); if (okMsg) toast(okMsg); return true; }
  catch { toast(path === '/api/focus' ? T().focus_fail : T().failed); return false; }
}

document.addEventListener('click', async (e) => {
  const b = e.target.closest('button'); if (!b) return;
  const d = b.dataset, a = d.action, mode = b.closest('[data-mode]')?.dataset.mode ?? d.mode;
  if (d.filter) { S.filter = d.filter; S.shown = PAGE; renderHistory(); return; }
  if (mode && b.getAttribute('role') === 'radio') { S.data.prefs = await api('/api/prefs', { openMode: mode }).catch(() => S.data.prefs); applyStatic(); return; }
  if (b.id === 'more') { S.shown += PAGE; renderHistory(); return; }
  if (b.id === 'refresh') return load(true);
  if (b.id === 'theme') { const next = { auto: 'light', light: 'dark', dark: 'auto' }[S.data.prefs.theme]; S.data.prefs = await api('/api/prefs', { theme: next }); return applyStatic(); }
  if (b.id === 'reopen-all') {
    const ids = S.data.projects.flatMap((p) => p.conversations.filter((c) => c.interrupted)); if (!confirm(T().reopen_confirm(ids.length))) return;
    for (const r of ids) { await act('/api/resume', { sessionId: r.sessionId }); await new Promise((ok) => setTimeout(ok, 700)); }
    return toast(T().opened);
  }
  const p = S.list?.[+d.p], j = +d.j;
  if (a === 'toggle') { S.open.has(d.key) ? S.open.delete(d.key) : S.open.add(d.key); return renderHistory(); }
  if (a === 'focus') return act('/api/focus', { pid: p.live[j].pid });
  if (a === 'resume') return act('/api/resume', { sessionId: p.conversations[j].sessionId }, T().opened);
  if (a === 'open') return act('/api/open', { dir: p.dir, mode: S.data.prefs.openMode }, T().opened);
  if (a === 'folder') return act('/api/folder', { dir: p.dir });
  if (a === 'file') return act('/api/file', { path: p.handoff.last });
});
$('lang').addEventListener('change', async (e) => { S.data.prefs = await api('/api/prefs', { lang: e.target.value }); renderAll(); });
$('q').addEventListener('input', (e) => { S.q = e.target.value; S.shown = PAGE; renderHistory(); });
document.addEventListener('keydown', (e) => {
  if (e.key === '/' && document.activeElement !== $('q') && !e.ctrlKey && !e.metaKey) { e.preventDefault(); $('q').focus(); }
  if (e.key === 'Escape' && document.activeElement === $('q')) { $('q').value = ''; S.q = ''; renderHistory(); $('q').blur(); }
});

S.lang = pickLang('auto'); applyStatic(); renderHistory();
load();
setInterval(load, 8000);                                     // refresh open/closed state
setInterval(() => { api('/api/ping').catch(() => {}); }, 10000);   // lets the server exit when the window closes
