// OS-specific actions: open Claude Code in a terminal, focus a running session, open folders/files.
// Every argument that reaches a shell is either a validated path or a fixed string, and is quoted per OS.
import { spawn, execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { IS_WIN, IS_MAC } from './paths.mjs';

const here = dirname(fileURLToPath(import.meta.url));

function detach(cmd, args, opts = {}) {
  const child = spawn(cmd, args, { detached: true, stdio: 'ignore', windowsHide: false, ...opts });
  child.on('error', () => {});
  child.unref();
  return child;
}
export function hasCommand(cmd) {
  const r = spawnSync(IS_WIN ? 'where' : 'which', [cmd], { stdio: 'ignore', windowsHide: true });
  return r.status === 0;
}
const shq = (s) => `'${String(s).replace(/'/g, `'\\''`)}'`;          // POSIX single quote
const wq = (s) => `"${String(s).replace(/"/g, '')}"`;                 // Windows double quote (quotes stripped)

export const OPEN_MODES = {
  resume: [],              // continue the last conversation in that folder
  pick: ['--resume'],      // choose one from a list
  new: [],                 // fresh session
  ctx: null,               // fresh session primed with the handoff prompt
};

/** Open a terminal in `dir` running Claude Code. `prompt` is only used by mode "ctx". */
export function openClaude(dir, mode, prompt, sessionId) {
  if (mode === 'session' && !/^[0-9a-f-]{36}$/i.test(String(sessionId))) throw new Error('bad session id');
  const flags = mode === 'resume' ? ['-c'] : mode === 'pick' ? ['--resume'] : [];
  const claudeArgs = mode === 'ctx' ? [prompt] : mode === 'session' ? ['--resume', sessionId] : flags;
  if (IS_WIN) {
    const line = ['claude', ...claudeArgs.map(wq)].join(' ');
    if (hasCommand('wt')) return detach('wt.exe', ['-d', dir, 'cmd.exe', '/k', line], { windowsVerbatimArguments: false });
    return detach('cmd.exe', ['/c', 'start', '""', '/D', wq(dir), 'cmd.exe', '/k', line], { windowsVerbatimArguments: true });
  }
  const line = `cd ${shq(dir)} && claude ${claudeArgs.map(shq).join(' ')}`.trim();
  if (IS_MAC) {
    const as = `tell application "Terminal"\nactivate\ndo script ${JSON.stringify(line)}\nend tell`;
    return detach('osascript', ['-e', as]);
  }
  const inner = `${line}; exec "\${SHELL:-bash}"`;
  const terms = [
    ['x-terminal-emulator', ['-e', 'bash', '-lc', inner]],
    ['gnome-terminal', ['--', 'bash', '-lc', inner]],
    ['konsole', ['-e', 'bash', '-lc', inner]],
    ['kitty', ['bash', '-lc', inner]],
    ['alacritty', ['-e', 'bash', '-lc', inner]],
    ['xfce4-terminal', ['-x', 'bash', '-lc', inner]],
    ['xterm', ['-e', 'bash', '-lc', inner]],
  ];
  for (const [t, a] of terms) if (hasCommand(t)) return detach(t, a);
  throw new Error('No terminal emulator found');
}

export function openFolder(dir) {
  if (IS_WIN) return detach('explorer.exe', [dir]);
  return detach(IS_MAC ? 'open' : 'xdg-open', [dir]);
}
export function openFile(file) {
  if (IS_WIN) return detach('cmd.exe', ['/c', 'start', '""', wq(file)], { windowsVerbatimArguments: true, windowsHide: true });
  return detach(IS_MAC ? 'open' : 'xdg-open', [file]);
}

/** Name of the terminal that "Open Claude Code" would use on this machine, or null. */
export function findTerminal() {
  if (IS_WIN) return hasCommand('wt') ? 'Windows Terminal' : 'cmd.exe';
  if (IS_MAC) return 'Terminal.app';
  return ['x-terminal-emulator', 'gnome-terminal', 'konsole', 'kitty', 'alacritty', 'xfce4-terminal', 'xterm'].find(hasCommand) || null;
}

/** Bring the terminal of a running session to the front. Returns { ok, hint? }. */
export function focusSession(pid) {
  pid = Number(pid);
  if (!Number.isInteger(pid) || pid <= 0) return { ok: false };
  try {
    if (IS_WIN) {
      const r = spawnSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', join(here, 'focus-window.ps1'), '-SessionPid', String(pid)], { windowsHide: true, timeout: 10000 });
      return { ok: r.status === 0 };
    }
    if (IS_MAC) {
      const tty = execFileSync('ps', ['-p', String(pid), '-o', 'tty='], { encoding: 'utf8' }).trim();
      if (!tty || tty === '??') return { ok: false };
      const dev = `/dev/${tty}`;
      const script = `
set found to false
if application "Terminal" is running then
  tell application "Terminal"
    repeat with w in windows
      repeat with t in tabs of w
        if tty of t is "${dev}" then
          set selected of t to true
          set index of w to 1
          activate
          set found to true
        end if
      end repeat
    end repeat
  end tell
end if
if (not found) and application "iTerm2" is running then
  tell application "iTerm2"
    repeat with w in windows
      repeat with t in tabs of w
        repeat with s in sessions of t
          if tty of s is "${dev}" then
            select t
            tell w to select
            activate
            set found to true
          end if
        end repeat
      end repeat
    end repeat
  end tell
end if
return found`;
      const out = execFileSync('osascript', ['-e', script], { encoding: 'utf8', timeout: 10000 }).trim();
      return { ok: out === 'true' };
    }
    // Linux (X11): find a window owned by the pid or one of its parents. Wayland does not allow this.
    if (hasCommand('xdotool')) {
      let cur = pid;
      for (let i = 0; i < 8 && cur > 1; i++) {
        const r = spawnSync('xdotool', ['search', '--pid', String(cur)], { encoding: 'utf8' });
        const win = (r.stdout || '').trim().split('\n').filter(Boolean).pop();
        if (win) { spawnSync('xdotool', ['windowactivate', win]); return { ok: true }; }
        cur = Number(execFileSync('ps', ['-o', 'ppid=', '-p', String(cur)], { encoding: 'utf8' }).trim());
      }
    }
    return { ok: false, hint: 'unsupported' };
  } catch { return { ok: false }; }
}
