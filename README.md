# Claude Sessions Dashboard

**Languages / Idiomas / Langues:** **English (this file)** · [Español](README.es.md) · [Français](README.fr.md)

A visual dashboard (Windows HTA) to see **all your recent Claude Code sessions** and jump back into
any of them with one click: open Claude Code in its folder, open the folder, or open its
`LAST_SESSION.md`. Sorted newest-first, with **search**, **pagination** and **ES/EN/FR** languages.

It works on its own (no MCP required). Self-contained and portable.

![docs/img/dashboard-en.png](docs/img/dashboard-en.png)

---

## What it contains

| File | Purpose |
|---|---|
| `dashboard.hta` | The dashboard (UI). |
| `scan-sessions.ps1` | Scanner (PowerShell, no Node needed) that builds the registry from `LAST_SESSION.md` files. |
| `claude-sessions.ico` | App icon. |
| `install.ps1` / `install.bat` | Installer (deploys the app, creates shortcuts, adds the hook, first scan). `install.bat` = double-click. |
| `uninstall.ps1` / `uninstall.bat` | Uninstaller (removes shortcuts, the hook and the runtime folder). |
| `.claude-plugin/` | Plugin manifest + marketplace (optional, to distribute as a Claude Code plugin). |
| `commands/`, `hooks/` | Plugin command and hooks. |

## How it works

- **Two folders (single source of truth):**
  - **Source** (this repo, git / plugin): only code.
  - **Runtime per user:** `%LOCALAPPDATA%\claude-sessions` — the deployed app + the generated
    registry (`claude-sessions.jsonl`, `CLAUDE-SESSIONS.md`, `config.json`, `.sessions-lang`).
- **Each `LAST_SESSION.md` stays in its project root** — that is the source the scanner aggregates.
- `scan-sessions.ps1` scans **one or more project roots** (default: the folder containing this repo;
  override with an argument, `CLAUDE_SESSIONS_ROOT`, or `config.json`) and writes the registry.
  Projects do not have to live on a single drive. A root that is not reachable (an unmounted
  network share, a cloud drive that is offline) is skipped with a warning; if none is reachable
  the registry is left untouched rather than emptied.
- `dashboard.hta` reads that registry from its own folder, so it works wherever it is deployed.
- A `SessionEnd` hook refreshes the registry when a session ends.
- If there are **no sessions yet**, the dashboard still opens and explains how to create one.

## Requirements

- **Windows only** — everything it needs (HTA / `mshta`, PowerShell) is built in. **No Node, no extra installs.**
- **Claude Code CLI** (`claude` on PATH) for the "Open Claude Code" button (the rest of the dashboard works without it).
- **MarkText** (optional) to open `.md` with formatting; falls back to Notepad. Auto-detected at
  `%LOCALAPPDATA%\Programs\marktext\marktext.exe`.

## Quick start (Windows)

**Option A, one command** (PowerShell or Git Bash):

```
git clone https://github.com/endikafac/claude-sessions && cd claude-sessions && install.bat
```

**Option B, let Claude Code do it.** Open Claude Code and paste:

> Clone https://github.com/endikafac/claude-sessions into my projects folder, read its README, run install.bat, then edit %LOCALAPPDATA%claude-sessionsconfig.json so "roots" lists the folders where I keep my projects, and open the "Claude Sessions" shortcut. Show me what you changed before finishing.

No git? Download the ZIP from GitHub (Code > Download ZIP), unzip and double-click `install.bat`.

## Install on a new machine

1. Copy this folder (or `git clone`) anywhere, e.g. `C:\PSProjects\claude-sessions`.
2. Run the installer (any of these):
   - **Double-click `install.bat`** (easiest), or
   - Right-click `install.ps1` → **Run with PowerShell**, or
   - `powershell -ExecutionPolicy Bypass -File install.ps1`
   - Optional projects root: `-ProjectsRoot "C:\your\projects"`. Several are allowed:
     `-ProjectsRoot "C:\your\projects","D:\more\projects"`.
3. Open **"Claude Sessions"** from the Desktop or Start menu. To pin: right-click the shortcut →
   **Pin to taskbar**.

The installer is idempotent, backs up your `settings.json` before editing, and does not duplicate
shortcuts or hooks.

## Configuration (`%LOCALAPPDATA%\claude-sessions\config.json`)

```json
{
  "roots": ["C:\\PSProjects", "G:\\My Drive\\Projects"],
  "exclude": ["\\_backup\\", "\\snapshot\\"]
}
```

- **`roots`** — every folder to scan, up to 4 levels deep. The older single-root form
  (`"root": "C:\\PSProjects"`) is still read, so existing installs keep working.
- **`exclude`** — optional. Any `LAST_SESSION.md` whose path contains one of these fragments is
  left out of the registry. Use it for frozen copies (a migration snapshot, a backup): they hold
  whole projects with their own `LAST_SESSION.md`, which would otherwise show up as duplicates
  pointing at a dead folder instead of at the live project.

Write this file **without a BOM**. `Set-Content -Encoding UTF8` adds one in PowerShell 5.1.

## Update

To get a new version: **double-click `update.bat`** (it runs `git pull` and redeploys). No git? Download the repo again (Code → Download ZIP) and run `install.bat`. The installed version is shown in the dashboard footer.

## Uninstall

Run `uninstall.bat` (double-click) or `powershell -ExecutionPolicy Bypass -File uninstall.ps1`. It
removes the shortcuts, the `SessionEnd` hook (backing up `settings.json`) and the runtime folder
`%LOCALAPPDATA%\claude-sessions`. Your source repo and each project's `LAST_SESSION.md` are left untouched.

## How to generate a session (`LAST_SESSION.md`)

In Claude Code, run `/save-session` (saves `LAST_SESSION.md`; the registry refreshes on session end).
You can also create a `LAST_SESSION.md` at a project root by hand. Then click
**Refresh** in the dashboard.

## Releasing (maintainers)

Bump the number in `VERSION`, commit and push to `main`. A GitHub Action
(`.github/workflows/release.yml`) automatically creates the tag `vX.Y.Z`, the release
and the source ZIP. To do it manually instead: `powershell -ExecutionPolicy Bypass -File make-release.ps1`.

## Use as a Claude Code plugin (optional)

This repo is also a plugin (own marketplace). To enable it, add the marketplace and enable the
plugin `claude-sessions`; its `SessionStart` hook deploys the app and the `SessionEnd` hook refreshes
the registry. See `.claude-plugin/marketplace.json`.

## Optional: central handoff setup for Claude Code

Keeps session state out of your project folders: a `SessionStart` hook loads
`~/.claude/handoffs/<directory>.md` when a session starts, `/contexto` writes it, and `CLAUDE.md` gets
"compact instructions". One command (needs Node.js), safe to re-run, makes backups:

```
node claude-setup/install-claude-setup.mjs
```
