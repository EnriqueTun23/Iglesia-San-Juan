# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Website for Parroquia San Juan Bautista (Tekax, Yucatán). React 19 + Vite + TypeScript SPA, fully static: **no backend, no database, no API keys**. All content lives in hand-edited JSON under `public/data/`.

Two nested guides go deeper; read the relevant one before working in that folder:

- [src/components/CLAUDE.md](src/components/CLAUDE.md) — the `ui/` primitives and their variant APIs, the layout shell, the two families of homepage section, and the news/calendar widgets.
- [src/pages/CLAUDE.md](src/pages/CLAUDE.md) — the route map, the standard page skeleton, which pages deviate, and how to add a route.

## Commands

```bash
npm run dev          # dev server
npm run build         # tsc -b && vite build  → dist/
npm run preview        # serve the build
npm run lint          # eslint (flat config, ignores dist/)
npm run typecheck     # tsc -b --noEmit
npm run check:data    # validates public/data/*.json — exits 1 on problems
npm run generate:images  # regenerates the placeholder SVGs in public/img/
```

There is **no test runner and no test files** — don't look for one or invent test commands. `npm run check:data` plus `typecheck` and `lint` are the verification gates. Node version is pinned in `.nvmrc` (v26.10.0).

`check:data` ([scripts/check-data.mjs](scripts/check-data.mjs)) validates JSON syntax, duplicate `id`/`slug` in any top-level array, unexpected CJK/fullwidth characters, and that referenced images exist. Its image check only matches `^/img/*.svg`, so JPG/PNG paths pass unverified.

## Architecture

### Data flow — one-directional, no route loaders

`public/data/*.json` → [src/lib/fetcher.ts](src/lib/fetcher.ts) (`fetchData`) → one hook per domain in [src/features/](src/features/) → page renders.

- **Nothing fetches except a `features/` hook.** Pages consume a `useX()` hook for their primary content; adding a data source means adding a feature hook, never a `fetch` in a component. The homepage preview sections (`CalendarPreview`, `NewsPreview`, `GalleryPreview`, `SupportCta`) are the one place a *component* calls a hook, because they pull a different domain than the page they sit on — see [src/components/CLAUDE.md](src/components/CLAUDE.md).
- React Router is used for element routing only ([src/app/router.tsx](src/app/router.tsx)) — no `loader`/`action`. TanStack Query owns all loading, error and cache state.
- Query keys are centralized in [src/lib/queryKeys.ts](src/lib/queryKeys.ts); never inline a key string.
- Defaults in [src/app/queryClient.ts](src/app/queryClient.ts): 30 min `staleTime`, no refetch on window focus. Because the JSON is static, editing a file during `dev` may need a hard reload.
- `DATA_BASE` is derived from `import.meta.env.BASE_URL`, so a non-root Vite `base` keeps working. Never hardcode `/data/...`.
- News detail has no per-item file: `useNewsDetail` fetches the whole `news.json` index and finds by `slug` ([src/features/news/useNews.ts](src/features/news/useNews.ts)).

### Page pattern

Each page in [src/pages/](src/pages/) does, in order: `usePageMeta(title, description)` → feature hook → `<PageHeader>` with `breadcrumbs` → three independent ternaries on `isPending` / `isError` / `data`. Error copy names the missing JSON file (e.g. "No pudimos leer /public/data/news.json.") so parish editors can self-diagnose. Full skeleton, deviations and the add-a-route checklist: [src/pages/CLAUDE.md](src/pages/CLAUDE.md).

`usePageMeta` ([src/lib/seo.ts](src/lib/seo.ts)) mutates `document.title` and meta tags in an effect — there is no SSR or meta framework.

### The JSON contract

[src/types/index.ts](src/types/index.ts) is the single contract with every file in `public/data/`. Adding or renaming a field means editing **both** the type and the JSON (and often `check-data.mjs`). Types are grouped by file in the same order as the data directory.

Extending news body blocks requires three edits: the `NewsBlock` union in `types/index.ts`, the `case` in [src/components/news/NewsBody.tsx](src/components/news/NewsBody.tsx), and the JSON.

Fields added for the parish design: `NavLink.children` (desktop/mobile submenus), `HeroSlide.titleAccent` (gold italic second line) and `HeroSlide.credit` (photo licence credit — required by the CC licences of the Wikimedia images in `public/img/hero-*.jpg`).

Icons are referenced **by string name** in the JSON (`"calendar"`, `"heart"`) and resolved through the `ICONS` map in [src/components/ui/Icon.tsx](src/components/ui/Icon.tsx). A new icon must be imported from `lucide-react` and registered there, or it won't render.

### Liturgical theme is runtime, not build-time

