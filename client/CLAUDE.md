# Client rules

React 18 + Vite + Redux Toolkit / RTK Query + Tailwind. The primary rules in the root [CLAUDE.md](../CLAUDE.md) still apply.

## Commands

```bash
npm run dev                 # vite on :5173, proxies /api to http://localhost:1234 (start the server too)
npm run build               # runs tsc --noEmit, then vite build
npx tsc --noEmit            # type-check on its own
npm run lint                # ESLint 9 flat config (eslint.config.js), .js/.jsx/.ts/.tsx, max 0 warnings
npm test                    # vitest run (jsdom + React Testing Library)
```

Verify changes with `npm test`, `npm run lint` and `npm run build` (which type-checks), and show their output.

- `tsc` and lint are both at 0 errors. Keep them there: a type error now fails the Netlify build.

## Tests

- Test files sit next to the code they test (`PowersTab.test.tsx`). So far they cover `ProtectedRoute`, `Login`, `CrashPage`, and the character builder's `PowersTab` and `CharacterProgression`. The browser flows (signup, building a character, an admin edit, crashes and missing records) are in [`e2e/`](../e2e/README.md): run them when you change one of those pages, and update them when a label they click changes. Other UI changes still need a check in the browser.
- Each file stubs `fetch` itself with `vi.stubGlobal` and renders with the real `store`, so RTK Query and the 401 handling in `baseApi.ts` run for real. After each test: `cleanup()`, reset the API state, `vi.unstubAllGlobals()`.
- Import `RouterProvider` from `react-router` in tests, not `react-router/dom`: under Node the second one loads another copy of the router.

## Language

- **All client code is TypeScript** (`.ts`/`.tsx`, `strict`). Don't add `.js`/`.jsx` files.
- Shared data shapes go in `features/<domain>/<x>Types.ts`, and empty-form defaults in `<x>Defaults.ts`. Keep them matching the server model.
- `shared/constants/constantTypes.ts` holds only types used by more than one domain (`DamageType`, `Stats`, `Skills`, `Properties`, `StatModifier`, `HealthEffect`, `Resistance`, ...) and the `Constants` response shape. A type used by one domain (for example `Rarity` and `Quality` for items) lives in that domain's `<x>Types.ts`. Don't hardcode DB-backed names (professions, species, backgrounds) as union types; they come from the API.

## Structure

- `src/app/` holds the router (`App.tsx`, `createBrowserRouter`), layouts, top-level pages, the theme context, and `store.ts`.
- **Section pages load on demand.** In `App.tsx`, only home, login, signup and the error pages are imported at the top. Every other route has a `lazy` function that imports its page, so a new section needs one too. A normal `import` of that page anywhere in the first download puts all its code back in it.
- A page that throws, or whose code can't be fetched, shows `CrashPage` under the navigation bar. After a deploy, an old tab reloads itself once to get the new files (see the comments in `CrashPage.tsx`).
- `src/features/<domain>/` holds:
  - `api/`: the domain's endpoints, added to the one base API with `baseApi.injectEndpoints`
  - `pages/`: `<X>Page`, `<X>Details`, `<X>Form`
  - `components/`: form sections (`<X>BasicInfoSection`, ...), `<X>List`, `<X>Preview`
  - `<x>Types.ts` and `<x>Defaults.ts`
- `src/shared/` holds the base API (`shared/api/baseApi.ts`), constants API, the theme, and the shared presentational components in `shared/components/`. Don't add to it without asking (see primary rule 2).
- **Use the shared components instead of writing these by hand:** `LoadingSpinner` and `ErrorMessage` (optional `message`) for a page or list that's loading or failed, `EmptyState` for "nothing here", and in list pages `SearchInput`, `FilterDropdown` (the Filter button, count badge, Clear and popover) and `FilterCheckboxGroup` (one titled list of checkboxes). The powers list is the exception: its ~700 records and per-tab filters get a filter sidebar (a drawer below `lg`), removable filter chips and a result count, written out in `PowerList.tsx` with `FilterCheckboxGroup` for the groups. They only render. The list keeps its own filter state, the options to show and the filtering logic. On a details page, a 404 from the server shows `NotFound` and any other failure shows `ErrorMessage`. There is no shared list, form or detail component: those stay written out per domain.

