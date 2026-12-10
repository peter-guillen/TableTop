# RPGHub

[![CI](https://github.com/peter-guillen/TableTop/actions/workflows/ci.yml/badge.svg)](https://github.com/peter-guillen/TableTop/actions/workflows/ci.yml)

A full-stack TTRPG companion application for browsing, managing, and building around RPGHub's custom RPG system — powers, items, species, backgrounds, professions, and character creation. Built as a portfolio project to demonstrate deliberate backend architecture, not just CRUD plumbing.

**Live app:** https://rpgtabletop.netlify.app/

![The character builder: a level 3 Elf Wizard choosing spells, with stats, gear and level progress alongside](docs/images/character-builder.png)

| Character sheet | Powers library | Admin dashboard |
| --- | --- | --- |
| ![A character during play: HP, MP and Momentum controls, rests, an active condition, and powers with Use buttons](docs/images/character-sheet.png) | ![The searchable list of powers](docs/images/powers.png) | ![Content totals, recent activity and users by role](docs/images/admin.png) |

## Why this project is more than a CRUD app

Most "TTRPG database" projects stop at models and endpoints. RPGHub is built around the actual design problems that show up once a domain gets complex:

- **Domain-Driven Design backend.** The server was migrated from a flat MVC structure to a DDD architecture once the project grew to 11 domains, with clear separation between domain logic and infrastructure concerns.
- **Deliberate schema modeling, not just Mongoose defaults.** The `Power` schema separates effects into three independent arrays (`healthEffects`, `statModifiers`, `conditions`) rather than one generic "effect" blob — `statModifiers` unifies buffs and debuffs through signed values instead of duplicating logic, and `Condition` was graduated from an embedded blob into its own referenced domain model once it needed independent lifecycle and reuse across powers.
- **Embedded vs. referenced, decided per case.** Document relationships (snapshot vs. live-reference, embed vs. reference) are chosen deliberately based on whether data needs to move with its parent or stay live and shared — not defaulted to whichever Mongoose pattern is easiest to write. The reasoning and the costs are in [docs/SCHEMA_DECISIONS.md](docs/SCHEMA_DECISIONS.md).
- **State architecture matches the data's shape.** Server data goes through RTK Query: one base API holds the shared setup (credentials, cache tags, 401 handling), and each domain injects its own endpoints. Everything else is local `useState`. There are no hand-written Redux slices, because no state needed one.
- **Shared constants without a shared codebase.** Because frontend and backend deploy independently (Netlify + Railway), backend constants are exposed through a dedicated `/api/constants` RTK Query endpoint instead of being duplicated or fragile-imported across the split deployment.

## Tech Stack

**Frontend:** React + Vite, TypeScript, Redux Toolkit / RTK Query, Tailwind CSS
**Backend:** Node.js + Express (JavaScript, ES modules), MongoDB + Mongoose, Domain-Driven Design architecture
**Auth:** JWT with session cookies
**Testing:** Vitest (backend unit tests for services, controllers, and middleware, plus API tests against a real MongoDB), plus React Testing Library on the client (route guards, login, character builder rules) and Playwright browser tests for the main flows
**Deployment:** MongoDB Atlas · Netlify (frontend) · Railway (backend)

## Features

- **Power / Item / Species / Background / Profession Library** — browsable, searchable catalogs of custom game content
- **Admin Panel** — full CRUD for game content management, gated by role
- **Character Builder** — composes data across multiple library domains into a single character state
- **JWT Authentication** — session-cookie-based auth persistence
- **Dark/Light Theme** — persisted via cookies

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
- **Each domain has its own routes, controller, service and model**, from powers and items to characters and users. The services record every change to content and characters in an activity log.

## Project Structure

```
server/
├── domains/              # DDD-organized business domains (powers, items, characters, etc.)
├── shared/
│   └── middlewares/      # Authentication, authorization, and ID validation
└── ...

client/
└── src/
    ├── app/               # routes, layouts, top-level pages
    ├── features/          # feature-driven modules (admin, powers, items, characters)
    │   └── powers/
    │       ├── api/       # RTK Query endpoints
    │       └── pages/
    └── shared/

e2e/                       # Playwright browser tests for both together
```

## Getting Started

**Try the live demo:** click **Try the demo** on the login page, or log in with email `demo@rpghub.example` and password `demo`. The demo account is a regular user: it can browse the library and build characters.

### Prerequisites

- Node.js 20.19 or newer
- MongoDB (local or Atlas account)
- npm or yarn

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

## API Overview

### Auth

| Method | Endpoint             | Description       | Auth |
| ------ | -------------------- | ----------------- | ---- |
| POST   | `/api/users/register` | Register new user | No   |
| POST   | `/api/auth/login`    | Login user        | No   |
| POST   | `/api/auth/logout`   | Logout user       | Yes  |
| GET    | `/api/auth/me`       | Get current user  | Yes  |

### Powers

| Method | Endpoint          | Description      | Auth       |
| ------ | ----------------- | ---------------- | ---------- |
| GET    | `/api/powers`     | Get all powers   | No         |
| GET    | `/api/powers/:id` | Get single power | No         |
| POST   | `/api/powers`     | Create power     | Editor+    |
| PATCH  | `/api/powers/:id` | Update power     | Editor+    |
| DELETE | `/api/powers/:id` | Delete power     | Moderator+ |

_(Items, species, backgrounds, professions, and conditions follow the same pattern.)_

### Health

| Method | Endpoint      | Description                                                    | Auth |
| ------ | ------------- | -------------------------------------------------------------- | ---- |
| GET    | `/api/health` | 200 when the server can reach MongoDB, 503 when it can't       | No   |

### Constants

| Method | Endpoint         | Description                                                                                                     | Auth |
| ------ | ---------------- | --------------------------------------------------------------------------------------------------------------- | ---- |
| GET    | `/api/constants` | Backend-owned constants, shared with the frontend at runtime rather than duplicated across the split deployment | No   |

## User Roles

- **Admin** — everything a moderator can do, plus managing users and roles
- **Moderator** — everything an editor can do, plus deleting content and viewing the activity log
- **Editor** — creates and edits game content
- **User** — browses the library and builds characters (new accounts start here)
- **Guest** — browses the library only

## Development Status

Live and in active development. The library, auth, admin tooling and character builder are deployed, with rate limiting, server-side validation and CI in place. Next is password reset by email, then a live character tracker and character sharing. See [ROADMAP.md](ROADMAP.md).

## Contributing

Issues and pull requests are welcome.

1. Fork the project
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a pull request

## Contact

Questions or feedback — open an issue on GitHub.

## License

The code and the game content are licensed separately. See [LICENSE](LICENSE).

- **Code: MIT.** Everything under `client/` and `server/` is MIT-licensed, except the game content below.
- **Game content: all rights reserved.** The game system's design documents (`docs/design/`), its seed data (`server/seeds/`) and its rules text are not covered by the MIT License and may not be reused without permission.
