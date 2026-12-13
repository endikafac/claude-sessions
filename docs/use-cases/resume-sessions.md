# Use cases: resuming Claude Code work

Test ids refer to `app/test/*.test.mjs` (name contains the behaviour).

## UC-1 See what is open right now
- Actor: developer with several Claude Code terminals.
- Main flow: open the app; "Open now" lists each live session with project, state (working/waiting) and start time.
- Alternative: no session open: empty message.
- Errors: a leftover `~/.claude/sessions/<pid>.json` whose process is gone or reused is not listed (`should_list_only_live_processes_when_session_files_are_stale`).

## UC-2 Go to an open session
- Main flow: "Go to this session" brings that terminal to the front (Windows: window; macOS: exact Terminal/iTerm tab by tty; Linux/X11: window via xdotool).
- Error: cannot focus (Wayland, no xdotool): toast tells the user to find the window; nothing else breaks.
- Security: only pids reported as live can be focused (`should_refuse_to_open_folders_that_the_scanner_did_not_report`).

## UC-3 Pick up where I left off after a close, crash or reboot
- Main flow: "Pick up where you left off" lists closed conversations of the last 14 days with the last thing the user typed; "Resume" opens a terminal in that folder with `claude --resume <sessionId>`.
- Alternative: several were interrupted (a leftover session file exists): "Resume all N interrupted" asks for confirmation and opens one terminal each.
- Errors: folder deleted or nothing typed: the conversation is not offered (`should_mark_conversations_interrupted_when_a_session_file_is_left_behind`, `should_extract_last_prompt_and_skip_system_noise_when_reading_transcript`).

## UC-4 One view per project
- Main flow: each folder appears once, merging its open sessions, its conversation timeline (newest first) and its handoff; projects with an open session come first (`should_merge_live_conversations_and_handoff_of_the_same_path_into_one_project`, `should_put_projects_with_an_open_session_first_then_newest`). Search, filter (all/open/interrupted/today/week), choose how to open (continue/choose/new/with handoff), "Open Claude Code".
- Paths that differ only by case, slashes or a trailing separator are the same project.
- Sources: `LAST_SESSION.md` under the configured roots and central handoffs `~/.claude/handoffs/*.md`; newest wins per folder (`should_merge_last_session_and_handoff_keeping_the_newest_per_folder`).
- Alternative: unreachable root is skipped with a warning; excluded and temporary folders are ignored (`should_skip_excluded_and_hidden_folders`).

## UC-5 Safe local app
- The server listens on 127.0.0.1, requires a per-launch token and a matching Host header, serves a strict CSP, caps request bodies and exits ~45 s after the window closes (`should_reject_api_calls_without_token`, `should_reject_foreign_host_header_when_dns_rebinding`, `should_reject_oversized_bodies_and_save_valid_prefs_only`).
