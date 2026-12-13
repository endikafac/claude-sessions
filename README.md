# Claude Sessions

**English** · [Español](README.es.md) · [Euskara](README.eu.md) · [Français](README.fr.md) · [Galego](README.gl.md) · [Català](README.ca.md) · [Italiano](README.it.md) · [Português](README.pt.md) · [Português (Brasil)](README.pt-BR.md)

A local dashboard for [Claude Code](https://claude.com/claude-code): see what is open, and **pick up exactly where you left off** after a closed window, a crash or a reboot. Windows, macOS and Linux. One small Node.js app: **no dependencies, no accounts, nothing leaves your machine**.

![Claude Sessions](docs/img/dashboard-en.png)

## Why use it

- **One card per project folder.** Open sessions, the timeline of past conversations and the handoff note live in the same place, newest first.
- **Exact resume.** "Resume" runs `claude --resume <id>` in the right folder, so you land in the same conversation, not just "the last one". Conversations that ended abnormally are flagged **Interrupted**, with one button to resume them all after a reboot.
- **Go to an open session** with one click (Windows: the window; macOS: the exact Terminal or iTerm tab; Linux/X11: the window).
- **Private by design.** It only reads files Claude Code already keeps in `~/.claude`, listens on `127.0.0.1` only, sends nothing anywhere and has zero dependencies to audit.
- **Nothing to configure.** It works on first run and closes itself shortly after you close its window.
- Nine languages, light and dark theme, keyboard and screen-reader friendly, responsive.

## Install

Needs [Node.js 18+](https://nodejs.org) (`winget install OpenJS.NodeJS.LTS`, `brew install node`, or your Linux package manager). Chrome, Edge, Brave or Chromium gives you the app window; any other browser opens a normal tab.

Try it without installing anything:

```
npx github:endikafac/claude-sessions
```

Or install a launcher (Start menu / Desktop, `~/Applications`, or the applications menu):

```
git clone https://github.com/endikafac/claude-sessions
cd claude-sessions
```

- **Windows:** double-click `install.bat`
- **macOS / Linux:** `./install.sh`

Run it again any time to update. It never touches `~/.claude/settings.json`. Optional: list folders that contain `LAST_SESSION.md` notes with `--roots "/path/a,/path/b"`.

## Using it

1. Open **Claude Sessions**. Projects with an open session come first.
2. **Go to this session** focuses its terminal. **Resume** reopens a past conversation. **Open Claude Code** starts one in the folder, as you choose at the top: continue, choose, new, or new with the handoff.
3. Search with `/`. Filters: all, open, interrupted, today, this week.
4. Something missing? Run `node app/launch.mjs --doctor` (it prints counts and paths, never conversation text).

## How it works

`app/launch.mjs` starts a tiny server on `127.0.0.1` (random port) and opens it as an app window; about 45 seconds after you close the window it exits. Data comes from `~/.claude/sessions/*.json` (open sessions), `~/.claude/projects/*/<id>.jsonl` (conversations) and `~/.claude/handoffs/*.md` (notes). `CLAUDE_CONFIG_DIR` is honoured.

## Privacy and security

Loopback only, a token per launch on every API call, Host header check, strict CSP, request size cap, and it only opens folders, files and sessions that its own scan found. See [SECURITY.md](SECURITY.md).

## Honest limits and what is done about them

- **Claude Code deletes old conversations** after about 30 days by default (`cleanupPeriodDays` in `~/.claude/settings.json`). Raise it if you want a longer history; this app only shows what still exists.
- **Needs Node.js 18+.** One-line install commands above, or run it with `npx` without installing anything.
- **It relies on files Claude Code writes in `~/.claude`**, which are not a public API and may change. Parsing is defensive (broken entries are skipped), covered by tests, and `--doctor` shows what is found.
- **Focusing a window** is not possible on Wayland, and macOS asks for Automation permission the first time. The app tells you instead of failing silently.
- **Only this machine's conversations** are listed. Each computer has its own list.
- Not affiliated with Anthropic. "Claude" and "Claude Code" are trademarks of their owner.

## Optional: central handoff setup

Keeps session notes out of your project folders: a `SessionStart` hook loads `~/.claude/handoffs/<folder>.md`, and `/contexto` writes it. One command, safe to re-run, with backups:

```
node claude-setup/install-claude-setup.mjs
```

## Contributing and license

See [CONTRIBUTING.md](CONTRIBUTING.md). Tests: `cd app && node --test` (CI runs Windows, macOS and Linux, Node 18 and 22). Uninstall: `node app/install.mjs --uninstall` (`--purge` also deletes settings). License: [MIT](LICENSE).
