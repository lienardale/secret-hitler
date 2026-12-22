# Debug notes

One file per non-obvious finding: `.debug/NNN-description-YYYY-MM-DD.md`.
Each note says what was observed, the cause, the fix and how to check it.
Add a line to the index below when you add a note.

## Index

- [001](001-rng-seeding-2026-11-02.md) — RNG seeding: every seed word must reach the first output
- [002](002-websocket-close-handshake-2026-11-02.md) — Client-initiated WebSocket close never completed
- [003](003-workerd-test-pitfalls-2026-11-02.md) — RPC promises with `rejects`, request bodies across Durable Objects
- [004](004-turbopack-minifier-power-board-2026-11-02.md) — Production minifier dropped the 7–8 player power board (browser only)
- [005](005-auth-session-cookie-writes-2026-11-02.md) — Why the website never calls Auth.js's `auth()` (cookie writes race sign-out)
- [006](006-prisma-cli-pitfalls-2026-11-02.md) — Prisma's update banner in generated SQL; `migrate reset` refuses agents
- [007](007-react-form-reset-after-action-2026-11-02.md) — React 19 resets forms after an action: refused forms came back empty
- [008](008-partysocket-fake-close-1000-2026-11-02.md) — partysocket turns its own failures into a close with code 1000: retry it
- [009](009-obscenity-in-workerd-and-word-boundaries-2026-11-02.md) — obscenity in workerd tests (deps optimizer), ASCII word boundaries, doubled letters
- [010](010-e2e-alternate-port-origin-2026-11-02.md) — e2e on another website port: room sockets refused by the Worker's Origin check
- [011](011-unknown-locale-paths-default-404-2026-11-02.md) — Unknown paths got Next's bare 404 (no `lang`); fixed with a `[locale]` catch-all
- [012](012-forced-alarm-skipped-during-own-run-2026-11-03.md) — `runDurableObjectAlarm` does nothing while the room's own alarm runs: retry the check
- [013](013-npm-overrides-ignored-with-lockfile-2026-12-22.md) — npm keeps the old versions when an override is added beside an existing lockfile
