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
- **Header appearance is scroll-driven**: a passive scroll listener flips `scrolled` past 12px, switching the header from transparent-over-dark (`bg-brand-950`, inverted logo, light nav) to solid cream with blur. Every nav/CTA class pair is a ternary on `scrolled` — keep both branches in sync when restyling.
- **`isNavItemActive`** splits each nav `to` on `#` so anchor items only light up when both pathname and hash match, `/` only matches exactly, and section items also match their children via `startsWith`. The result drives `aria-current="page"` plus the underline. Changing nav matching means editing this one function.
- **`site.logo.wordmark` is split on `\n`** into a small tracked line and a display line, in both header and footer. Keep the newline in `site.json`.
- **The mobile menu locks `document.body.style.overflow`** in an effect keyed on the store's `mobileMenuOpen`. `GaleriaPage`'s lightbox does the same thing — if both can ever be open at once, that cleanup needs coordinating.
- **`PageHeader`** is the dark hero for interior pages: `eyebrow`, `title` (the page's only `<h1>`), `description`, `breadcrumbs: {label, to?}[]` (a crumb without `to` is the current page), `image` (optional, rendered at `opacity-30` with `alt=""` under a gradient). Staggered copy animation comes from `.page-header-content` in CSS, not from JS.

## `home/` — two families of section

`HomePage` composes these in a fixed order. Before changing it, note which family a section belongs to:

**Prop-driven** — the page passes data down, from `home.json` or `site.json`: `Hero`, `QuickAccess`, `MassTimes`, `CommunitySection`, `OfficeHoursSection`, `FeatureGrid`, `ReflectionSection` + `CtaSection` (both exported from `ReflectionSection.tsx`), `ContactSection`.

**Self-fetching previews** — they call a `features/` hook for a *different* domain and **`return null` when data is missing**: `CalendarPreview` (`useCalendarIndex`), `NewsPreview` (`useNewsIndex`), `GalleryPreview` (`useGaleria`), `SupportCta` (`useSupport`).

That silent `return null` is intentional: the homepage shows no spinner or error box for secondary content — a missing `galeria.json` costs a section, not the page. Follow it for new previews rather than adding `LoadingBlock`/`ErrorState` there.

Previews also own their own trimming and sorting: `NewsPreview` sorts by date desc and takes 3, `GalleryPreview` takes the first 6. `MassTimes` and `FeatureGrid` return early or render nothing when handed an empty array, so `HomePage` can pass `site?.masses ?? []` safely.

### `Hero` specifics

The most intricate component in the tree, built on `motion/react`:

- Autoplay is `INTERVAL = 35000`ms, via a `setTimeout` re-armed on every `index` change. It pauses on `mouseenter` and on `focus` within the section (the `onBlur` check uses `relatedTarget` so moving between controls doesn't resume early).
- Drag-to-swipe: `drag="x"` with elastic constraints; `onDragEnd` advances past 56px of offset or 450 of velocity.
- Parallax: `useScroll` on the section + `useTransform` to 70px of `y`, on a wrapper inset by `-inset-y-20` so the image never reveals an edge.
- Slides cross-fade through `AnimatePresence` keyed on `slide.id`; copy animates with a `staggerChildren` variant tree keyed on the same id.
- `reduceMotion` disables autoplay, drag, parallax and the scale animation — four separate guards.
- The progress bar is CSS (`.hero-progress-bar`) restarted by `key={`${index}-${paused}`}` and paused through `animationPlayState`.
- Only the first slide's image is `loading="eager"`.

## `news/`

- **`NewsCard`** — `variant?: 'default' | 'compact' | 'featured'`. Only `compact` has its own branch (a 64px thumbnail row); **`featured` currently falls through to `default`**, so it is a declared-but-unimplemented variant. Implement the branch or drop it from the union rather than assuming it renders differently. Category labels go through `newsCategoryLabel()`, never raw ids.
- **`NewsBody`** — one `switch` case per block type from the `NewsBlock` union, with `default: null`, so an unknown `type` in JSON is dropped silently rather than crashing. Keys are array indices, which is fine because the blocks are static JSON. `list` branches on `style === 'number'` for numbered vs bulleted. Adding a block type = union + case + JSON.
- **`NewsList`** — reads `category`/`query` from `useNewsFiltersStore` and filters client-side: category match, then a lowercased substring over title, excerpt and tags, then sort by date desc, memoized on `[items, category, query]`. The search input is revealed by a local `searchOpen` toggle; the magnifier is an inline `<svg>` rather than an `Icon` (there's no `search` key in the map — add one if you touch this). Empty results render `EmptyState`, and a "Limpiar filtros" button appears only when a filter is active.

## `calendar/`

`ParishCalendar.tsx` holds the public component plus three file-local subcomponents (`MonthView`, `AgendaView`, `DayPanel`) — keep them in this file; they aren't used elsewhere.

- **State split:** the month/agenda toggle lives in `uiStore` (persisted across visits), while `month`, `selectedDay` and `activeCategories` are local `useState`. Category filters start with everything enabled and are component-local on purpose — they don't survive navigation.
- **Occurrences are computed per visible window**, not globally: the range is `startOfWeek(first of month)` + 41 days, fed to `expandEvents`, then bucketed by `groupByDay`. Every derived value is memoized; `month` changing recomputes the chain. `monthOccurrences` (agenda view) additionally drops the leading/trailing days from adjacent months.
- **Category colors are raw hex from `events.json`**, applied through inline `style` with a hardcoded `'#2c7c40'` fallback. This is the one place color does **not** follow the liturgical theme — intentional, since each category needs a stable, distinguishable color. Don't convert these to `brand-*` classes.
- **`compact`** (used by `CalendarPreview`) forces month view, hides the view switcher and the day detail panel, and renders dots instead of event chips.
- **Week headers are Monday-first** (`WEEK_HEADERS`), matching `startOfWeek`/`buildMonthGrid`, while `recurrence.weekdays` in JSON is Sunday-first. The grid is always 42 cells; cells outside the month are dimmed, and `[&:nth-child(7n)]:border-r-0` trims the right border.
- Day cells are `<button>`s with a composed `aria-label` ("15 de martes, 3 actividades"). Keep them focusable buttons, not divs.
- `DayPanel` formats its month name with `toLocaleDateString('es-MX')` — the only `Intl` use in this folder. Everything else goes through `lib/format`; prefer that.
