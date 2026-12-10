## Session continuity (central handoff)

- **Central handoff**: session state lives in `~/.claude/handoffs/<directory-slug>.md` (first line
  `<!-- dir: path -->`), never inside the project folder, so it is not shared by mistake. A SessionStart hook
  (`~/.claude/hooks/session-start.mjs`) loads it when a session starts and prints the path to write updates to.
  If there is no central handoff, the hook falls back to an old `LAST_SESSION.md` in the project.
- **When finishing or before `/clear`**: `/contexto` updates that central file (done, state, next step, gotchas).
  If something important changes mid-session (decision, branch, PR), update it right then, not only at the end.
- Durable state (decisions, plans) goes in project files or in the handoff, never only in the conversation.

## Compact instructions

When compacting, **keep**: decisions taken and why, current branch/PR and next step, open questions, key file
paths and errors already ruled out. **Drop**: raw tool output, logs, file listings, full contents of files that
were read, and explorations that led nowhere. For durable state, point to the handoff file instead of copying it.
