---
name: contexto
description: Context hygiene checkpoint. Writes a short handover so the user can /clear or /compact without losing the thread. Use when the user types /contexto.
disable-model-invocation: true
model: sonnet
---

Context checkpoint. Do not read files or run tools except the one write below.

1. If the main goal of this conversation is done: say so in one line and recommend `/clear`.
2. If work is still pending, write a handover of at most 10 lines to the central handoff file. The SessionStart hook printed its path at the start of the session ("Handoff file for this directory"); if you cannot find it, use `~/.claude/handoffs/<cwd with every non-alphanumeric run replaced by "-", lowercase>.md`. Put `<!-- dir: <full working directory> -->` as the first line. Update the existing file if there is one, keep its other sections. Never write `LAST_SESSION.md` into the project folder:
   - Done (what is resolved, with `path:line` where useful).
   - Current state (branch, failing test, open decision).
   - Next step (the exact next action).
   - Gotchas found that are not obvious from the code.
   Then recommend `/clear` (the next session loads the handoff automatically through the SessionStart hook) or `/compact` if the user wants to keep going right now in this same session.
3. Remind in one line: if they will be away more than 1 hour, close the session; resuming later re-caches the whole context.

Reply in Spanish, no more than 8 lines besides the handover.
