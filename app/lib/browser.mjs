// Finds a Chromium-based browser that can open the dashboard as a chrome-less app window (--app=URL).
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { IS_WIN, IS_MAC } from './paths.mjs';
import { hasCommand } from './platform.mjs';

export function appBrowser() {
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