## Character stats

- **A character's stats are never saved.** `getCharacterStats` in `features/characters/characterStats.ts` adds them up from the class (or the classless base line), species, background, claimed level rewards and equipped gear, then applies the level 1 cap. The builder, the sheet and the list all call it. It's an approved exception to primary rule 2: change the math there, never inline.
- **Green and red numbers mean gear.** The builder and the sheet run the same math again with nothing equipped (`ungeared`) and color the difference. Bonuses from the class, species, background and levels stay neutral.
- **Skills work the same way.** `getCharacterSkills`, in the same file, adds ranks from the class, background, gear and the player's own `skillRanks` (the only part that's saved). `character.model.js` checks the spent ranks with the same rules: change them together.
- **Traits from the species and background aren't saved either.** They use no slot and count for `requiredTraits`. `PowersTab`, `CharacterProgression` and `CharacterDetails` read them from the species and background.
- **Only carried items can be equipped.** The gear tabs list what's in `inventory`, and removing an item in `InventoryTab` unequips it. Items are added in `ItemCatalogTab`. A weapon's technique picks are in its inventory entry (`techniques`) and chosen in `WeaponsTab`. `character.model.js` checks this and `MAX_ACCESSORIES`.
- **Play mode saves on its own.** `CharacterDetails` sends only `stats` and `conditions`, one request at a time, so fast clicks can't save an older value last. The server doesn't log these saves.
- Only current values are saved: `stats.resources.mom`, plus `hp` and `mp` when they're below full. A missing `hp` or `mp` means full.

## State

- **Server data goes through RTK Query.** Use local `useState` for UI and form state. Don't add Redux slices or context for something that is only needed locally. Ask first if global state seems necessary.
- **There is one RTK Query API, `baseApi` in `shared/api/baseApi.ts`.** Don't add another `createApi`. A domain adds endpoints with `baseApi.injectEndpoints` in its own `api/` file, written out in full (no endpoint factories). `store.ts` registers only `baseApi`.
- `baseApi` owns the setup: relative `baseUrl`, `credentials: "include"`, and the one list of `tagTypes`. A new tag type goes in that list. Lists provide `{ type, id: "LIST" }`, single records provide `{ type, id }`, and mutations invalidate the matching tags. Since every domain shares one cache, a mutation can invalidate another domain's tags directly (for example `"Auth"` after a profile change).
- Game enums come from `useGetConstantsQuery()`. Never hard-code them.

## Auth

- The current user comes from `authApi`'s `useGetCurrentUserQuery`. `features/auth/ProtectedRoute.tsx` gates routes and redirects to `/login` or `/forbidden` based on one `permission` (for example `"content:edit"`). Show or hide buttons with `currentUser.permissions.includes(...)`. Never check role names in the client: the server owns the role → permission map and sends the list from `/me`.
- **Logout and expired sessions clear the whole cache** with `baseApi.util.resetApiState()`, public library data included. `app/layouts/Navbar.tsx` does it on logout. `baseApi`'s base query does it when any request gets a 401 while a current user is cached (the server sends 401 only when the session is gone, and 403 for a role that isn't allowed). Nothing per-API needs adding.
- Keep requests relative (empty `VITE_API_URL`). See the cookie note in the root CLAUDE.md.

## Forms

- Domain forms are split into section components that share one `useState` object owned by the form. The form defines its change handlers inline and passes them to the sections as props. Follow the existing `<X>Form` + sections pattern, using `features/powers/` as the reference.

## Styling

- Tailwind utility classes inline. Colors and roles are defined in `shared/styles/theme.ts` (for example, red is reserved for logout and destructive actions). Dark and light mode come from `ThemeContext`.
