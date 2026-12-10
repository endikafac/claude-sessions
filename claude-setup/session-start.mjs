// SessionStart hook: injects the handoff of the current directory (if any) into the new session.
// Central store: ~/.claude/handoffs/<dir-slug>.md  (first line says which directory it belongs to).
// Falls back to a legacy <cwd>/LAST_SESSION.md when it has real content. Output is capped to save tokens.
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { homedir } from 'node:os';

let input = {};
try { input = JSON.parse(readFileSync(0, 'utf8')); } catch { /* no stdin */ }
const cwd = input.cwd || process.cwd();
const slug = cwd.replace(/[^A-Za-z0-9]+/g, '-').replace(/^-+|-+$/g, '').toLowerCase() || 'root';
const central = join(homedir(), '.claude', 'handoffs', `${slug}.md`);
const legacy = join(cwd, 'LAST_SESSION.md');
const MAX = 3000;

function read(p) {
  try { return readFileSync(p, 'utf8'); } catch { return ''; }
}
let text = existsSync(central) ? read(central) : '';
let from = central;
if (!text.trim() && existsSync(legacy)) {
  const t = read(legacy);
  if (!/Resumen IA no disponible/.test(t)) { text = t; from = legacy; }
}

const lines = [`Handoff file for this directory (write updates here): ${central}`];
if (text.trim()) {
  const body = text.length > MAX ? text.slice(0, MAX) + '\n[...truncated, read the file for the rest]' : text;
  lines.push(`Handoff loaded from ${from}:`, body.trim());
}
process.stdout.write(lines.join('\n') + '\n');
