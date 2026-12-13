// Claude Sessions UI. No frameworks, no inline handlers (strict CSP): events are delegated via data-action.
const token = document.querySelector('meta[name="token"]').content;
const VERSION = document.querySelector('meta[name="app-version"]').content;
const $ = (id) => document.getElementById(id);

const I18N = {
  es: {
    projects: 'Proyectos', f_open: 'Abiertos', f_interrupted: 'Interrumpidos', open_n: (n) => `${n} abierta${n > 1 ? 's' : ''}`, int_n: (n) => `${n} interrumpida${n > 1 ? 's' : ''}`, timeline_more: (n) => `Ver ${n} conversaciones más`, timeline_less: 'Ver menos', no_conv: 'Sin conversaciones guardadas.', convs: 'conversaciones',
    title: 'Claude Sessions', sub: 'Retoma tu trabajo justo donde lo dejaste', skip: 'Ir a las sesiones', language: 'Idioma', theme: 'Cambiar tema', refresh: 'Actualizar',
    live: 'Abiertas ahora', live_none: 'No hay ninguna sesión abierta ahora mismo.', working: 'trabajando', waiting: 'esperando', shell: 'terminal', since: 'desde',
    focus: 'Ir a esta sesión', folder: 'Carpeta', focus_fail: 'No he podido enfocar esa ventana. Búscala en tu barra de tareas.',
    resume: 'Retoma lo que estabas haciendo', resume_hint: 'Conversaciones cerradas que puedes reabrir exactamente donde se quedaron.',
    interrupted: 'Interrumpida', resume_btn: 'Retomar', reopen_all: (n) => `Retomar las ${n} interrumpidas`, reopen_confirm: (n) => `Se abrirán ${n} terminales. ¿Continuar?`,
    history: 'Historial por proyecto', search: 'Buscar por proyecto, ruta o resumen', search_label: 'Buscar',
    f_all: 'Todas', f_active: 'Activas', f_today: 'Hoy', f_week: 'Esta semana',
    open_as: 'Abrir como', m_resume: 'Continuar', m_pick: 'Elegir', m_new: 'Nueva', m_ctx: 'Con relevo',
    t_resume: 'Continúa la última conversación de la carpeta', t_pick: 'Te deja elegir una conversación', t_new: 'Empieza una conversación nueva', t_ctx: 'Nueva, leyendo el relevo guardado',
    open: 'Abrir Claude Code', last: 'Ver relevo', handoff: 'relevo', note: 'nota', active: 'activa',
    none_t: 'Todavía no hay sesiones', none_d: 'Cuando guardes un relevo con /contexto o un LAST_SESSION.md, aparecerá aquí.', nomatch: 'Nada coincide con tu búsqueda.',
    more: (n) => `Mostrar ${n} más`, opened: 'Abierto en una terminal nueva', failed: 'No se pudo completar la acción', offline: 'Se ha perdido la conexión con la aplicación. Ciérrala y ábrela de nuevo.',
    ago: { now: 'ahora', m: (n) => `hace ${n} min`, h: (n) => `hace ${n} h`, d: (n) => `hace ${n} d` }, of: 'de', roots: 'Carpetas', warn_roots: 'Carpeta no accesible',
  },
  en: {
    projects: 'Projects', f_open: 'Open', f_interrupted: 'Interrupted', open_n: (n) => `${n} open`, int_n: (n) => `${n} interrupted`, timeline_more: (n) => `Show ${n} more conversations`, timeline_less: 'Show less', no_conv: 'No saved conversations.', convs: 'conversations',
    title: 'Claude Sessions', sub: 'Pick up your work exactly where you left it', skip: 'Skip to sessions', language: 'Language', theme: 'Switch theme', refresh: 'Refresh',
    live: 'Open now', live_none: 'No session is open right now.', working: 'working', waiting: 'waiting', shell: 'terminal', since: 'since',
    focus: 'Go to this session', folder: 'Folder', focus_fail: 'Could not focus that window. Look for it in your taskbar.',
    resume: 'Pick up where you left off', resume_hint: 'Closed conversations you can reopen exactly where they stopped.',
    interrupted: 'Interrupted', resume_btn: 'Resume', reopen_all: (n) => `Resume all ${n} interrupted`, reopen_confirm: (n) => `This opens ${n} terminals. Continue?`,
    history: 'History by project', search: 'Search by project, path or summary', search_label: 'Search',
    f_all: 'All', f_active: 'Active', f_today: 'Today', f_week: 'This week',
    open_as: 'Open as', m_resume: 'Continue', m_pick: 'Choose', m_new: 'New', m_ctx: 'With handoff',
    t_resume: 'Continue the last conversation in the folder', t_pick: 'Lets you choose a conversation', t_new: 'Start a new conversation', t_ctx: 'New, reading the saved handoff',
    open: 'Open Claude Code', last: 'View handoff', handoff: 'handoff', note: 'note', active: 'active',
    none_t: 'No sessions yet', none_d: 'Save a handoff with /contexto or a LAST_SESSION.md and it will show up here.', nomatch: 'Nothing matches your search.',
    more: (n) => `Show ${n} more`, opened: 'Opened in a new terminal', failed: 'The action could not be completed', offline: 'Lost connection with the app. Close it and open it again.',
    ago: { now: 'just now', m: (n) => `${n} min ago`, h: (n) => `${n} h ago`, d: (n) => `${n} d ago` }, of: 'of', roots: 'Folders', warn_roots: 'Folder not reachable',
  },
  fr: {
    projects: 'Projets', f_open: 'Ouverts', f_interrupted: 'Interrompus', open_n: (n) => `${n} ouverte${n > 1 ? 's' : ''}`, int_n: (n) => `${n} interrompue${n > 1 ? 's' : ''}`, timeline_more: (n) => `Voir ${n} conversations de plus`, timeline_less: 'Voir moins', no_conv: 'Aucune conversation enregistrée.', convs: 'conversations',
    title: 'Claude Sessions', sub: 'Reprenez votre travail exactement où vous l’avez laissé', skip: 'Aller aux sessions', language: 'Langue', theme: 'Changer de thème', refresh: 'Actualiser',
    live: 'Ouvertes maintenant', live_none: 'Aucune session ouverte pour le moment.', working: 'en cours', waiting: 'en attente', shell: 'terminal', since: 'depuis',
    focus: 'Aller à cette session', folder: 'Dossier', focus_fail: 'Impossible de mettre cette fenêtre au premier plan. Cherchez-la dans la barre des tâches.',
    resume: 'Reprenez où vous en étiez', resume_hint: 'Conversations fermées que vous pouvez rouvrir exactement là où elles se sont arrêtées.',
    interrupted: 'Interrompue', resume_btn: 'Reprendre', reopen_all: (n) => `Reprendre les ${n} interrompues`, reopen_confirm: (n) => `${n} terminaux vont s’ouvrir. Continuer ?`,
    history: 'Historique par projet', search: 'Rechercher par projet, chemin ou résumé', search_label: 'Rechercher',
    f_all: 'Toutes', f_active: 'Actives', f_today: 'Aujourd’hui', f_week: 'Cette semaine',
    open_as: 'Ouvrir en', m_resume: 'Continuer', m_pick: 'Choisir', m_new: 'Nouvelle', m_ctx: 'Avec relais',
    t_resume: 'Continue la dernière conversation du dossier', t_pick: 'Permet de choisir une conversation', t_new: 'Démarre une nouvelle conversation', t_ctx: 'Nouvelle, en lisant le relais enregistré',
    open: 'Ouvrir Claude Code', last: 'Voir le relais', handoff: 'relais', note: 'note', active: 'active',
    none_t: 'Aucune session pour l’instant', none_d: 'Enregistrez un relais avec /contexto ou un LAST_SESSION.md et il apparaîtra ici.', nomatch: 'Rien ne correspond à votre recherche.',
    more: (n) => `Afficher ${n} de plus`, opened: 'Ouvert dans un nouveau terminal', failed: 'L’action n’a pas pu aboutir', offline: 'Connexion perdue avec l’application. Fermez-la et rouvrez-la.',
    ago: { now: 'à l’instant', m: (n) => `il y a ${n} min`, h: (n) => `il y a ${n} h`, d: (n) => `il y a ${n} j` }, of: 'sur', roots: 'Dossiers', warn_roots: 'Dossier inaccessible',
  },
};

const S = { open: new Set(), data: { projects: [], prefs: { lang: 'auto', openMode: 'resume', theme: 'auto' }, warnings: [], roots: [] },
  filter: 'all', q: '', shown: 12, lang: 'en', loaded: false, fails: 0 };
const PAGE = 12;

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const T = () => I18N[S.lang];
function pickLang(pref) {
  if (I18N[pref]) return pref;
  const n = (navigator.language || 'en').slice(0, 2).toLowerCase();
  return I18N[n] ? n : 'en';
}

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

S.lang = pickLang(navigator.language.slice(0, 2)); applyStatic(); renderHistory();
load();
setInterval(load, 8000);                                     // refresh open/closed state
setInterval(() => { api('/api/ping').catch(() => {}); }, 10000);   // lets the server exit when the window closes
