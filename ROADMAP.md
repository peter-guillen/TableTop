# RPGHub Roadmap

Cleanup goals from the full re-review (2026-11-07). Items are numbered in the order to do them. The first goal (items 1–11) is a live site that **can't be crashed, can't be brute-forced, has green CI, and an accurate README**, all before any refactoring.

Check items off as they land; delete ones that become irrelevant.

## What's left

**Decided (2026-12-09):** finish the necessary work first. New features are on hold until it's done.

**Necessary, waiting for the app's final name** (decided 2026-12-09: "RPGHub" may change, so everything with the name in it waits and is done together):

1. Item 27: rename the `test` database.
2. Rename the GitHub repo.
3. Item 17: a domain and an email service, then password reset and email verification by email. Until then, admins send reset links (item 42).

**Any time:** move the repo out of `~/Documents` (Peter).

**On hold** (new features, nice to have): item 37 (sharing). Items 36 (character tracker) and 41 (conditions page) were taken off hold and finished on 2026-12-09.

## Baseline

| Measure | 2026-11-07 | Now (2026-11-21, with PR #22) |
| --- | --- | --- |
| Server tests | 58 passing, 2 failing | 165 passing, 0 failing (with PR #24) |
| Server coverage | 53% lines, 29% branches | 75% lines, 61% branches (with PR #24) |
| Unauthenticated crash points | 24 | 0 (item 2, verified live) |
| Client type errors / lint / tests | 16 / broken / 0 | 0 / clean / 0 |
| Client JS files | 16 | 0 |
| Vulnerable packages (`npm audit`, server / client) | 15 / 15 | 2 / 2, all moderate (item 7) |
| Client bundle | 657 KB, one file | 648 KB, one file (item 25: 384 KB first, the rest on demand) |

## 1. Stop the bleeding: live site safe and accurate

- [x] **1. Deploy `auth-sessions`.** Merged in PR #10 (2026-11-08). Verified live: a token reused after logout gets 401, a second session stays logged in when another logs out, and `/api/traits`, `/api/archetype` and `/api/library` return 404.
- [x] **2. Crash points.** Error handling only. Moving these domains to the service layer is item 28.
  - Added error handling to the 20 async handlers that had none (articles, backgrounds, professions, species, users, auth).
  - Added `validateObjectId` to all 18 `/:id` routes that lacked it (the original count of 4 missed multi-line PATCH/DELETE routes).
  - Article, background, profession and species creates now respond on error instead of hanging.
  - Added one error handler at the end of `app.js` (400 for bad input, generic 500 otherwise), and 404 instead of 200 + `null` for missing records.
  - Merged in PR #13 and verified live: malformed ids get 404 and the server stays up, malformed JSON gets a 400 JSON error.
  - Client: species, background and profession detail pages (and the profession edit form) show the NotFound page on a 404 and keep "Something went wrong." for real failures.
- [x] **3. Fix the 2 character tests.** They were out of date: they expected `user` (the code uses `userId`) and a 400 (the code returns 500). Rewritten to mock the new character service (item 28) on 2026-11-21; they check the list is scoped to the user and a database failure answers 500.
  - `coverage/` is in `server/.gitignore` on its own line.
  - Delete enforces ownership in one `findOneAndDelete({ _id, userId })` (now in `character.service.js`). Service tests cover the delete and the not-yours case.
- [x] **4. Rate limiting** on login and signup. PR #30, deployed and checked live (2026-11-28): 5 failed logins locked one account with the per-account message while another account logged in fine from the same network, and the `RateLimit` headers showed signed requests through Netlify counted per visitor IP, separate from unsigned direct calls to Railway. (Before it: 6 bad logins in a row were never blocked.)
  - `trust proxy` doesn't work here. The probe (PR #29) showed `X-Forwarded-For` holds Netlify's egress address, not the visitor's, so every visitor would share one limit. The visitor's IP is only in Netlify's `x-nf-client-connection-ip`.
  - **Decided (2026-11-28):** the per-IP limits use `x-nf-client-connection-ip`, but only when the request carries a valid `x-nf-sign` (Netlify signed proxy redirect, `NETLIFY_PROXY_SECRET` on both Netlify and Railway). Otherwise they use `req.ip`. IPv6 is grouped by /56. One shared function, `shared/middlewares/clientIpKey.js`. The `/api` and SPA rules moved from `public/_redirects` to `client/netlify.toml`, since signed redirects only work there.
  - express-rate-limit, in-memory counts. Login: 20 failed per IP and 5 failed per email per 15 minutes; only failed logins count; the demo account is exempt from the per-email limit but not the per-IP one. Signup: 5 new accounts per IP per hour; failed signups don't count.
  - The 429 body is `{ error, retryAfterMinutes }`, and the login and signup pages show its message.
  - The temporary probe is removed in the same PR.
- [x] **5. Server-side auth validation.** Done on `fix/auth-validation` (2026-11-28).
  - Emails are stored lowercased and trimmed and looked up that way at login. `server/scripts/lowercase-emails.js` converts existing accounts (dry run by default, `--apply` to write; it reports clashes instead of changing them).
  - Usernames are unique regardless of case (a unique index with a case-insensitive collation). Signup answers 409 "That username is taken" / "That email is already registered".
  - Passwords are 8 to 128 characters (checked in `user.service.js`).
  - **Decided (2026-11-28):** bcrypt's 72-byte cutoff applied to `password + PEPPER`, so long passwords pushed the pepper out of the hash. New hashes are `bcrypt(HMAC-SHA256(PEPPER, password))` (`hashVersion: 2`, always 44 bytes). Old hashes still work, and a successful login re-saves them in the new form.
  - The login error says "email". All error bodies, including the auth middlewares, are now `{ error }`.
- [x] **6. Startup checks.** Done with item 23 on `feat/startup-and-ops` (2026-11-28).
  - `server.js` refuses to start (exit 1, a `missing_env` log line) without `JWT_SECRET` and `PEPPER`, and in production without `MONGODB_URI`. A missing `NETLIFY_PROXY_SECRET` in production is a warning.
  - `.env` loads first (`import "dotenv/config"` is the first import), so `CLIENT_URL` from `.env` now reaches CORS.
- [x] **7. Dependency vulnerabilities.** Fixed in PR #17 (2026-11-21): `npm audit` went from 15 vulnerable packages to 2 moderate in both the server and the client, with every critical and high alert fixed. Raised floors: mongoose `^9.12.3`, vitest / `@vitest/ui` / `@vitest/coverage-v8` `^4.1.12`, vite `^7.3.8`, react-router-dom `^6.30.6`. The server has 0 production vulnerabilities.
  - Left open: react-router's open-redirect advisory covers all of 6.x and is fixed only in v7 (item 39). Fixed by item 39 (2026-12-09). nodemon's minimatch advisory has no fix yet (see Housekeeping).
  - 2026-12-09: new advisories. `npm audit fix` moved the client's cross-spawn to 7.1.2 and minimatch to 11.0.12 (both dev-only, through ESLint; lockfile only). Left: react-router in the client (item 39) and nodemon's minimatch in the server.
- [x] **8. Client type check.** Fixed the 16 type errors, then made `npm run build` run `tsc --noEmit` first. Along the way, `/api/constants` now sends `DAMAGE_TYPES`, `RARITY`, `QUALITY`, `MATERIALS` and `PROPERTIES` as arrays (the client called `.map` on them as objects), and the duplicate game types were merged into `constantTypes.ts` (shared) or the one domain that uses them.
- [x] **9. Lint.** `eslint.config.js` (flat config, `typescript-eslint`) lints `.js`, `.jsx`, `.ts` and `.tsx` with 0 errors and 0 warnings. `react/prop-types` is off (TypeScript checks props), and `react/no-unescaped-entities` only forbids `>` and `}`.
- [x] **10. CI.** `.github/workflows/ci.yml` (2026-11-28): on every PR and push to `main`, one job runs the server tests and another runs the client type check, lint and build (Node 22, `npm ci`). Status badge in the README. The client tests joined the client job with item 24 (2026-12-09).
  - Fixed the flaky route tests along the way: each test file now binds its supertest server to `127.0.0.1`, because on macOS another process could answer on the same port (a stray 404).
  - **Decided (2026-11-28):** no required status checks or branch protection yet. CI is informational; revisit after a few PRs have run.
- [x] **11. README accuracy.** Done on `chore/quick-wins` (2026-11-27).
  - Removed "production-grade" (bring it back once item 10, CI, is done).
  - Removed "migrating to TypeScript" (the client is TS, the server stays JS) and "RTK Query + slices" (there are no slices).
  - "Past 15 domains" is now 11, `PORT=5000` is now 1234, and `CLIENT_URL` and `VITE_API_URL` (leave unset) are documented.
  - `cd rpghub` is now `cd TableTop`, the current repo name (see Housekeeping).
  - The roles list now has all five roles, and the License section explains the split (MIT code, game content reserved).

## 2. Finish auth

- [x] **12. Login and signup experience.** Done on `feat/login-signup-ux` (2026-11-28). **Decided (2026-11-28)** as listed.
  - [x] Required fields, a loading state ("Logging in…" / "Creating account…") and double-submit protection. The signup form checks the server's rules first: email format and password 8 to 128 characters, with a hint.
  - [x] Show specific signup errors, like an email that's already taken (with item 5: the signup page shows the server's 400/409/429 message).
  - [x] Return users to the page they wanted after login, or after signing up from the login page. The page travels in router state (never a URL parameter) and only same-site paths are accepted.
  - [x] Redirect logged-in users away from the login and signup pages (to home).
  - [x] The navbar's account area stays empty while `/me` is loading or failing with a 5xx or a network error, instead of showing "Log In". A real 401 still shows "Log In".
- [x] **13. `ProtectedRoute`.** Stop treating server errors as "logged out".
  - [x] Only a 401 from `/me` (or no answer yet) means logged out (`fix/protected-route-errors`, 2026-11-28). A 5xx, a network failure or an unreadable reply shows "We couldn't reach the server to check your login." with a Try again button (**decided 2026-11-28**). A user already loaded stays on the page when a background refetch fails.
  - [x] It no longer remounts the page on background refetches: it shows the spinner only while there's no user yet (done with item 29, which refetches the current user more often).
- [x] **14. Expired sessions.** Fixed by item 29: a 401 on any request while a user is cached clears the whole cache, so the current user and private data are dropped and `ProtectedRoute` sends the visitor to `/login`.
- [x] **15. Password change.** Done on `feat/password-change` (2026-12-09). `PATCH /api/users/me/password` checks the current password, saves the new one (8 to 128 characters) and raises `tokenVersion`, which logs out every other device. This browser gets a fresh cookie and stays logged in.
  - **Decided (2026-12-09):** the form is a separate card on `/profile` and asks for the new password twice, because there's no password reset yet (item 17).
  - **Decided (2026-12-09):** the demo account is refused by its email (403), since its password is public.
  - 5 failed tries per account per 15 minutes. A wrong current password answers 400, because the client reads a 401 as an ended session.
- [x] **16. Move the demo account off `rpg.com`**, a real domain someone else owns. Done on `feat/demo-account-email` (2026-12-09).
  - **Decided (2026-12-09):** the new address is `demo@rpghub.example`. `.example` is reserved, so nobody can own it.
  - `server/scripts/move-demo-account.js` changes the live account (dry run by default, `--apply` to write). Run it right after the deploy: until then "Try the demo" doesn't work.
- [ ] **17. Password reset and email verification by email.** These need an email service, and a domain to send from. The reset page and links from item 42 can be reused.
- [x] **42. Password reset links from an admin.** Done on `feat/reset-link` (2026-12-09), so a forgotten password no longer means a lost account.
  - **Decided (2026-12-09):** a link works for 24 hours and once. Links are in their own collection (`PasswordReset`), hashed. After the reset the person logs in with the new password.
  - Admins only, from the Users table. Not for their own account or the demo account. Making a link goes to the activity log, without the link.

## 3. Engineering signals: tests, hardening, operations

- [x] **18. Server tests.** Done on `feat/character-db-tests` (2026-12-09).
  - [x] Tests against a real database (`feat/server-db-tests`, 2026-12-09): `npm run test:db`, also in CI (60 tests with the characters below). The real app with a local MongoDB (`rpghub_test`), not `mongodb-memory-server`, to match the browser tests. They cover signup, login, logout, password changes and role changes; create, read, edit, delete and permissions for all seven content types; paging in the activity log; and the indexes. Four bugs planted to try them out were missed by the unit tests: case-sensitive usernames, duplicate names, editors deleting content, and no expiry on logged-out tokens.
  - [x] Content reads answer 500 without the database's message (`domains/readFailures.test.js`).
  - [x] Characters in `test:db` (`characters.db.test.js`): saving, editing and deleting; nobody else, admins included, can open or change a player's character; and the power rules (level, required traits, lists, slots, free class grants) with saved powers and classes.
  - Branch coverage of the unit tests is 78% (from 29%).
- [x] **19. helmet.** Security headers, which also removes the `x-powered-by: Express` header. Done on `chore/quick-wins` (2026-11-27), with a test in `app.test.js`.
- [x] **20. Schema validation for content bodies.** Done on `feat/content-validation` (2026-12-05).
  - Professions: a `pre("validate")` hook enforces the grant rules (auto needs a trait and no options, professionChoice needs 2+ options and no trait, playerChoice has neither) and answers 400 with the level in the message. `updateProfession` loads, sets and `save()`s like powers and items (item 38), so a PATCH can't skip them. The client form still blocks bad grants first.
  - Articles (**decided 2026-12-05**): `title` (150), `synopsis` (300) and `body` (50,000) are required and capped. `author` is a User reference that the server sets from the login on create and never takes from the body; pages show the username. `comments` (never used) is gone. New `status` (`draft`/`published`, default `draft`) and `tags` (up to 10, lowercased, 30 characters each).
  - Drafts: public `GET /api/articles` and `/:id` return published articles only (a draft answers 404). New `GET /api/articles/manage` and `/manage/:id` (login + `content:edit`) include drafts. Editors see a Drafts section on `/articles`, the edit form and admin page load through `/manage`, and anyone with `content:edit` can publish. The list filters by one tag at a time.
  - Profile: a non-string text field answers 400 "Profile <field> must be text" instead of a 500.
  - Existing articles have no author reference or status, so they won't show anywhere public. They were mock data: delete them (decided 2026-12-05, no migration script).
- [x] **21. Server-side game rules.** Done on `feat/character-rules` (2026-12-09). Before it, `minLevel` and slot limits were only checked in the client, and `requiredTraits` wasn't checked anywhere.
  - **Decided (2026-11-21):** validate a character save against its stored level: each power's `minLevel`, its `requiredTraits`, and power counts no higher than `powerSlots`. `level` and `powerSlots` stay editable; the server doesn't own progression yet.
  - A `pre("validate")` hook in `character.model.js` checks each power's level, required traits, list (spells or traits) and the slot counts, and answers 400 naming the power. `updateCharacter` loads, sets and `save()`s so a PATCH can't skip it.
  - **Decided (2026-12-09):** what a profession grants at claimed levels uses no slot: automatic grants, plus one option per class choice. Free picks and powers chosen in the Powers tab do. Automatic grants also skip the level and trait checks.
  - **Decided (2026-12-09):** on update the rules run only when the powers, progression, mode or profession change, so a character that already breaks a rule can still be renamed.
  - **Decided (2026-12-09):** the builder locks powers whose required traits are missing, and blocks deselecting a trait that another selected power needs.
  - Powers deleted from the library are ignored by the checks, because the builder can't show them.
  - Fixed along the way: classless characters lost their empty `archetype` on save, which crashed their detail and edit pages, and the detail page crashed on characters saved before leveling existed.
  - Still not checked on the server: stat increases from leveling, and `minLevel` / `requiredTraits` on items.
- [x] **22. Database indexes and pagination.** Unique indexes already exist (content `name`, user `email`, the `RevokedToken` TTL).
  - [x] Add indexes on `Character.userId` and `ActivityLog.createdAt` (`chore/quick-wins`, 2026-11-27).
  - **Decided (2026-11-21):** paginate only the activity log (today a fixed `.limit(100)`) and possibly the user list. Content libraries stay unpaginated because the client filters them in memory.
  - [x] Activity log pages (`feat/activity-pagination`, 2026-12-09). `GET /api/activity?page=&limit=` answers `{ logs, page, totalPages, total }` (25 per page, 100 at most). A new Activity tab in the admin page shows the full log with Previous/Next; the dashboard card keeps the 10 newest.
  - **Decided (2026-12-09):** each entry shows the record's name ("Updated Power: Fireball"). The response no longer carries the actor's email or the before/after copies of the record.
  - **Decided (2026-12-09):** the user list stays unpaginated. The Users tab searches it in the browser and the dashboard counts roles from it; revisit at many hundreds of accounts.
- [x] **23. Operations.** Done with item 6 on `feat/startup-and-ops` (2026-11-28).
  - `GET /api/health`: public; 200 when MongoDB is connected, 503 otherwise (**decided 2026-11-28**). Pointing Railway's healthcheck at it is a setting for you to change.
  - JSON-lines logging through `console`, with no dependency: one line per request (method, path without query, status, ms; no IPs, bodies or cookies) plus startup, shutdown, DB and error events (**decided 2026-11-28**).
  - SIGTERM/SIGINT: stop accepting connections, let requests in flight finish, close MongoDB, exit 0 (forced exit after 10 s).
  - Exits with code 1 when the first DB connection fails.
- [x] **24. Client tests.** Vitest + React Testing Library, plus Playwright flows for signup, building a character and an admin edit.
  - [x] Vitest + React Testing Library, and a CI step (2026-12-09). 27 tests: `ProtectedRoute` (login, permission, outage and ended-session cases), `Login` (return page, error messages, demo account), and the builder's slot, level, trait and class-grant rules (`PowersTab`, `CharacterProgression`).
  - [x] Playwright flows in the new `e2e/` folder, with their own CI job (2026-12-09). 5 tests: signup with logout and login, a taken email, building and leveling a character, an admin renaming a power (and the activity log entry), and a regular user being refused. They use a small fixed set of game records, not the seeds. They also found that the account menu button had no accessible name (fixed).
- [x] **25. Client resilience.** Done on `feat/client-resilience` (2026-12-09).
  - Crash page: a page that breaks shows `CrashPage` ("Critical Fail", in the style of the 404 page) with the navigation bar still working. It replaced the router's developer error screen.
  - Code splitting: the 12 section pages load on demand. The first download went from 689 KB to 384 KB (185 to 122 KB compressed). A thin bar shows when a page takes more than 0.2 s to load.
  - **Decided (2026-12-09):** a tab left open across a deploy reloads itself once when a page file is gone, then shows the crash page if that didn't help.
  - Power, item, article and character details now tell a missing record (404 page) from a server failure (error message), like the other three.
- [x] **26. Local setup.** Done on `feat/local-setup` (2026-12-09).
  - `npm run seed` loads all game data in the right order, or only the seeds you name. Seeding powers also reloads items and classes, which store power ids.
  - Guard: a database that isn't on this machine is refused unless it's named with `--remote=<name>` (**decided 2026-12-09**). `seeds/run.js` is the only file that connects, so a seed file can't skip the guard. The old scripts also printed the full database address, password included; this one prints only the host and database name.
  - CI loads every seed into an empty database on each PR.
  - The README covers a local setup from an empty database, including the first admin.
  - **Decided (2026-12-09):** no Docker Compose. MongoDB installed locally is enough.
  - **Decided (2026-12-09):** re-seeding keeps giving records new ids. Once characters are real there is no more re-seeding: a renamed power is an edit to the same record, which keeps its id.
- [ ] **27. Rename the `test` database.** (You're handling this, once the app's name is final.) Copy it with `mongodump` and `mongorestore --nsFrom/--nsTo`, then change `MONGODB_URI` on Railway and in `server/.env`.
- [x] **28. Service layer for the older domains.** Articles, backgrounds, professions, species, characters, users and auth have no service. Move each one to the pattern in `domains/powers/`: the service owns the Mongoose calls and calls `logAction` on every write. Write each service out in full, with no generic CRUD service. Kept separate from item 2 so the crash fixes ship first.
  - [x] Auth (PR #22). `userMe` stays in `auth.controller.js`, which calls `authService.getCurrentUser`. Auth doesn't log logins or logouts.
  - [x] Articles, backgrounds, professions and species (2026-11-21). Each has a service with tests. Create now answers 201 with the bare record (it was 200 with a `{ success, message, ... }` wrapper, keyed `profession` for species). PATCH now returns the updated record and runs validators (it returned the old record and skipped them). The client didn't read either response, so it needed no change. Reads in all seven service domains now answer 400 for bad input and 500 for server failures (powers, items and conditions answered 400 for everything).
  - [x] Characters (2026-11-21). The service scopes every query to the owner and applies the field allowlist (inline in create and update), so no caller can set `userId` or `_id`. Delete is owner-scoped in one query (`findOneAndDelete({ _id, userId })`). Write errors now go through `next(error)`, so a 500 no longer sends the database's error message to the client.
  - [x] Users (PR #22, logging narrowed 2026-11-22). Only role changes and admin deletes go to the activity log, storing only `{ username, role }` (moderators can read the log but not the user list). Signups and profile edits aren't logged. The "can't change your own role or delete yourself" checks live in the service and still answer 400. A user deleted mid-role-update answers 404. Role and profile updates send server failures as a generic 500 instead of 400 with the database's message.
  - Activity stays without a service, on purpose: it is the log itself, one read-only query, with writes going through `logAction`.
- [x] **38. PATCH skips the `pre("validate")` rules.** `findByIdAndUpdate` with `runValidators` only checks single fields, so a PATCH can break the cross-field rules in `power.model.js` (spells need a school, techniques need weapon properties, ...) and `item.model.js`. Fix: load the document, apply the changes, and `save()` so the hook runs.
  - Done on `fix/patch-runs-validate-rules` (2026-11-28) for powers and items, the only models with cross-field rules. Their update services load the document, `set()` the changes and `save()`. A rule broken by a PATCH now answers 400 with the rule's message. `_id`, `__v`, `createdAt` and `updatedAt` are dropped from the body first: the forms send the whole fetched record back, and a stale `__v` would make `save()` fail with a `VersionError` (a 500).
  - `save()` validates the whole document, not just the changed fields. A stored record that already breaks the current schema (say, a missing `description`) answers 400 on every PATCH until the missing field is sent too.
  - Professions got their `pre("validate")` in item 20, and `updateProfession` switched the same way.

- [x] **40. Small fixes** found while writing the tests for item 18. Done on `fix/small-fixes` (2026-12-09).
  - [x] Two conditions could have the same name. `name` now has a unique index, like every other content type except articles. If the live database already has duplicates, MongoDB doesn't build the index and the server starts anyway, so check before deploying.
  - [x] Deleting a user left their characters in the database with no owner. **Decided (2026-12-09):** they are deleted too, permanently. The admin page asks before deleting a user.
  - [x] nodemon brought the server's last two `npm audit` alerts. **Decided (2026-12-09):** Node's own watch mode replaces it. It uses `--watch-path`, because plain `--watch` didn't restart after a syntax error was fixed.

## 4. Architecture

> **Decided (2026-11-08):** items 29–31 are allowed under the shared-infrastructure exception to primary rule 2. Share only the setup and policy (API base, 401 handling, permissions, small UI pieces). Endpoints, services and domain logic stay written out per domain.
>
> **Decided (2026-11-21):** logout and expired sessions clear the whole RTK Query cache (`resetApiState()`), public library caches included. Tag types are one list on the base API. Permissions are `content:edit`, `content:delete`, `activity:view`, `characters:play` and `users:manage`, checked by the existing `checkAuthorization` middleware. The server stays JavaScript.

- [x] **29. One RTK Query API** instead of 12. `shared/api/baseApi.ts` holds the setup (relative URL, `credentials: "include"`, one `tagTypes` list, the 401 handler). Every domain, plus constants and the admin activity log (previously a raw `fetch`), adds its endpoints with `injectEndpoints`; hook names didn't change. Logout is one `resetApiState()`. `userApi`'s `onQueryStarted` workarounds became plain `"Auth"` tag invalidations. Fixes item 14.
- [x] **30. Central roles.** The hardcoded role arrays are replaced with permissions. Built on `arch/permissions` (2026-11-21), rebased onto `main` and finished on `arch/central-roles` (2026-11-28).
  - `server/shared/constants/permissions.js` is the only role-to-permission map (`content:edit`, `content:delete`, `activity:view`, `characters:play`, `users:manage`). Every route calls `checkAuthorization("<permission>")`.
  - `/me` adds the user's `permissions`; the client gates routes (`ProtectedRoute permission=...`), navbar links and Edit buttons with it. `/admin` needs `content:delete`; the login response is unchanged. Role names stay only in the admin role dropdown and the dashboard's counts by role.
  - Checked in a browser for all five roles (65 checks: `/me`, navbar links, route guards, the Users tab, Edit buttons, and the server's 403s).
- [x] **31. Shared UI, kept small.** `shared/components/` now has `LoadingSpinner` (a real spinner with `role="status"`), `ErrorMessage`, `EmptyState`, `SearchInput`, `FilterDropdown` and `FilterCheckboxGroup`. They replace the hand-written versions in the item, species, background and power lists (17 checkbox groups, 4 click-outside effects) and the loading/error lines in the detail pages, forms, admin and character pages. `ArticleList` no longer spins forever when there are no articles. No generic list, form or detail component; those stay per domain. Inline messages inside form sections and character tabs were left as they are.
- [x] **32. TypeScript.** The client is fully TypeScript (PR #12). The server stays JavaScript (decided 2026-11-21); the README claim comes out in item 11. Client follow-ups, done:
  - Removed the `as unknown as string` cast in `PowerPreview.tsx`. The type was already right: the server stores a power's `conditions[].condition` as an ObjectId and doesn't populate it, and `powerTypes.ts` types it as `string`.
  - Turned off `allowJs` in `client/tsconfig.json` and dropped `.js`/`.jsx` from `include`.
  - Raised `lib` to ES2022, so `UserPage.tsx` calls `Intl.supportedValuesOf` without a cast.
  - [x] **Client: all 16 JS files converted** (no `.js`/`.jsx` left in `client/src`). The profession form, its sections and the profession card were rebuilt against the model: `name`, stat modifiers, armor/weapon/skill proficiencies from `/api/constants` (which now sends `ARMOR`), starting items, and a level 1 to `MAX_LEVEL` `levelRewards` editor. The form blocks saving incomplete grants until item 21 checks them on the server. Details and edit fetch one profession by id.
- [x] **39. Upgrade to React Router 7.** Done on `feat/react-router-7` (2026-12-09): `react-router-dom` 6.30.6 became `react-router` 7.18.7, which fixes every open client advisory (open redirects, slow route matching on crafted URLs). `npm audit` in the client is at 0.
  - **Decided (2026-12-09):** import from `react-router`, not `react-router-dom`, which is only a wrapper in v7 and isn't published for v8. `RouterProvider` comes from `react-router/dom`.
  - The two `v7_*` future flags are gone, since they're the default now.
  - Checked in a browser before and after with the same results: route guards for all five roles, `/me` failures, login and signup, and in-app navigation.
  - v8 needs React 19.

## 5. Polish

- [x] **33. Site metadata.** A favicon (`client/public/favicon.svg`, replacing the Vite logo), a meta description and Open Graph tags. Done on `chore/quick-wins` (2026-11-27).
- [x] **34. README visuals.** Done on `docs/readme-visuals` (2026-12-09): four screenshots (`docs/images/`), an architecture diagram, and the embed vs. reference reasoning in `docs/SCHEMA_DECISIONS.md`. The builder picture is also the link preview (`og:image`).
- [x] **35. Repo files.** A `LICENSE` (MIT for the code; game content in `docs/design/` and `server/seeds/` all rights reserved) and a root `.gitignore`. Done on `chore/quick-wins` (2026-11-27).

## 6. On hold: new features

- [x] **36. Character tracker.** Finish the builder, then add a live tracker for HP, MP and conditions during play.
  - [x] Finish the builder (2026-12-09): stats (PR #51), origin traits, starting gear and skill ranks (PR #54), then an inventory, accessories and a corrected rules page (`feat/builder-gear`). **Decided (2026-12-09):** characters equip only what they carry, and players can add any item at any time.
  - [x] Live tracker on the character sheet (`feat/play-mode`, 2026-12-09): HP with damage and healing, MP, Momentum, short and long rests, conditions, and a Use button that pays a power's cost. Every change saves on its own.
  - **Decided (2026-12-09):** conditions show their rules and don't change stats, and play changes aren't written to the activity log.
  - The condition descriptions now match GAME_RULES section 12. `server/scripts/apply-condition-text.js` updates an existing database (dry run by default, `--apply` to write).
  - Not tracked: how often a once-per-rest power or item was used.
- [ ] **37. Sharing.** A public read-only character link and a PDF export.
- [x] **41. Conditions page.** `/conditions` lists all 14 with their rules and a search, linked from the Game Resources menu. Done on `feat/demo-polish` (2026-12-09).

## Housekeeping (not code)

- [x] Delete the stale branches (2026-11-15): `Testing`, `admin-features`, `weapons-features`, `login` and the merged PR branches, plus the old `login`/`Testing` stashes.
- [ ] Rename the GitHub repo to RPGHub (then change `cd TableTop` in the README).
- [ ] Move the repo out of `~/Documents` so iCloud stops making copies.
