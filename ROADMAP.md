# RPGHub Roadmap

What's left to do, in two parts: what a complete app needs, and what helps someone who is looking at this project for a job. Finished items are in [docs/ROADMAP_DONE.md](docs/ROADMAP_DONE.md).

**How to use it:** item numbers never change, because comments in the code refer to them. When an item is done, remove it here and add it to the finished list with its number, the date and any decisions. New items take the next free number (78). Numbers 59 to 77 are game rules, which have their own list.

## Order of work

**Decided (2026-12-09):** the README and the first minute of the demo come before new features.

1. GitHub description and topics (52)
2. Demo character (50)
3. Articles (43)
4. Account deletion, privacy page and page titles, in one PR (45, 46, 49)
5. Backups (44)
6. Character sharing (37)

**Waiting for the app's final name** (decided 2026-12-09: "RPGHub" may change, so this is all done together): the database rename (27), the GitHub repo rename, a domain, and emails (17).

## Part 1: A complete, working app

### Needed

| # | What | Why |
| --- | --- | --- |
| 43 | **Publish 2 or 3 articles**, or hide the section until there are some | The home page promises "in-depth articles", and the page says "No articles yet." |
| 44 | **Database backups.** Check what the Atlas plan includes, set something up, and try restoring from it once | There is no backup plan yet. It matters most once real players have characters |
| 45 | **Delete my account**, from the profile page | Only an admin can delete an account today |
| 46 | **A short privacy page** | The app stores emails, so it should say what it keeps and why |
| 27 | **Rename the `test` database** (Peter, once the name is final). Copy it with `mongodump` and `mongorestore --nsFrom/--nsTo`, then change `MONGODB_URI` on Railway and in `server/.env` | `test` is only MongoDB's default name |
| 17 | **Password reset and email verification by email.** Needs an email service and a domain to send from. The reset page and links from item 42 can be reused | Until then, admins send reset links by hand |

### Nice to have

| # | What | Why |
| --- | --- | --- |
| 37 | **Character sharing:** a public read-only link and a PDF export | Game masters want to see their players' sheets |
| 47 | **Count limited uses:** how often a once-per-rest power or item was used | Play mode (item 36) doesn't track it |
| 48 | **An alert when the site is down or errors** | Today someone has to notice |
| 49 | **Page titles** | Every browser tab says "RPGHub" |

## Part 2: For someone hiring

### Needed

| # | What | Why |
| --- | --- | --- |
| 50 | **A ready-made demo character**, around level 5, and a way to reset it | Every visitor shares the demo account, so anyone can edit or delete what's in it |
| 52 | **GitHub description and topics** (Peter) | Both are empty |
| 53 | **Practise explaining three parts of the code** without notes: login sessions, the character rules, and the schema decisions (Peter) | Interviews ask about the code, not the feature list |

### Nice to have

| # | What | Why |
| --- | --- | --- |
| 54 | **A 60 to 90 second video** of building a character and playing it | Shows the app without a login |
| 55 | **An accessibility and performance check**, with the results in the README | Neither has been measured |
| 56 | **A short case study:** one hard bug, how it was found, and what changed | Shows how you think |
| 57 | **TypeScript on the server** | Only worth it for TypeScript jobs. **Decided (2026-11-21):** the server stays JavaScript for now |
| 58 | **GitHub and LinkedIn links on the About page** | They're only in the footer |

## Housekeeping

- [ ] Move the repo out of `~/Documents` so iCloud stops making copies (Peter).
- [ ] Rename the GitHub repo once the name is final (then change `cd TableTop` in the README).
