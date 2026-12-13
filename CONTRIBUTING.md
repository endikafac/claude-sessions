# Contributing

Thanks for helping. The project has **no runtime dependencies** and wants to keep it that way.

```
git clone https://github.com/endikafac/claude-sessions
cd claude-sessions/app
node --test            # must pass on Node 18 and 22
node launch.mjs        # try it
```

- Keep changes small and tested (`app/test/`, naming `should_X_when_Y`). New behaviour needs a use case in `docs/use-cases/`.
- Conventional Commits (`feat:`, `fix:`, `docs:` ...).
- UI strings live in `app/ui/i18n.js`. Adding a language means one more block there plus a `README.<code>.md`.
- macOS and Linux fixes are especially welcome: they are covered by CI for tests only, not for window focus or terminals.
