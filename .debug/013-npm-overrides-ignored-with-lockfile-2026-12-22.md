# 013 — npm ignores a new override while a lockfile exists

**Observed.** With `"overrides": { "effect": "^3.22.6", "mysql2": "3.27.0" }` added to the root
`package.json`, npm 11.13.0 kept `effect` 3.20.0 and `mysql2` 3.24.4 (the versions `prisma` and
`@prisma/config` pin) and reported no error. `npm audit` still listed both. Removing their entries
from `package-lock.json` and installing again gave the same versions.

**Fix.** Build the lockfile without the old one: move `package-lock.json` and `node_modules` away,
then `npm install` (with `--before=<date a week ago>`, or fresh releases come in). The cause inside
npm was not looked for.

**Check.** `npm ls effect mysql2` shows the overridden versions, and `npm audit` is clean.

**When to drop the overrides.** When `prisma` ships with `effect` >= 3.22.1 and `mysql2` >= 3.25.0.
Both are used by the Prisma CLI only, never by the website.
