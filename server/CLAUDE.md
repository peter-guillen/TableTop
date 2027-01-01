# Server rules

Express + Mongoose, ESM. The primary rules in the root [CLAUDE.md](../CLAUDE.md) still apply.

## Commands

```bash
npm run dev                 # restarts on save (defaults: port 1234, mongodb://127.0.0.1:27017/rpghub)
npm test                    # vitest run
npx vitest run domains/powers/power.service.test.js   # single file
npx vitest run -t "login sets a first-party cookie"   # single test by name
npm run test:coverage
npm run test:db             # tests against a real MongoDB on this machine (see Tests below)
npm run seed                # load all game data; WIPES each collection first (see Seeds below)
npm run seed -- species items   # only these seeds
```

`npm run dev` lists what to watch with `--watch-path`, so a new top-level folder has to be added there. Plain `node --watch` stays down after a syntax error, even once it's fixed.

`.env`: `MONGODB_URI`, `JWT_SECRET`, `PEPPER` (read by `user.model.js` for password hashing). `server.js` refuses to start without `JWT_SECRET` and `PEPPER` (and, in production, `MONGODB_URI`). Optional: `PORT`, `CLIENT_URL` (CORS origin, default `http://localhost:5173`), `NODE_ENV`, `NETLIFY_PROXY_SECRET` (production only: lets the rate limiters trust Netlify's client IP header, see `shared/middlewares/clientIpKey.js`).

## Language

- **Stay in JavaScript.** The server is not being migrated to TypeScript yet. Don't add `.ts` files or TS tooling here.

## Structure

- `app.js` builds the Express app and mounts every router under `/api/<domain>`. `server.js` loads `.env` (its first import, `dotenv/config`), runs the startup checks, connects to Mongo (exiting with code 1 if that fails), listens, and shuts down cleanly on SIGTERM/SIGINT. Tests import `app.js` directly, so no DB connection is needed. A new domain must be mounted in `app.js`.
- Each domain lives in `domains/<name>/` as `<name>.model.js`, `<name>.routes.js`, `<name>.controller.js`, `<name>.service.js`, plus tests next to them.

## Domain rules

- **Every domain uses a service layer.** New domains start with one. All content domains, plus characters, users and auth, have one. `activity` is exempt on purpose: it is the log itself (one read-only query, written through `logAction`).
  - The service owns all Mongoose calls. The controller only reads `req`, calls the service, and sends the response.
  - Every create/update/delete in a service calls `logAction` from `shared/utils/logger.js` with `{ userId, action, target, targetId, metadata: { before, after } }`. This feeds the `activity` domain.
  - Users logs only role changes, admin deletes and password reset links, storing just `{ username, role }` (moderators can read the log but not the user list). Deleting a user also deletes their characters, without a log entry for each. Signups, profile edits, logins and logouts are not logged.
  - `GET /api/activity` is paged and sends only the action, the record's name, the username and the time. Keep emails and the `before`/`after` copies out of it.
  - Follow `domains/powers/` as the reference implementation. Write each domain's service out in full. Don't build a generic CRUD service or factory (see primary rule 2).
- **Controllers:** 404 when the service returns `null`. Reads return 400 with `{ error: error.message }` for bad input (`ValidationError`, `CastError`) and 500 for server failures such as the database being down. Writes pass errors to `next(error)`.
- **Every async handler catches its errors and always sends a response.** An uncaught rejection or a hanging request can take the live server down. Reads send their own 500; writes call `next(error)`, and the error handler at the end of `app.js` answers 400 for bad input (`ValidationError`, `CastError`, malformed JSON), 409 for a duplicate unique field (Mongo code 11000), the error's own status for an error carrying a 4xx `status` (how `pre("validate")` rules in models report bad input), or a generic 500. Keep that handler last in `app.js`.
- **Every `/:id` route uses `validateObjectId`**, including public GETs.
- **Route protection order:** `checkAuthenticated` → `checkAuthorization("<permission>")` → `validateObjectId`. For library content, GET is public, POST/PATCH need `"content:edit"`, and DELETE needs `"content:delete"`.
- **Permissions, not roles, in routes.** `shared/constants/permissions.js` is the only role → permission map (`content:edit`, `content:delete`, `activity:view`, `characters:play`, `users:manage`). Never write a role list in a route. A new permission goes in that map, and `GET /api/auth/me` sends the user's list to the client.
- **Schema modeling is a decision. Ask me.** Choosing between embed and reference, or snapshot and live reference, is deliberate in this codebase. Example: `Power` keeps effects in three separate arrays (`healthEffects`, `statModifiers` with signed values for both buffs and debuffs, and `conditions` referencing `Condition`). Don't merge or reshape these without asking.
- **Play changes aren't logged:** an update that changes only `stats` or `conditions` (`PLAY_FIELDS` in `character.service.js`) writes nothing to the activity log.
- **Gear:** a `pre("validate")` hook in `character.model.js` rejects equipped items that aren't in the inventory and more than `MAX_ACCESSORIES` accessories. It runs only when the gear changes.
- **Technique picks:** each weapon's picks are in `inventory[].techniques`. A second `pre("validate")` hook checks that the weapon offers each one, that the level unlocks it, and that one weapon, or the two in hand together, has at most `TECHNIQUE_PICKS` for the level. Free techniques (no cost, no recharge) and trait-taught ones don't count. It reads `Item` and `Power` itself, like the requirements hook. The client repeats the rule in `WeaponsTab`, `CharacterLoadout` and `CharacterDetails`: change them together.
- **Requirements:** a `pre("validate")` hook in `character.model.js` checks a character's powers: the level that unlocks each power's `powerLevel` (1-5, through `POWER_LEVEL_UNLOCKS` in constants.js: odd levels 1, 3, 5, 7, 9), `requiredTraits`, the right list for the kind, and the `powerSlots` limit. Grants from claimed profession levels and traits from the species and background use no slot. Automatic grants skip the level and trait checks; the chosen option of a class choice skips only the level check. It also checks `skillRanks`: one rank to spend per level (plus `CLASSLESS_SKILL_RANKS` and each trait's `bonusSkillRanks`), up to `SKILL_RANK_CAPS` with class and background ranks counted. It runs on create, and on update only when the powers, progression, mode, origin, archetype or skill ranks change. The hook reads `Power` and `Profession` itself (an exception to "the service owns all Mongoose calls") so create and update share one copy. The client repeats the free-grant rule in `PowersTab`, `CharacterProgression` and `CharacterDetails`: change them together. Items still use a character-level `minLevel`, and their requirements aren't enforced. New game rules belong on the server too.

## Known issues

- Logs are JSON lines through `console` (`{ time, level, event, ... }`), with no logging library: one line per request (method, path without the query string, status, ms; never IPs, bodies or cookies), plus startup, shutdown, DB and error events. Write new log calls the same way, inline.
- `GET /api/health` is public: 200 `{ status: "ok", db: "connected" }` when Mongo is connected, otherwise 503. It isn't request-logged.
- All server tests pass. Any failure is real.
- The production database is named `test` (ROADMAP item 27).

## Auth

- The JWT lives in an HttpOnly `token` cookie (`SameSite=Lax`, `Secure` in production, 7-day expiry). `shared/middlewares/jwtoken.js` signs it with a `jti` (per-token id) and `tv` (the user's `tokenVersion`).
- `checkAuthenticated` rejects a token when it has no `jti`, when its `jti` is in `RevokedToken` (logout revokes one device), or when its `tv` doesn't match the user's current `tokenVersion` (bumping that revokes every session). It reloads the role from the DB on every request, so `checkAuthorization` sees role changes immediately.
- When clearing the cookie, pass the same options it was set with, as Express recommends for `clearCookie`. (Browsers match cookies by name, domain and path, so this is for consistency rather than something removal depends on.)
- Passwords are stored as `bcrypt(HMAC-SHA256(PEPPER, password))` with `hashVersion: 2`. Accounts without `hashVersion` still use the original `bcrypt(password + PEPPER)`, and a successful login re-saves them in the new form. Don't add a default to `hashVersion`: old accounts would look like version 2. Password length (8 to 128 characters) is checked in `user.service.js`, because the schema only sees the hash.
- Changing a password (`PATCH /api/users/me/password`) raises `tokenVersion`, which ends every session, and sets a new cookie so this browser stays logged in. A wrong current password answers 400, never 401: the client treats any 401 as an ended session. The demo account is refused.
- Forgotten passwords: an admin makes a link (`POST /api/users/:id/password-reset`) and sends it to the person themselves; there is no email service yet. `PasswordReset` holds one entry per user with only the SHA-256 of the token, and a TTL index. A link works once, for 24 hours, and stops working when a newer one is made or the password is changed. Using it (`POST /api/users/password-reset`, public) raises `tokenVersion`. The token sits after the `#` in the address and goes to the server only in a request body: never put it in a URL path, a query or a log entry.
- Emails are stored lowercased and trimmed and looked up the same way at login. Usernames are unique regardless of case (a collation index). `scripts/lowercase-emails.js` converted existing accounts.
- Error bodies are `{ error }` everywhere, auth included.

## Tests

- **Add or update Vitest tests with every server behavior change**, and show the `npm test` output.
- **`npm run test:db`** runs `db-tests/*.db.test.js`: the real app and a real MongoDB on `127.0.0.1:27017`, nothing mocked. They **empty the `rpghub_test` database**; its address is written out in each file so they can't reach another one. Put a test there when the point is what MongoDB does (unique indexes, upserts, sorting, `populate`), and run them after changing a model, an index or a route's permissions. A new content domain gets an entry in `content.db.test.js`.
- Service tests: `vi.mock` the model and `shared/utils/logger.js`, then assert on both the return value and the `logAction` call. See `domains/powers/power.service.test.js`.
- Controller tests: mock the service.
- Route/middleware tests: use supertest against the real `app`, `vi.spyOn` the model methods, and `vi.stubEnv` for `NODE_ENV`/`JWT_SECRET`. Restore everything in `afterEach`. See `domains/auth/auth.routes.test.js`.
- Start one server per test file with `app.listen(0, "127.0.0.1")` in `beforeAll` (close it in `afterAll`) and call `request(server)`, not `request(app)`. `request(app)` listens on all interfaces but connects to 127.0.0.1, so on macOS another process on the same port can answer, which shows up as a stray 404. Written out in each file, no shared helper.
- CI (`.github/workflows/ci.yml`) runs `npm test` and `npm run test:db` on every PR and push to `main`.

## Seeds

- `seeds/run.js` (`npm run seed`) is the only file that connects. A `<x>.seed.js` file only exports its data and `seed<X>` function, and running one directly does nothing. A new seed goes in the list in `run.js`.
- It runs on the database in `MONGODB_URI`, or the local `rpghub` when that isn't set. **`.env` may point at the live database.** Anything that isn't on this machine is refused unless it's named with `--remote=<database name>`. Claude never passes `--remote`: that's the user's call.
- Seeds look each other up by name, so a renamed power also has to be renamed in the item and profession seeds. CI loads every seed into an empty database to catch that.
- Every run gives the records new `_id`s, so characters lose what they pointed at. Once real characters exist, don't re-seed: rename or change a record through the admin pages, which keeps its `_id`.
