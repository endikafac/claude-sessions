#!/usr/bin/env node
// Installs Claude Sessions for the current user (Windows, macOS, Linux). Idempotent. Needs Node.js 18+.
//   node app/install.mjs [--roots "/a,/b"] [--uninstall] [--purge]
// Copies the app to the per-user data dir and creates a launcher (Start menu/Desktop, ~/Applications, or an
// applications-menu entry). It never edits ~/.claude/settings.json: the app reads sessions on demand.
import { cpSync, mkdirSync, writeFileSync, existsSync, rmSync, readFileSync, chmodSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { homedir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { dataDir, IS_WIN, IS_MAC } from './lib/paths.mjs';

if (Number(process.versions.node.split('.')[0]) < 18) { console.error(`Node.js 18+ is required (found ${process.versions.node}).`); process.exit(1); }
const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const flag = (n) => args.includes(n);
const val = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
const data = dataDir();
const appDir = join(data, 'app');
const node = process.execPath;
const touched = [];
const note = (verb, p) => { touched.push(`${verb} ${p}`); };

const targets = () => {
  if (IS_WIN) {
    const ps = spawnSync('powershell', ['-NoProfile', '-Command', "[Environment]::GetFolderPath('Desktop'); [Environment]::GetFolderPath('Programs')"], { encoding: 'utf8', windowsHide: true });
    const [desk, prog] = ps.stdout.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
    return [join(desk, 'Claude Sessions.lnk'), join(prog, 'Claude Sessions.lnk')];
  }
  if (IS_MAC) return [join(homedir(), 'Applications', 'Claude Sessions.app')];
  return [join(process.env.XDG_DATA_HOME || join(homedir(), '.local', 'share'), 'applications', 'claude-sessions.desktop')];
};

if (flag('--uninstall')) {
  for (const t of targets()) if (existsSync(t)) { rmSync(t, { recursive: true, force: true }); console.log(`- removed ${t}`); }
  rmSync(appDir, { recursive: true, force: true }); console.log(`- removed ${appDir}`);
  if (flag('--purge')) { rmSync(data, { recursive: true, force: true }); console.log(`- removed ${data}`); }
  else console.log(`(kept ${join(data, 'config.json')} and prefs; use --purge to delete them)`);
  process.exit(0);
}

// 1) app files
mkdirSync(appDir, { recursive: true });
for (const f of ['lib', 'ui', 'assets', 'launch.mjs', 'package.json']) cpSync(join(here, f), join(appDir, f), { recursive: true });
let version = '2.0.0';
for (const p of [join(here, '..', 'VERSION'), join(here, 'VERSION')]) if (existsSync(p)) { version = readFileSync(p, 'utf8').trim(); break; }
writeFileSync(join(appDir, 'VERSION'), version + '\n');
note('wrote', appDir);

// 2) config (never overwritten unless --roots is given)
const cfg = join(data, 'config.json');
if (!existsSync(cfg) || val('--roots')) {
  const roots = (val('--roots') || '').split(',').map((s) => s.trim()).filter(Boolean);   // empty = rely on ~/.claude only
  writeFileSync(cfg, JSON.stringify({ roots, exclude: [] }, null, 2));
  note('wrote', cfg);
} else note('kept ', cfg);

// 3) launcher
const launch = join(appDir, 'launch.mjs');
const icon = join(appDir, 'assets', IS_WIN ? 'claude-sessions.ico' : IS_MAC ? 'claude-sessions.icns' : 'icon-256.png');
if (IS_WIN) {
  const vbs = join(appDir, 'launch.vbs');   // wscript runs node without flashing a console window
  writeFileSync(vbs, `CreateObject("WScript.Shell").Run """${node}"" ""${launch}""", 0, False\r\n`);
  const script = `$ws = New-Object -ComObject WScript.Shell
foreach ($p in $env:CS_LNKS -split '\\|') { $s = $ws.CreateShortcut($p); $s.TargetPath = "$env:WINDIR\\System32\\wscript.exe"; $s.Arguments = '"' + $env:CS_VBS + '"'; $s.WorkingDirectory = $env:CS_DIR; $s.IconLocation = $env:CS_ICON; $s.Description = 'Claude Sessions'; $s.Save() }`;
  const r = spawnSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command', script], { env: { ...process.env, CS_LNKS: targets().join('|'), CS_VBS: vbs, CS_DIR: appDir, CS_ICON: icon }, windowsHide: true, encoding: 'utf8' });
  if (r.status !== 0) { console.error('Could not create shortcuts:', r.stderr); process.exit(1); }
  for (const t of targets()) note('wrote', t);
} else if (IS_MAC) {
  const app = targets()[0], bin = join(app, 'Contents', 'MacOS'), res = join(app, 'Contents', 'Resources');
  mkdirSync(bin, { recursive: true }); mkdirSync(res, { recursive: true });
  writeFileSync(join(bin, 'claude-sessions'), `#!/bin/sh\nexec "${node}" "${launch}"\n`); chmodSync(join(bin, 'claude-sessions'), 0o755);
  cpSync(icon, join(res, 'claude-sessions.icns'));
  writeFileSync(join(app, 'Contents', 'Info.plist'), `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>CFBundleName</key><string>Claude Sessions</string><key>CFBundleDisplayName</key><string>Claude Sessions</string>
<key>CFBundleIdentifier</key><string>local.claude-sessions</string><key>CFBundleVersion</key><string>${version}</string>
<key>CFBundleShortVersionString</key><string>${version}</string><key>CFBundleExecutable</key><string>claude-sessions</string>
<key>CFBundleIconFile</key><string>claude-sessions</string><key>CFBundlePackageType</key><string>APPL</string>
<key>LSUIElement</key><false/></dict></plist>\n`);
  note('wrote', app);
} else {
  const f = targets()[0]; mkdirSync(dirname(f), { recursive: true });
  writeFileSync(f, `[Desktop Entry]\nType=Application\nName=Claude Sessions\nComment=Resume your Claude Code sessions\nExec="${node}" "${launch}"\nIcon=${icon}\nTerminal=false\nCategories=Development;Utility;\nStartupWMClass=claude-sessions\n`);
  chmodSync(f, 0o755); note('wrote', f);
}

console.log(`Claude Sessions ${version} installed.\n${touched.map((t) => '  ' + t).join('\n')}\nOpen "Claude Sessions" from the ${IS_WIN ? 'Start menu or Desktop' : IS_MAC ? 'Applications folder (~/Applications)' : 'applications menu'}.`);
