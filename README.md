# Claude Sessions

**Languages:** **English** · [Español](README.es.md) · [Français](README.fr.md)

A local dashboard for [Claude Code](https://claude.com/claude-code). It shows what is open right now, lets you
**pick up exactly where you left off** after a closed window, a crash or a reboot, and keeps a searchable history
per project. Windows, macOS and Linux. One small Node.js app, **no dependencies, no cloud, nothing leaves your machine**.

![docs/img/dashboard-en.png](docs/img/dashboard-en.png)

## What you get

- **One card per project folder.** Everything about a path lives in the same place: its open sessions, a timeline of its past
  conversations (newest first, last 30 days) and its handoff summary. Projects with an open session come first.
- **Open sessions:** project, working or waiting, since when, and **Go to this session** to bring its terminal to the front.
  Windows: the window. macOS: the exact Terminal or iTerm tab. Linux: the window on X11 (needs `xdotool`).
- **Pick up where you left off:** every past conversation shows the last thing you typed. **Resume** opens a terminal in that
  folder with `claude --resume <id>`, so you land in the same conversation. Conversations that ended abnormally are flagged
  **Interrupted**, with one button to resume them all after a reboot.
- **Handoffs:** read from `LAST_SESSION.md` files and central handoffs (`~/.claude/handoffs/*.md`, written by `/contexto`).
  Search (`/`), filters (all, open, interrupted, today, week), and four ways to open: continue, choose, new, or new reading the handoff.
- Light and dark theme, ES/EN/FR (follows your system), keyboard and screen-reader friendly, responsive.

## Install

Needs [Node.js 18+](https://nodejs.org) and Chrome, Edge, Brave or Chromium (any other browser opens it as a normal tab).

```
git clone https://github.com/endikafac/claude-sessions
cd claude-sessions
```

- **Windows:** double-click `install.bat` (or `node app/install.mjs`). Creates *Claude Sessions* on the Desktop and Start menu.
- **macOS / Linux:** `./install.sh`. Creates `~/Applications/Claude Sessions.app` (macOS) or an applications-menu entry (Linux).

Run it again any time to update (`update.bat` also does `git pull`). It never edits `~/.claude/settings.json`.
List the folders where you keep projects once, then press Refresh:

```
node app/install.mjs --roots "/home/me/projects,/home/me/work"
```

Try it without installing: `node app/launch.mjs`.

## How it works

`app/launch.mjs` starts a tiny HTTP server on `127.0.0.1` (random port) and opens it as a chrome-less app window.
When the window closes, the server exits by itself about 45 seconds later. Data comes from files Claude Code already writes:

| Source | Used for |
|---|---|
| `~/.claude/sessions/<pid>.json` | open sessions (a file whose process is gone means the session was interrupted) |
| `~/.claude/projects/<folder>/<sessionId>.jsonl` | resumable conversations and their last prompt |
| `~/.claude/handoffs/*.md`, `LAST_SESSION.md` | project history and summaries |

`CLAUDE_CONFIG_DIR` is honoured. User data lives in `%LOCALAPPDATA%\claude-sessions`, `~/Library/Application Support/claude-sessions`
or `~/.local/share/claude-sessions`: `config.json` (`{"roots": [...], "exclude": [...]}`) and `prefs.json`.

**Security:** loopback only, per-launch token on every API call, Host header check (DNS rebinding), strict CSP, request size cap,
and the app only opens folders, files or sessions that its own scan reported. See `docs/use-cases/resume-sessions.md`.

## Limits

- iOS/Android are out of scope: Claude Code does not run there.
- Linux on Wayland cannot focus another window; the app tells you instead of failing silently. Terminals tried: x-terminal-emulator, gnome-terminal, konsole, kitty, alacritty, xfce4-terminal, xterm.
- Only conversations Claude Code stored in `~/.claude` can be resumed; deleted folders are not offered.

## Optional: central handoff setup for Claude Code

Keeps session state out of your project folders: a `SessionStart` hook loads
`~/.claude/handoffs/<directory>.md` when a session starts, `/contexto` writes it, and `CLAUDE.md` gets
"compact instructions". One command (needs Node.js), safe to re-run, makes backups:

```
node claude-setup/install-claude-setup.mjs
```

## Develop

```
node --test app/test/        # unit + API security tests, no install needed
```

CI runs them on Linux, macOS and Windows (Node 18 and 22). Release: bump `VERSION`, push to `main`.

## Legacy Windows HTA

The previous PowerShell/HTA dashboard (`dashboard.hta`, `*.ps1`) is kept for machines without Node.js; `install.bat` falls back to it.
It is deprecated and does not have the resume features.

## Uninstall

`node app/install.mjs --uninstall` (add `--purge` to also delete `config.json` and preferences).
