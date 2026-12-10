# RPGHub

[![CI](https://github.com/peter-guillen/TableTop/actions/workflows/ci.yml/badge.svg)](https://github.com/peter-guillen/TableTop/actions/workflows/ci.yml)

A companion app for a tabletop RPG I designed: browse the game's library, build a character, and run it during play. Built with React, TypeScript, Node, Express and MongoDB.

**[Open the live app](https://rpgtabletop.netlify.app/)** and click **Try the demo** on the login page. No sign-up needed.

![The character builder: a level 3 Elf Wizard choosing spells, with stats, gear and level progress alongside](docs/images/character-builder.png)

| Playing a character | Powers library | Admin dashboard |
| --- | --- | --- |
| ![A character during play: HP, MP and Momentum controls, rests, an active condition, and powers with Use buttons](docs/images/character-sheet.png) | ![The searchable list of powers](docs/images/powers.png) | ![Content totals, recent activity and users by role](docs/images/admin.png) |

## What it does

- **Library:** more than 680 powers, plus items, species, backgrounds, classes and conditions, with search and filters. Open to everyone.
- **Character builder:** pick a species, background and class, or play without a class, then level up to 10. Stats are added up from every choice, and the builder explains why something isn't allowed yet.
- **Play mode:** track HP, MP, Momentum and conditions, take rests, and use a power to pay its cost. Every change saves by itself.
- **Admin tools:** editors, moderators and admins manage the game's content and users, with a log of who changed what.

## What to look at in the code

- **The game rules run on the server.** The builder shows what's allowed, but the server checks it again, so an edited request can't save a level 1 character with a level 5 spell. See [character.model.js](server/domains/characters/character.model.js).
- **Sessions can be ended.** Logging out revokes that device's token, and changing a password logs out every other device. Login and signup are rate limited per visitor, even though every request arrives through Netlify. See [checkAuthenticated.js](server/shared/middlewares/checkAuthenticated.js) and [clientIpKey.js](server/shared/middlewares/clientIpKey.js).
- **What to embed, reference or copy is decided case by case.** The reasons, and what each choice costs, are in [SCHEMA_DECISIONS.md](docs/SCHEMA_DECISIONS.md).
- **One permission map.** Routes check permissions such as `content:edit`, never role names, and the client gets the user's permissions from the server. See [permissions.js](server/shared/constants/permissions.js).
- **Tests at four levels:** server units, the real API against a real MongoDB, React components, and whole flows in a browser. All of them run on every pull request.

## How I built this

I started this project in February 2024, while I was teaching myself to code. For almost three years it was how I learned React, Express, MongoDB and, later on, TypeScript. That was mostly trial and error, documentation and Stack Overflow, with a few AI prompts along the way. The [About page](https://rpgtabletop.netlify.app/about) tells that story.

In November 2026 I decided to learn how to work with AI properly, and started building with Claude Code. This project is how I'm learning it. Every commit it helped with says so ("Co-Authored-By: Claude").

- **My part:** the game's rules and direction, what gets built and in what order, and the choices between approaches, such as how data is stored and what happens when something fails. I also set the working rules it follows ([CLAUDE.md](CLAUDE.md)): ask before choosing, keep the code plain, and show the real test results.
- **Claude's part:** most of the code and tests in those commits, drafts of game content and balancing for me to approve, and finding problems for me to decide on.
- **How it's checked:** every change now goes through a pull request with automated tests, and I merge it myself. The decisions are written down with their dates in the [finished roadmap items](docs/ROADMAP_DONE.md).

## Tech stack

| Part | Built with |
| --- | --- |
| Client | React 18, TypeScript, Redux Toolkit (RTK Query), React Router 7, Tailwind CSS, Vite |
| Server | Node.js, Express, MongoDB with Mongoose (JavaScript) |
| Login | JWT in an HttpOnly cookie |
| Tests | Vitest, React Testing Library, Supertest, Playwright |
| Hosting | Netlify (client), Railway (server), MongoDB Atlas |

## Architecture

```mermaid
flowchart LR
    browser["Browser<br/>React + RTK Query"]

    subgraph netlify["Netlify"]
        static["Built client files"]
        proxy["/api proxy"]
    end

    subgraph railway["Railway: Express"]
        routes["Routes<br/>login, permission and id checks"]
        controllers["Controllers<br/>HTTP status codes"]
        services["Services<br/>one per domain"]
        models["Mongoose models<br/>validation and game rules"]
        routes --> controllers --> services --> models
    end

    db[("MongoDB Atlas")]

    browser -- "pages" --> static
    browser -- "/api calls + auth cookie" --> proxy
    proxy -- "signed request" --> routes
    models --> db
```

- **The browser only talks to Netlify.** Netlify passes `/api` calls on to Railway, so the auth cookie stays first-party (iOS Safari blocks third-party cookies).
- **The server is organized by domain, in layers.** Each main domain, such as powers, items, characters or users, has its own routes, controller, service and model. The services record changes to content and characters in an activity log.
- **The client and server share no code.** They're deployed separately, so game constants such as damage types live on the server, and the client loads them from `/api/constants`.

```
server/
├── domains/        # one folder per domain: routes, controller, service, model, tests
├── shared/         # login and permission checks, constants
├── seeds/          # the game data
└── db-tests/       # tests against a real MongoDB

client/src/
├── app/            # routes, layouts, general pages
├── features/       # one folder per domain: API calls, components, pages
└── shared/         # the API setup and small UI pieces

e2e/                # browser tests for both together
```

## Run it yourself

### Prerequisites

- Node.js 20.19 or newer, with npm
- MongoDB, on your machine or on Atlas

### Installation

```bash
git clone <this-repo-url>
cd TableTop

# Backend
cd server
npm install

# Frontend
cd ../client
npm install
```

Create a `.env` file in `server/`:

```env
JWT_SECRET=any_long_random_string
PEPPER=another_long_random_string
```

Those two are required. These are optional:

- `MONGODB_URI`: defaults to the database `rpghub` on your own machine (`mongodb://127.0.0.1:27017/rpghub`). Set it to use another one, such as Atlas.
- `PORT`: defaults to 1234, which the Vite dev proxy expects.
- `CLIENT_URL`: the origin allowed by CORS, defaults to `http://localhost:5173`.

In production only, `NETLIFY_PROXY_SECRET` (a long random string, set to the same value on Railway and on Netlify) lets the login and signup rate limits see each visitor's real IP behind the Netlify proxy. Leave it unset locally.

The client reads one optional variable, `VITE_API_URL`, the base URL for API calls. Leave it unset: the client then calls `/api` on its own origin (the Vite proxy in development, the Netlify proxy in `client/netlify.toml` in production), which keeps the auth cookie first-party.

Load the game data (powers, items, species, backgrounds, classes, conditions):

```bash
# server/
npm run seed
```

This empties each of those collections first. It refuses a database that isn't on your machine unless you name it with `--remote=<database name>`.

Run both dev servers:

```bash
# server/
npm run dev

# client/
npm run dev
```

The server's `npm run dev` restarts on every save using Node's `--watch-path`, which Node supports on macOS and Windows only. On Linux, use `npm start` and restart it yourself.

New accounts are regular users. To make yourself an admin, sign up in the app and then run:

```bash
mongosh rpghub --eval 'db.users.updateOne({ email: "you@example.com" }, { $set: { role: "admin" } })'
```

### Running tests

```bash
# server/
npm test
npm run test:db   # the same server with a real database: needs MongoDB running locally

# client/
npm test

# e2e/ (browser tests: needs MongoDB running locally and Chrome installed)
npm install
npm test
```

The browser tests start their own server and client and use their own database, `rpghub_e2e`. See [e2e/README.md](e2e/README.md).

## API

Reading the library needs no account. Everything else needs a login and the right permission.

| Endpoints | What they do | Who |
| --- | --- | --- |
| `GET /api/powers`, `GET /api/powers/:id` | Read the library | Everyone |
| `POST /api/powers`, `PATCH /api/powers/:id` | Create and edit content | Editors and up |
| `DELETE /api/powers/:id` | Delete content | Moderators and up |
| `/api/characters` | Your own characters, and only yours | Users and up |
| `/api/auth/login`, `/logout`, `/me` | Sessions | Everyone |
| `/api/users` | Sign up and edit your own profile and password. Managing other users is for admins | Depends on the route |
| `GET /api/activity` | Who changed what | Moderators and up |
| `GET /api/constants` | Game constants for the client | Everyone |
| `GET /api/health` | 200 when the database is connected, 503 when it isn't | Everyone |

Items, species, backgrounds, professions (the classes) and conditions work like powers. So do articles, whose drafts only editors can see.

**Roles:** new accounts are **users**, who can browse and build characters. **Editors** can also create and edit content, **moderators** can also delete it and read the activity log, and **admins** can also manage users. **Guests** can only browse.

## What's next

A ready-made demo character, account deletion, and sharing a character with a link. The full list is in [ROADMAP.md](ROADMAP.md).

Found a bug or have a question? [Open an issue](https://github.com/peter-guillen/TableTop/issues).

## License

The code and the game content are licensed separately. See [LICENSE](LICENSE).

- **Code: MIT.** Everything under `client/` and `server/` is MIT-licensed, except the game content below.
- **Game content: all rights reserved.** The game system's design documents (`docs/design/`), its seed data (`server/seeds/`) and its rules text are not covered by the MIT License and may not be reused without permission.
