# CLAUDE.md

Guidance for Claude Code in this repository. The plan is `docs/plan.md`.

## Shell preamble

The Bash tool does not load `~/.zshrc`, so Node is not on PATH. Start Node commands with:

```bash
source "$HOME/.nvm/nvm.sh" && nvm use 24 >/dev/null && cd /Users/alienard/Code/secret-hitler &&
```

## Commands

```bash
npm test                          # every workspace
npm -w @sh/engine run test        # rules engine (unit + property tests)
npm -w @sh/engine run simulate -- --games 20000
npm run dev:setup                 # once: local ticket keys + HMAC secrets (gitignored)
npm -w @sh/rooms run dev          # wrangler dev, :8787
npm -w @sh/rooms run test         # rooms tests, inside workerd
npm run bots -- --players 7 --timers fast [--kill-one]   # bots play a game on wrangler dev
npm -w @sh/rooms run ticket -- --create                  # a ticket + URL to poke at by hand
npm -w @sh/web run db:up          # Docker Postgres on :5434 (docker-compose.yml), migrates sh + sh_test
npm -w @sh/web run dev            # next dev, :3000 (needs dev:setup, db:up and the rooms Worker)
npm -w @sh/web run test           # web unit (node) + ui (jsdom) + integration (real Postgres sh_test)
npm -w @sh/web run test:integration
npm -w @sh/web run admin:grant -- <email>   # make an account ADMIN
npm -w @sh/web run build && npm -w @sh/web run e2e   # Playwright (RUN_E2E=1 adds it to ci.sh)
# e2e beside a wrangler dev already on :8787: build with ROOMS_URL=http://localhost:8788, run with
# PLAYWRIGHT_ROOMS_PORT=8788 (its own wrangler, own local state in apps/rooms/.wrangler/e2e);
# PLAYWRIGHT_PORT=3101 moves the website too (the e2e Worker allows that origin)
npx -w @sh/web playwright test a11y.spec.ts keyboard.spec.ts   # axe (WCAG 2.1 A/AA) + keyboard-only play
bash scripts/ci.sh                # local mirror of CI (SKIP_BUILD=1 to skip builds)
npm -w @sh/rooms run deploy:staging   # Cloudflare (needs `npx wrangler login`)
vercel deploy --prod                  # from the repo root (linked to secret-hitler-staging)
```

Deploys, secrets and the staging URLs are in `docs/deploy.md`. Never print a secret: write it to a
mode-600 file and pipe it into `vercel env add` / `wrangler secret put`.

The rooms Worker is documented in `docs/protocol.md` (tickets, messages, close codes, room
rules). The room rules live in `apps/rooms/src/room/room-core.ts`, a pure class tested with a
fake clock; `GameRoom.ts` is only the Durable Object shell (SQLite, sockets, alarm).

The website (`apps/web`): `components/game/` is the game table (pure, driven by a `PlayerView`;
try it at `/fr/dev/table`, a local engine sandbox shown only with `ENABLE_TEST_PAGES=1`),
`components/room/` the room around it (lobby, chat, host controls), `lib/room-client/` the
socket and its store, `lib/guest/` the guest cookie, `lib/rooms/` the signed calls and tickets.
Server env is checked by `lib/env.ts`. Browser code must not import protocol modules that build
zod schemas: plain constants live in `packages/protocol/src/constants.ts`.

Accounts (M4): `auth.ts` (Auth.js, used only to sign in/out), `lib/auth/` (credentials check,
session token, `current-user.ts`, verification links, display names), `app/[locale]/(auth)/`
(sign-in/up, `/bienvenue` onboarding, `/verifier-email`), `app/[locale]/profil/` (history,
blocks, rename, deletion), `app/[locale]/jouer/` (public lobby + quick match),
`app/api/internal/games` (results from the rooms outbox, `lib/games/`). Prisma schema and
migrations in `apps/web/prisma/`, client in `lib/db/prisma.ts`.

Moderation (M5): word filters in `packages/protocol/src/moderation/` (`filters.ts` = `containsSlur`
for chat, `isOffensiveName` for names; lists in `words.ts`; matchers built lazily) and the
website ↔ rooms schemas in `moderation-api.ts` (docs/protocol.md § Moderation). Rooms side: report
evidence, bans and renames in `room-core.ts`. Website: `lib/moderation/` (`bans.ts` active bans,
`visits.ts` rooms an account got tickets for, `ingest.ts` reports from the room outbox, `admin.ts`
moderator actions, `access.ts` role checks), `app/api/internal/reports`, `app/[locale]/admin/`
(`/admin/signalements`, `/admin/bannis`, MODERATOR/ADMIN only, 404 for others),
`components/admin/`, the room's player menu (`components/room/PlayerMenu.tsx`, report/block actions
in `app/[locale]/salle/[code]/actions.ts`), and `/conduite`. The contact address is
`CONTACT_EMAIL` in `lib/contact.ts`. Bans apply to accounts only; chat is stored in Postgres only
inside a report's evidence.

Installable web app (PWA): `app/manifest.ts`, icons from one SVG source in `lib/pwa/icons.ts`
(`app/icon.svg` and the PNG route `app/app-icons/[file]/route.tsx`: URLs end in `.png` so the
locale proxy skips them), service worker `public/sw.js` registered by
`components/pwa/ServiceWorker.tsx` (production only), `components/pwa/KeepScreenOn.tsx` (screen
wake lock during a game). **The worker never caches HTML or `/api/*` responses** and ignores
non-GET and cross-origin requests (the rooms Worker): pages are network-only with
`/offline.html` as the offline fallback, and only hashed `/_next/static/*` files are cached. Bump
`VERSION` in `sw.js` when its caching changes.

