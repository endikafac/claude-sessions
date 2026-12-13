// Installs the "central handoff" setup for Claude Code on this machine. Idempotent, makes backups.
//   node claude-setup/install-claude-setup.mjs
// What it does (all under ~/.claude):
//   1. hooks/session-start.mjs        loads the handoff of the current directory at session start
//   2. skills/contexto/SKILL.md       /contexto writes the handoff to handoffs/<slug>.md
//   3. settings.json                  registers the SessionStart hook (backup first)
//   4. CLAUDE.md                      adds "Session continuity" + "Compact instructions" (between markers)
import { readFileSync, writeFileSync, existsSync, mkdirSync, copyFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { homedir } from 'node:os';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const claude = process.env.CLAUDE_CONFIG_DIR || join(homedir(), '.claude');
const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, '');
const log = (m) => console.log(m);
if (Number(process.versions.node.split('.')[0]) < 18) {
  console.error(`Node.js 18+ is required (found ${process.versions.node}).`);
  process.exit(1);
}

function backup(p) {
  if (existsSync(p)) copyFileSync(p, `${p}.bak-${stamp}`);
}
function put(src, dest) {
  mkdirSync(dirname(dest), { recursive: true });
  const next = readFileSync(join(here, src), 'utf8');
  if (existsSync(dest) && readFileSync(dest, 'utf8') === next) return log(`= unchanged  ${dest}`);
  backup(dest);
  writeFileSync(dest, next);
  log(`+ written    ${dest}`);
}

mkdirSync(join(claude, 'handoffs'), { recursive: true });

// 1 + 2: files
const hookPath = join(claude, 'hooks', 'session-start.mjs');
put('session-start.mjs', hookPath);
put('contexto-SKILL.md', join(claude, 'skills', 'contexto', 'SKILL.md'));

// 3: settings.json (merge, never replace)
const settingsPath = join(claude, 'settings.json');
let settings = {};
if (existsSync(settingsPath)) {
  try { settings = JSON.parse(readFileSync(settingsPath, 'utf8')); }
  catch { console.error(`settings.json is not valid JSON, not touching it: ${settingsPath}`); process.exit(1); }
}
settings.hooks ??= {};
settings.hooks.SessionStart ??= [];
if (JSON.stringify(settings.hooks.SessionStart).includes('session-start.mjs')) {
  log('= unchanged  SessionStart hook already registered');
} else {
  backup(settingsPath);
  const cmd = `node "${hookPath.replace(/\\/g, '/')}"`;
  settings.hooks.SessionStart.push({ hooks: [{ type: 'command', command: cmd, timeout: 10 }] });
  writeFileSync(settingsPath, JSON.stringify(settings, null, 2) + '\n');
  log('+ registered  SessionStart hook in settings.json');
}

// 4: CLAUDE.md block between markers (replaced on re-run)
const mdPath = join(claude, 'CLAUDE.md');
const START = '<!-- central-handoff:start -->';
const END = '<!-- central-handoff:end -->';
const snippet = `${START}\n${readFileSync(join(here, 'CLAUDE-snippet.md'), 'utf8').trim()}\n${END}\n`;
let md = existsSync(mdPath) ? readFileSync(mdPath, 'utf8') : '';
const re = new RegExp(`${START}[\\s\\S]*?${END}\\n?`);
const out = re.test(md) ? md.replace(re, snippet) : (md ? md.replace(/\s*$/, '\n\n') : '') + snippet;
if (out === md) {
  log('= unchanged  CLAUDE.md');
} else {
  backup(mdPath);
  writeFileSync(mdPath, out);
  log('+ updated    CLAUDE.md');
}
log('\nDone. Open a new Claude Code session; it will print "Handoff file for this directory ...".');
