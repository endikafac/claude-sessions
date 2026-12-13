#!/usr/bin/env node
// Starts (or reuses) the local server and opens the dashboard as an app window.
//   node launch.mjs            open the window
//   node launch.mjs --no-open  just serve (prints the URL)
import { readFileSync, existsSync } from 'node:fs';
import { spawn, spawnSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApp } from './lib/server.mjs';
import { dataDir, IS_WIN, IS_MAC } from './lib/paths.mjs';
import { hasCommand } from './lib/platform.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const dir = dataDir();
const noOpen = process.argv.includes('--no-open');
const version = (() => { try { return readFileSync(join(here, 'VERSION'), 'utf8').trim(); } catch { try { return readFileSync(join(here, '..', 'VERSION'), 'utf8').trim(); } catch { return '2.0.0'; } } })();

function appBrowser() {
  const env = process.env;
  const cands = IS_WIN ? [
    join(env['ProgramFiles(x86)'] || '', 'Microsoft/Edge/Application/msedge.exe'),
    join(env.ProgramFiles || '', 'Microsoft/Edge/Application/msedge.exe'),
    join(env.ProgramFiles || '', 'Google/Chrome/Application/chrome.exe'),
    join(env['ProgramFiles(x86)'] || '', 'Google/Chrome/Application/chrome.exe'),
    join(env.LOCALAPPDATA || '', 'Google/Chrome/Application/chrome.exe'),
    join(env.LOCALAPPDATA || '', 'BraveSoftware/Brave-Browser/Application/brave.exe'),
  ] : IS_MAC ? [
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
  ] : [];
  for (const c of cands) if (c && existsSync(c)) return c;
  if (!IS_WIN && !IS_MAC) for (const c of ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'microsoft-edge', 'brave-browser']) if (hasCommand(c)) return c;
  return null;
}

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
