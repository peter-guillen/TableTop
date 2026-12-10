# Browser tests

Playwright tests that drive the real client, server and database together (ROADMAP item 24).

## Run them

You need MongoDB running on `127.0.0.1:27017`, Chrome installed, and `npm install` done in `server/`, `client/` and here.

```bash
npm test                              # all tests, no visible browser
npx playwright test signup            # one file
npm run test:ui                       # step through the tests in a window
```

When a test fails, the output names a `trace.zip`. Open it with `npx playwright show-trace <file>` to see every step. In CI, the same traces are in the `playwright-report` download on the failed run.

## How it works

- `playwright.config.js` starts a server on port 1290 and a client on port 5190, so your dev servers on 1234 and 5173 can keep running.
- `global-setup.js` **empties the `rpghub_e2e` database on every run**, then creates the accounts and a few game records. The database address is fixed in the code on purpose, so a run can't empty another one.
- The game records are made up for these tests and separate from `server/seeds`. Renaming or rebalancing real content doesn't break the tests.

## Rules

- Tests run at the same time against one database. A test that changes a record needs a record of its own (`Dim Lantern` belongs to `admin-edit.spec.js`).
- Signups are limited to 5 per hour per server run. Setup uses 2, and `signup.spec.js` and `admin-edit.spec.js` use 1 each, so log in with the accounts from setup where you can.
- `errors.spec.js` fakes broken and failed answers with `page.route`, so the server itself is never broken for the other tests.
- Find things the way a user does: by label, role or text, not by CSS class.