`useLiturgicalTheme` ([src/features/site/useLiturgicalTheme.ts](src/features/site/useLiturgicalTheme.ts)), called once from `RootLayout`, reads `public/data/theme.json` and writes `--color-brand-50 … --color-brand-950` onto `document.documentElement`, plus `data-liturgical-theme`.

Consequence: the brand scale in `@theme` ([src/styles/index.css](src/styles/index.css)) is only the fallback (verde). **Always style with `brand-*` Tailwind classes or `var(--color-brand-*)`** — a hardcoded green hex will not follow the season (verde / morado / blanco).

### Styling

Tailwind v4, CSS-first — **there is no `tailwind.config.js`**. Everything is in [src/styles/index.css](src/styles/index.css):

- `@theme` — color, font, radius, shadow and easing tokens. Change a token, the whole site follows.
- `@utility` — `container-page`, `eyebrow`, `surface-card`, `font-display`, `no-scrollbar`.
- `@layer components` — section backgrounds (`.section-cream|white|soft|deep`), `.card-premium`, `.card-image`/`.image-zoom` (hover zoom driven by a parent `.group`), `.link-underline`, `.divider-ornament`, hero/page-header animation classes.

Prefer the existing primitives in [src/components/ui/](src/components/ui/) over ad-hoc markup — `Container`, `Section`, `SectionHeading`, `Badge`, `Button`/`buttonStyles()`, `Icon`, `Reveal` and the `States` set. Their variant APIs and conventions are in [src/components/CLAUDE.md](src/components/CLAUDE.md). `cn()` ([src/lib/cn.ts](src/lib/cn.ts)) is clsx + tailwind-merge.

Accessibility and reduced motion are already wired (skip link in `RootLayout`, `:focus-visible` outline, a global `prefers-reduced-motion` block, and `useReducedMotion` in `Reveal`). Keep new animation behind the same guards.

### Dates and recurrence

[src/lib/format.ts](src/lib/format.ts) implements Spanish formatting and recurrence expansion by hand — **no date library and no `Intl`**; month and weekday names are hardcoded arrays. Keep new date formatting there. (Two call sites bypass it with `toLocaleDateString('es-MX')`: `DayPanel` in `ParishCalendar.tsx` and the lightbox caption in `GaleriaPage.tsx`.)

The one exception is the calendar grid itself: `ParishCalendar` renders through **FullCalendar v7** (`@fullcalendar/react`), which formats the dates *inside* the grid with its own `es` locale and `temporal-polyfill`. Everything outside the grid — the month title, the day panel, news, galleries — still goes through `lib/format`. Don't add a second date library.

- Event timestamps in `events.json` are naive local strings (`2026-10-04T08:00:00`) parsed with `new Date` — local time, no timezone handling. FullCalendar runs with its default `timeZone: 'local'`, so the two agree.
- `expandEvents(events, rangeStart, rangeEnd)` expands `daily` / `weekly` / `monthly` recurrences into `Occurrence[]` within a window; `count` defaults to 200 when absent. FullCalendar never sees `recurrence` — it is handed already-expanded occurrences, so the JSON format stays ours.
- Weekday convention is mixed on purpose: `recurrence.weekdays` uses JS `getDay()` (0 = Sunday), while `startOfWeek` and `buildMonthGrid` are Monday-first (6×7 grid). The FullCalendar `es` locale is Monday-first too (`dow: 1`).

### State

Zustand for UI state only, never for server data: [src/stores/uiStore.ts](src/stores/uiStore.ts) (mobile menu, calendar view, gallery lightbox; persisted under `sjb-ui` with `partialize` keeping only `calendarView`) and [src/stores/newsFiltersStore.ts](src/stores/newsFiltersStore.ts) (category + search, deliberately not in the URL).

## Conventions

- Imports use the `@/` alias for `src/`. It is declared **twice** — [vite.config.ts](vite.config.ts) and `paths` in [tsconfig.app.json](tsconfig.app.json) — so changing it means editing both.
- TS is strict with `noUnusedLocals`, `noUnusedParameters`, `erasableSyntaxOnly`, `noFallthroughCasesInSwitch` and `verbatimModuleSyntax` (so type-only imports must be `import type`). `npm run build` typechecks before bundling.
- Components are named function exports (`export function Hero()`), one per file, no default exports.
- All user-facing text is Spanish (`<html lang="es">`). Code comments are Spanish too, generally written without accents — `check:data` only flags CJK/fullwidth characters, but matching the existing style keeps diffs clean.
- Fonts (Playfair Display, Noto Sans) are loaded from Google Fonts in [index.html](index.html), not bundled.

## Deploying

`npm run build` emits a static `dist/` (git-ignored). Any host works, but the SPA fallback must rewrite all routes to `index.html`. `public/robots.txt` and `public/sitemap.xml` are maintained by hand.
