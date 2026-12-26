# CLAUDE.md — `src/components/`

Guidance for working inside the component tree. See the root [CLAUDE.md](../../CLAUDE.md) for the project-wide architecture and [../pages/CLAUDE.md](../pages/CLAUDE.md) for the route layer.

The four folders are **not** interchangeable — they differ in whether they may touch data:

| Folder | May fetch? | Role |
| --- | --- | --- |
| `ui/` | Never | Presentational primitives. No imports from `features/`, `stores/` or `react-router`. |
| `layout/` | Yes (`useSite`) | App shell rendered on every route. |
| `home/` | Some do | Homepage sections, two families (see below). |
| `news/`, `calendar/` | Never | Domain widgets; always receive data as props. |

Keep that boundary. A `ui/` primitive that reaches for a hook stops being reusable, and a `news/`/`calendar/` component that fetches breaks the "pages own the query" rule the route layer depends on.

## `ui/` — the primitives

Reach for these before writing markup. Everything here is a named export, styled with `cn()` (clsx + tailwind-merge), and takes an optional `className` that merges last so call sites can override.

| Primitive | API |
| --- | --- |
| `Container` | `as`, `className` — wraps `container-page` (max 78rem + responsive padding). |
| `Section` | `tone: 'cream' \| 'white' \| 'soft' \| 'deep'` (default `cream`), `id`, `as`. Adds `py-16 md:py-24` and `relative isolate overflow-hidden`. `deep` also sets `text-brand-50`. |
| `SectionHeading` | `eyebrow`, `title`, `description`, `align`, `invert`. Renders an `<h2>` — use it inside a `Section`, not for page titles (that's `PageHeader`). |
| `Badge` | `tone: 'brand' \| 'gold' \| 'muted' \| 'outline' \| 'light'`. |
| `Button` | `variant: 'primary' \| 'secondary' \| 'ghost' \| 'outline' \| 'light'`, `size: 'sm' \| 'md' \| 'lg'`. Defaults `type="button"`. |
| `buttonStyles()` | The same classes as a function, for `<Link>` and `<a>` — a link must never be a `<button>`. |
| `Icon` | `name` (JSON string), `className`, `strokeWidth` (default 1.75). Always `aria-hidden`. |
| `Reveal` | `delay` in **milliseconds**, converted to seconds internally. Scroll-in animation, fires once. |
| `States.tsx` | `Spinner`, `LoadingBlock({label})`, `ErrorState({title, message, action})`, `EmptyState({title, message})`, `Skeleton({className})`. |

### Conventions that matter here

- **Variants are lookup maps, not conditionals.** `Badge`, `Button`/`buttonStyles` and `Section` each declare a `Record<Variant, string>` const at the top of the file. Add a new look by adding a key to that map and widening the union — never by passing a pile of utility classes at the call site.
- **`Icon` never throws.** An unknown name silently falls back to `Sparkles`, so a typo in JSON shows a sparkle rather than a crash. Register new icons in the `ICONS` map; several keys are intentional aliases (`church` → `Cross`, `facebook` → `ThumbsUp`, `instagram` → `Camera`, `whatsapp`/`message` → `MessageCircle`, `youtube`/`play` → `Play`, `pray`/`bookHeart` → `BookHeart`).
- **Accessibility is baked into `States`**: `LoadingBlock` is `role="status" aria-live="polite"`, `ErrorState` is `role="alert"`. Don't reimplement these inline.
- **`Reveal` respects `useReducedMotion`** by passing `initial={false}`. Any new animation must do the same, or sit behind the global `prefers-reduced-motion` block in `styles/index.css`.

There is a live inconsistency to be aware of: several components hardcode their own pill classes (`rounded-full bg-brand-900 px-5 py-2.5 …`) instead of calling `buttonStyles()` — the Hero CTAs, `SupportCta`, and every "Reintentar" button in `pages/`. Prefer `buttonStyles()` in new code.

## `layout/` — the shell

Rendered once by `RootLayout` for every route: skip link → `ScrollManager` → `SiteHeader` → `<main id="contenido">` (the `Outlet`) → `SiteFooter`.

- **`RootLayout` is the single call site of `useLiturgicalTheme()`.** That hook paints the `--color-brand-*` CSS variables from `theme.json`. Don't call it anywhere else.
- **`ScrollManager`** reacts to `pathname`/`hash`/`key` from `useLocation`: with a hash it waits one `requestAnimationFrame` then smooth-scrolls to the target, otherwise it jumps to the top instantly. React Router does not do this for an SPA, so anchor navigation (`/#contacto`, `/#horarios`) depends on it. Targets need `scroll-mt-*` to clear the sticky header.
- **`SiteHeader` and `SiteFooter` call `useSite()` directly.** This is the deliberate exception to prop-drilling — the chrome is outside any page, so there is nothing to drill from. `SiteFooter` returns `null` until data arrives; the header renders with fallbacks (`site?.nav ?? []`, `'Tekax, Yucatán'`) so the shell never collapses.
- **The header is `fixed`, not `sticky`** — it floats over the page, so it takes no space in the flow. Anything that renders first on a route must reserve the 4.5rem (`h-18`) itself: `Hero` with `pt-24 md:pt-28`, `PageHeader` with `pt-28 md:pt-36`, `NotFoundPage`/`RouteErrorPage` with `pt-32`. A new full-bleed first section needs the same.
- **Header appearance is scroll-driven**: a passive scroll listener flips `scrolled` past 12px. `solid = scrolled || open` is what every nav/CTA/logo ternary reads — a translucent dark bar (`bg-brand-950/75` + blur, logo forced white with `brightness-0 invert`) at the top, solid cream with blur once scrolled or while the mobile menu is open. Keep both branches in sync when restyling.
- **Gold is the accent, not green**: the active nav link, its underline, the "Apoya nuestra misión" pill and the hero/`PageHeader` eyebrows all use `gold-400` (or `gold` on cream). `--color-gold-300/400/500` live in `@theme` next to the older `--color-gold`; they are deliberately outside the liturgical scale, so they do **not** change with `theme.json`.
- **Desktop nav items can have submenus**: `NavLink.children` in `site.json` adds a caret and a hover/focus dropdown (icon + label + description per child). `openMenu` holds the open item's `to`; it opens on `mouseenter`/`focus`, closes on `mouseleave`, on blur outside the wrapper, on Escape and on any click inside. Hidden children get `tabIndex={-1}`. The mobile menu renders the same children as an indented list.
- **`isNavItemActive(item)` now takes the item, not a string** — it wraps `isLinkActive(to)` and also lights the parent when any child matches.
- **`isNavItemActive`** splits each nav `to` on `#` so anchor items only light up when both pathname and hash match, `/` only matches exactly, and section items also match their children via `startsWith`. The result drives `aria-current="page"` plus the underline. Changing nav matching means editing this one function.
- **`site.logo.wordmark` is split on `\n`** into a small tracked line and a display line, in both header and footer. Keep the newline in `site.json`.
- **The mobile menu locks `document.body.style.overflow`** in an effect keyed on the store's `mobileMenuOpen`. `GaleriaPage`'s lightbox does the same thing — if both can ever be open at once, that cleanup needs coordinating.
- **`PageHeader`** is the dark hero for interior pages: `eyebrow`, `title` (the page's only `<h1>`), `description`, `breadcrumbs: {label, to?}[]` (a crumb without `to` is the current page), `image` (optional, rendered at `opacity-30` with `alt=""` under a gradient). Staggered copy animation comes from `.page-header-content` in CSS, not from JS.

## `home/` — two families of section

`HomePage` composes these in a fixed order. Before changing it, note which family a section belongs to:

`QuickAccess` is one white panel that overlaps the hero (`-mt-12 md:-mt-16`), not a grid of cards: the dividers are a `gap-px` grid over a `bg-line` background, so every cell paints its own `bg-surface`. Icons are bare gold strokes (`text-gold`, `strokeWidth={1.4}`), with no chip and no trailing arrow.

**Prop-driven** — the page passes data down, from `home.json` or `site.json`: `Hero`, `QuickAccess`, `MassTimes`, `CommunitySection`, `OfficeHoursSection`, `FeatureGrid`, `ReflectionSection` + `CtaSection` (both exported from `ReflectionSection.tsx`), `ContactSection`.

**Self-fetching previews** — they call a `features/` hook for a *different* domain and **`return null` when data is missing**: `CalendarPreview` (`useCalendarIndex`), `NewsPreview` (`useNewsIndex`), `GalleryPreview` (`useGaleria`), `SupportCta` (`useSupport`).

That silent `return null` is intentional: the homepage shows no spinner or error box for secondary content — a missing `galeria.json` costs a section, not the page. Follow it for new previews rather than adding `LoadingBlock`/`ErrorState` there.

Previews also own their own trimming and sorting: `NewsPreview` sorts by date desc and takes 3, `GalleryPreview` takes the first 6. `MassTimes` and `FeatureGrid` return early or render nothing when handed an empty array, so `HomePage` can pass `site?.masses ?? []` safely.

### `Hero` specifics

Built on **embla-carousel-react** plus the official `embla-carousel-autoplay` plugin; `motion/react` is used only for the `useReducedMotion` hook.

- The whole section *is* the carousel: the embla viewport is `absolute inset-0`, each slide is `flex-[0_0_100%] h-full` and carries its own image, gradients, grain and copy.
- Copy layout follows the parish design: `eyebrow` in `gold-400` tracked uppercase (no pill), an `<h1>` whose optional `titleAccent` renders as a second line in gold italic, the quote in plain sans, a gold primary CTA and a white-outline secondary one.
- Photos are real Wikimedia Commons pictures of the Tekax parish (`public/img/hero-{1,2,3}.jpg`, 1600px). Their CC licences require credit, so each slide carries a `credit` string rendered in the bottom control row — don't drop it when editing `home.json`.
- Arrows appear at the section edges only from `xl` up, where the container leaves free margin; below that the same two buttons (`.hero-mini-arrow`) sit beside the dots so they never cover the copy.
- Height is fixed and screen-relative — `h-[clamp(28rem,78svh,44rem)]` (`lg:clamp(32rem,80svh,50rem)`). It must stay bounded: the controls sit `absolute bottom-20`, so a section that grows with its content pushes them off screen. Copy is bottom-aligned (`justify-end`) with `pb-28 sm:pb-32` reserving the control strip, and the quote is `line-clamp-3`.
- Autoplay is `AUTOPLAY_DELAY = 7000`ms with `stopOnMouseEnter` + `stopOnFocusIn` and `stopOnInteraction: false`, so it resumes after a drag or an arrow click.
- Parallax is embla's own: the `scroll` event tweens each `.hero-parallax` layer by `diffToTarget * -tweenFactor * 100`%, with the `slideLooper.loopPoints` correction loop mode needs. The layer is `-inset-x-[14%]` so the translation never reveals an edge.
- Progress is driven from JS — a `requestAnimationFrame` loop reads `autoplay.timeUntilNext()` and sets `scaleX` on `.hero-dot-fill`, the gold bar **inside the active dot**, which freezes by itself when the plugin pauses. There is no `@keyframes` for it any more.
- Slide copy animates through CSS only: `.hero-slide[data-active='true'] .hero-slide-copy > *` transitions opacity/translate with a per-child `--reveal-delay`. `data-active` also drives the ken-burns scale on `.hero-slide-image`. The `mounted` flag delays the first `data-active` by one frame so the first slide animates in on load.
- `reduceMotion` stops the autoplay plugin, clears the parallax transforms and skips the progress loop; drag and the controls keep working.
- Non-selected slides get `aria-hidden` and `tabIndex={-1}` CTAs, so the duplicated `<h1>`s are outside the accessibility tree.
- Only the first slide's image is `loading="eager"` / `fetchPriority="high"`.

## `news/`

- **`NewsCard`** — `variant?: 'default' | 'compact' | 'featured'`. Only `compact` has its own branch (a 64px thumbnail row); **`featured` currently falls through to `default`**, so it is a declared-but-unimplemented variant. Implement the branch or drop it from the union rather than assuming it renders differently. Category labels go through `newsCategoryLabel()`, never raw ids.
- **`NewsBody`** — one `switch` case per block type from the `NewsBlock` union, with `default: null`, so an unknown `type` in JSON is dropped silently rather than crashing. Keys are array indices, which is fine because the blocks are static JSON. `list` branches on `style === 'number'` for numbered vs bulleted. Adding a block type = union + case + JSON.
- **`NewsList`** — reads `category`/`query` from `useNewsFiltersStore` and filters client-side: category match, then a lowercased substring over title, excerpt and tags, then sort by date desc, memoized on `[items, category, query]`. The search input is revealed by a local `searchOpen` toggle; the magnifier is an inline `<svg>` rather than an `Icon` (there's no `search` key in the map — add one if you touch this). Empty results render `EmptyState`, and a "Limpiar filtros" button appears only when a filter is active.

## `calendar/`

`ParishCalendar.tsx` is the one calendar in the app — `CalendarPage` and the homepage `CalendarPreview` (via `compact`) both render it, so a change here shows up in both places. The grid itself is **FullCalendar v7** (`@fullcalendar/react`); the file keeps one local subcomponent, `DayPanel`.

### FullCalendar v7 specifics

- **Everything ships from the one package.** In v7 the plugins are subpaths: `@fullcalendar/react/daygrid`, `/list`, `/interaction`, `/themes/classic`, `/locales/es`. There is no `@fullcalendar/core`, `@fullcalendar/daygrid` etc. to install (those are v6), and `temporal-polyfill` is a required peer dependency that the library imports itself.
- **Two views:** `dayGridMonth` and `listMonth` (the agenda). The store's `'month' | 'agenda'` maps onto those two names.
- **The view name is fixed at mount.** `initialView` is read once into `useState`, and every later switch goes through `controller.changeView()`. Don't turn `initialView` into a live prop — FullCalendar does not reconcile it.
- **The toolbar is ours, not FullCalendar's** (`headerToolbar={false}`): the prev/next/Hoy pills and the month title are the same markup as before, driving `useCalendarController()` (`prev()`, `next()`, `today()`, `changeView()`). The title comes from `formatMonthYear(range.monthStart)`, so the Spanish month names stay in `lib/format`.
- **Styling is CSS variables plus class hooks, never internal selectors.** The theme's own class names are hashed (`.fc-classic-n5m`), so they can't be targeted. Colors come from the `--fc-classic-*` palette under *Calendario (FullCalendar)* in [styles/index.css](../styles/index.css) — our own block, mapped onto the site tokens, replacing the shipped `themes/classic/palette.css`. It sits on `:root` because the "+N más" popover renders in a portal. Everything else goes through the per-part options (`dayCellClass`, `dayHeaderClass`, `dayHeaderContent`, `noEventsContent`, `moreLinkText`). `skeleton.css` and `theme.css` are imported in that stylesheet inside `layer(base)` so Tailwind utilities passed through those hooks win the cascade.
- Weekday headers still come from the local `WEEK_HEADERS` array via `dayHeaderContent`, not from the locale, so they read `Lun … Dom` with the parish's capitalisation. The `es` locale is Monday-first (`dow: 1`), matching `startOfWeek`.

### What stayed the same

- **State split:** the month/agenda toggle lives in `uiStore` (persisted across visits), while `selectedDay` and `activeCategories` are local `useState`. Category filters start with everything enabled and are component-local on purpose — they don't survive navigation.
- **Occurrences are computed per visible window**, not globally — but the window now comes *from* FullCalendar: `datesSet` reports `start`/`end`/`view.currentStart`, which land in `range` state and feed `expandEvents` + `groupByDay`. The initial `range` is the current month, so the first paint has events before `datesSet` ever fires. The setter compares the three timestamps and returns the previous object when nothing moved, which is what keeps `datesSet` from looping.
- **Recurrence is still ours.** FullCalendar never sees `recurrence`; it receives expanded `Occurrence`s as `EventInput[]`, each carrying its `occurrence` in `extendedProps`. Adding a recurrence rule means editing `expandEvents`, not reaching for FullCalendar's own recurrence or an rrule plugin.
- **Category colors are raw hex from `events.json`**, now passed as the per-event `color` (plus `contrastColor: '#ffffff'`), with the same hardcoded `'#2c7c40'` fallback. This is the one place color does **not** follow the liturgical theme — intentional, since each category needs a stable, distinguishable color. Don't convert these to `brand-*` classes.
- **`compact`** (used by `CalendarPreview`) forces month view, hides the view switcher and the day panel, and makes the grid read-only: no `dateClick`, no `eventClick`, `eventDisplay: 'list-item'` and `dayMaxEvents: 2` for a lighter preview.
- `DayPanel` formats its month name with `toLocaleDateString('es-MX')` — the only `Intl` use in our own code here. Everything else goes through `lib/format`; prefer that.

### Accessibility note

Day cells are FullCalendar's divs now, not the old focusable `<button>`s, so picking a day with the keyboard no longer works for *empty* days. Events are rendered `role="button" tabIndex={0}`, and `eventClick` selects that event's day, so every day that has something on it is still reachable and still opens `DayPanel`. If you need empty days keyboard-selectable again, do it with FullCalendar's hooks (`dayCellClass` / `dayCellTopContent`) rather than wrapping cells in buttons.
