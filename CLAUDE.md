# CLAUDE.md

Timely is a time tracking PWA. All data lives in the browser (IndexedDB); there is no backend. Same stack and UI as the sibling VielGeld repo.

## Commands

```bash
pnpm dev          # service worker is not registered in dev
pnpm build        # static export to out/ (also type-checks)
npx serve out     # preview the production build; needed to test PWA/offline
pnpm lint
pnpm test         # node --test lib/
```

## Conventions

- Next 16 static export (`output: "export"`): no route handlers or dynamic server components. See `AGENTS.md`.
- Dexie schema is in `lib/db.ts`; ids are strings from `newId()`. Schema changes need a new `db.version(n)`.
- Dexie Cloud sync is optional, enabled by `NEXT_PUBLIC_DEXIE_CLOUD_URL` at build time.
- shadcn `base-nova` (Base UI, so `render`, not `asChild`). Monospace font, so use `min-w-0`/`truncate` in flex rows.
- Pure logic goes in `lib/` with `node:test` files; import with explicit `.ts` extensions in files tests touch.
- Dates are local `YYYY-MM-DD` strings (`isoDate` in `lib/dates.ts`).

## Timer model

- `entries` rows are `{id, name, parentId?, start, end?}`. Running timers form one chain: a new one starts inside the innermost, stopping one also stops everything inside it.
- `presets` are just names; tapping one on Track starts a normal entry. Deleting an entry moves its children up a level.
- Own time is never stored. `segments()` in `lib/time.ts` gives each moment to the innermost active timer; the Track and Stats pages both derive from it.
- The Stats donut uses the `--cat-1..8` colours in `app/globals.css` (a CVD-checked order; do not reshuffle). Presets past the eighth fold into "Other".
- A "week" is a fixed block of the month (1–7, 8–14, 15–21, 22–28, 29–end), not a calendar week: `weekOf` in `lib/dates.ts`.
