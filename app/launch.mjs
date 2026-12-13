#!/usr/bin/env node
// Starts (or reuses) the local server and opens the dashboard as an app window.
//   node launch.mjs            open the window
//   node launch.mjs --no-open  just serve (prints the URL)
import { readFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApp } from './lib/server.mjs';
import { dataDir, IS_WIN, IS_MAC } from './lib/paths.mjs';
import { appBrowser } from './lib/browser.mjs';
import { runDoctor } from './lib/doctor.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const dir = dataDir();
const noOpen = process.argv.includes('--no-open');
if (process.argv.includes('--help') || process.argv.includes('-h')) {
  console.log('Usage: node launch.mjs [--no-open] [--doctor] [--version]\n  --no-open   start the server and print the URL, without opening a window\n  --doctor    print a diagnostic (no conversation text) and exit\n  --version   print the version');
  process.exit(0);
}
const version = (() => { try { return readFileSync(join(here, 'VERSION'), 'utf8').trim(); } catch { try { return readFileSync(join(here, '..', 'VERSION'), 'utf8').trim(); } catch { return '2.0.0'; } } })();

function openWindow(url) {
  const b = appBrowser();
  if (b) {
    // A dedicated profile keeps this window separate from the user's browser (own process, own size, no tabs).
    const profile = join(dir, 'browser-profile');
    const c = spawn(b, [`--app=${url}`, `--user-data-dir=${profile}`, '--window-size=1180,820', '--no-first-run', '--no-default-browser-check'], { detached: true, stdio: 'ignore' });
    c.on('error', () => {}); c.unref(); return;
  }
  if (IS_WIN) spawn('cmd.exe', ['/c', 'start', '""', url], { detached: true, stdio: 'ignore', windowsVerbatimArguments: true }).unref();
  else spawn(IS_MAC ? 'open' : 'xdg-open', [url], { detached: true, stdio: 'ignore' }).unref();
}

async function alive(info) {
  try { const r = await fetch(`http://127.0.0.1:${info.port}/`, { signal: AbortSignal.timeout(1500) }); return r.ok; } catch { return false; }
}

if (process.argv.includes('--version')) { console.log(version); process.exit(0); }
if (process.argv.includes('--doctor')) { process.exit(runDoctor(version)); }

let existing = null;
try { existing = JSON.parse(readFileSync(join(dir, 'server.json'), 'utf8')); } catch { /* none */ }
if (existing && await alive(existing)) {
  const url = `http://127.0.0.1:${existing.port}/`;
  if (!noOpen) openWindow(url);
  console.log(url);
  process.exit(0);
}

const app = createApp({ dir, version, onIdle: () => { app.close(); process.exit(0); } });
const { port } = await app.listen();
const url = `http://127.0.0.1:${port}/`;
console.log(url);
if (!noOpen) openWindow(url);
process.on('SIGINT', () => { app.close(); process.exit(0); });
process.on('SIGTERM', () => { app.close(); process.exit(0); });
