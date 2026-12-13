// `node launch.mjs --doctor`: what the app can see on this machine, with no conversation text.
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { platform, release } from 'node:os';
import { claudeDir, dataDir } from './paths.mjs';
import { loadConfig } from './config.mjs';
import { listLive } from './live.mjs';
import { listRecent } from './recent.mjs';
import { appBrowser } from './browser.mjs';
import { findTerminal, hasCommand } from './platform.mjs';

const count = (dir, ext) => { try { return readdirSync(dir).filter((f) => f.endsWith(ext)).length; } catch { return 0; } };

export function runDoctor(version) {
  const base = claudeDir(), cfg = loadConfig();
  const lines = [];
  let bad = 0;
  const row = (ok, label, detail) => { if (!ok) bad++; lines.push(`${ok ? 'ok  ' : 'FAIL'} ${label}: ${detail}`); };
  const nodeMajor = Number(process.versions.node.split('.')[0]);
  row(nodeMajor >= 18, 'Node.js', process.versions.node + (nodeMajor >= 18 ? '' : ' (18+ required)'));
  lines.push(`     Claude Sessions ${version} on ${platform()} ${release()}`);
  row(existsSync(base), 'Claude config folder', base + (existsSync(base) ? '' : '  (run Claude Code once, or set CLAUDE_CONFIG_DIR)'));
  const projects = join(base, 'projects');
  let transcripts = 0;
  try { for (const d of readdirSync(projects, { withFileTypes: true })) if (d.isDirectory()) transcripts += count(join(projects, d.name), '.jsonl'); } catch { /* none */ }
  row(transcripts > 0, 'Conversations found', `${transcripts} transcripts in ${projects}`);
  const live = listLive();
  lines.push(`     Open sessions: ${live.length} (of ${count(join(base, 'sessions'), '.json')} session files)`);
  lines.push(`     Resumable conversations (last 30 days): ${listRecent({}).length}`);
  lines.push(`     Handoffs: ${count(join(base, 'handoffs'), '.md')}   Extra roots scanned: ${cfg.roots.length ? cfg.roots.join(', ') : '(none, optional)'}`);
  const b = appBrowser();
  row(true, 'Browser', b ? `${b} (app window)` : 'no Chrome/Edge/Brave/Chromium found, it will open in your default browser as a tab');
  const t = findTerminal();
  row(!!t, 'Terminal to open Claude Code', t || 'none found');
  row(hasCommand('claude'), 'claude command', hasCommand('claude') ? 'found in PATH' : 'not in PATH: "Open Claude Code" and "Resume" need it');
  lines.push(`     Data folder: ${dataDir()}`);
  console.log(lines.join('\n'));
  return bad ? 1 : 0;
}