Content pages (M6): `/regles`, `/credits`, `/mentions-legales`, `/confidentialite` (namespaces
`rules`, `credits`, `legal`, kept out of the client bundle by the layout), all built with
`components/site/ContentPage.tsx`; the footer (`components/site/SiteFooter.tsx`) is rendered once
by `app/[locale]/layout.tsx`; unknown paths reach `app/[locale]/not-found.tsx` through
`[...rest]`. Publisher, hosts, `SOURCE_CODE_URL` (null until the repo is public) and
`LEGAL_UPDATED` live in `lib/legal.ts`: bump `LEGAL_UPDATED` whenever the legal pages change, and
update `HOSTS` + `privacy.hosting.*` when a host, region or company changes. Every item of
"What we changed" in `CREDITS.md` has a twin in `messages/*/credits.json`
(`tests/unit/credits-sync.test.ts` checks count, titles and the exact credit line). Any new cookie
or browser storage key gets a line on the privacy page.

Game table (M6): `components/game/hold.ts` is the shared hold-to-reveal hook (role card, private
log lines, investigation panel: their content is not in the DOM until revealed); `status.ts` has
the pure table helpers (`waitingSeats` = engine `pendingActors`, `voteWarnings`, counters);
`initials.ts` gives unique initials per table; `motion.ts` spots what changed since the last
render for the CSS reveals (only under `prefers-reduced-motion: no-preference`). Component tests
are `*.test.tsx` (the `ui` project ignores `components/**/*.test.ts`). Turn alerts (tab-title
prefix + vibration): `lib/turn-alert/`, mounted by `components/room/TurnAlerts.tsx` in
`GameStage`; the vibration preference is `localStorage["sh:turn-alert:vibrate"]`. Form fields use
`border-field` (3:1 contrast); `border-rule` is for decoration only.

Retention (M6): `lib/retention/cleanup.ts` holds every period the privacy page states
(`RETENTION_MS`); change both together. It runs daily from `app/api/internal/cron/cleanup`
(Vercel Cron, `CRON_SECRET`). Deleting a suspended account bars its address until the suspension
ends (`lib/moderation/barred-emails.ts`: a keyed fingerprint, never the address; checked by
sign-up and Google sign-in).

## Rules that matter

- **The engine is pure.** `packages/engine/src` has no I/O, clock or `Math.random`
  (ESLint enforces it). Randomness comes from the seeded RNG stored in the state.
- **Hidden information.** Clients only ever receive `viewFor(state, viewer)` output.
  Never send or log the full state, the deck order, hands or the seed. In `apps/rooms`, only
  `src/room/connections.ts` (and the lobby) may call `.send(` (ESLint enforces it), and every
  outgoing message is checked against the strict protocol schemas outside production.
- **No external calls in the message path.** Results to the website go through the room's
  outbox and the lobby is updated from the alarm.
- **Rules are checked against the official PDF** (`docs/plan.md` § Rules engine lists the
  subtle ones: tracker reset only on enactment, chaos ignores powers and the Hitler check,
  reshuffle mixes the remaining deck with the discards, term limits relax at ≤ 5 alive).
- **License.** CC BY-NC-SA 4.0. No ads, no paid features, no app stores. Every rule change
  compared with the board game goes into the "What we changed" list in `CREDITS.md`.
- **Reading the session.** Server code reads the account with `getCurrentUser()` /
  `requireOnboardedUser()` (`lib/auth/current-user.ts`), never Auth.js's `auth()`: that one
  rewrites the cookie on every call and races sign-out (`.debug/005`). The proxy never touches the
  session. The JWT holds only `id` + `sv` (sessionVersion); bump `User.sessionVersion` to sign an
  account out everywhere.
- **Prisma.** Import the client only from `@/lib/generated/prisma/client` (generated, gitignored;
  `postinstall` runs `prisma generate`). Errors are logged by our listener (`lib/db/log.ts`), which
  drops only named expected lines; never add Prisma's own `"error"` stdout logging. New
  migrations: `npx prisma migrate diff … --script` into a new folder (never merge stderr into it,
  `.debug/006`), then `npm -w @sh/web run db:migrate` / `db:migrate:test`. Integration and e2e
  tests only ever touch a local `*_test` database (`tests/_db/test-db.ts` refuses anything else).
- **Forms.** Server actions return message keys, never throw expected failures, check the
  origin first, and send back what was typed (React resets forms after an action, `.debug/007`).
- Package manager: npm (workspaces). TypeScript stays on 5.x (TS 7 breaks next build); ESLint 10.
- **Dependencies.** Renovate merges patch and minor updates once CI is green (7-day hold); majors, 0.x
  minors and the framework, database and sign-in packages wait for a person (`renovate.json`).
  `security.yml` scans weekly and opens an issue when `main` is red. Merging deploys nothing.
- **Rate limits** that guard abuse live in Postgres (`DB_RATE_LIMITS` in
  `lib/security/db-rate-limit.ts`: sign-in/up, guest cookies 20/h per IP, room creation 10/h per
  identity and per IP, reports 10/h, quick match…); only tickets and join-by-code lookups use the
  per-instance memory limiter.
- **Parallel integration runs** each need their own database: the tiers TRUNCATE every table.
  Export `POSTGRES_URL` and `POSTGRES_URL_NON_POOLING` pointing at another local `*_test`
  database (create it, then `npm -w @sh/web run db:migrate:test`).
- Non-obvious findings go in `.debug/NNN-description-YYYY-MM-DD.md` with an index line.
