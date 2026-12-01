# CLAUDE.md — `src/pages/`

Guidance for the route layer. See the root [CLAUDE.md](../../CLAUDE.md) for project-wide architecture and [../components/CLAUDE.md](../components/CLAUDE.md) for the component tree.

One file per route, named export, registered by hand in [../app/router.tsx](../app/router.tsx). Pages are the only place that calls a `features/` hook for its *primary* content, and the only place that owns loading/error presentation.

## Route map

| Route | Page | Hook | Data file |
| --- | --- | --- | --- |
| `/` | `HomePage` | `useHomeContent` + `useSite` | `home.json`, `site.json` |
| `/noticias` | `NewsPage` | `useNewsIndex` | `news.json` |
| `/noticias/:slug` | `NewsDetailPage` | `useNewsDetail` + `useNewsIndex` | `news.json` |
| `/calendario` | `CalendarPage` | `useCalendarIndex` + `useSite` | `events.json`, `site.json` |
| `/vida-parroquial` | `VidaParroquialPage` | — (content hardcoded) | — |
| `…/sacramentos` | `SacramentosPage` | `useSacramentos` | `sacramentos.json` |
| `…/grupos-y-pastorales` | `GruposPage` | `useGrupos` | `grupos.json` |
| `…/formacion-en-la-fe` | `FormacionPage` | `useFormacion` | `formacion.json` |
| `…/galeria-parroquial` | `GaleriaPage` | `useGaleria` | `galeria.json` |
| `…/apoya-nuestra-mision` | `ApoyaPage` | `useSupport` | `apoyo.json` |
| `*` | `NotFoundPage` | — | — |

## The standard page skeleton

Seven of the eleven pages are this shape. Copy it rather than inventing a variant:

```tsx
export function GruposPage() {
  usePageMeta('Grupos y pastorales', 'Comunidades de la parroquia donde orar, formarse y servir.')
  const { data, isPending, isError, refetch } = useGrupos()

  return (
    <>
      <PageHeader
        eyebrow="Vida parroquial"
        title="Grupos y pastorales"
        description="…"
        breadcrumbs={[
          { label: 'Inicio', to: '/' },
          { label: 'Vida parroquial', to: '/vida-parroquial' },
          { label: 'Grupos y pastorales' },
        ]}
      />

      <Container className="py-16 md:py-20">
        {isPending ? <LoadingBlock label="Cargando los grupos…" /> : null}
        {isError ? <ErrorState message="No pudimos leer /public/data/grupos.json." action={/* Reintentar → refetch */} /> : null}
        {data ? /* render */ : null}
      </Container>
    </>
  )
}
```

Rules this encodes:

- **`usePageMeta` first, unconditionally.** It is a hook, so it must run before any early return — see `NewsDetailPage`, which calls it with `item?.title ?? 'Noticias'` precisely because `item` may not have arrived.
- **Three independent ternaries, not an if/else chain.** `isPending`, `isError` and `data` are each tested on their own and render `null` otherwise. A stale-but-present `data` keeps rendering during a refetch.
- **`PageHeader` renders outside the state checks**, so the page has its `<h1>`, breadcrumbs and title even while the body loads. It supplies the only `<h1>`; section titles are `<h2>` via `SectionHeading`.
- **Error copy names the JSON file** ("No pudimos leer /public/data/grupos.json."). Parish editors are the audience — keep the literal path.
- **Every `ErrorState` gets an `action`**: a "Reintentar" button wired to `() => void refetch()`.
- **Breadcrumbs follow the hierarchy**, `Inicio` → `Vida parroquial` → leaf, with the last crumb carrying no `to`.
- Page padding is `py-16 md:py-20` inside a `Container` (`py-14 md:py-20` on `CalendarPage` and `NewsDetailPage`).

## Pages that deviate, and why

**`HomePage`** — the exception to the ternaries: it early-returns a full-page `LoadingBlock`, and on error a plain centered paragraph (no `ErrorState`), because a half-rendered homepage is worse than a held one. It then composes the `home/` sections in a fixed order and tolerates a missing `site.json` by passing `site?.masses ?? []` / `site?.officeHours ?? []` and gating `ContactSection` on `site`. The `parishLife` grid is inlined here rather than extracted to a component. Self-fetching previews (`CalendarPreview`, `NewsPreview`, `GalleryPreview`, `SupportCta`) take no props — they handle their own absence by returning `null`.

**`NewsDetailPage`** — runs two queries: `useNewsDetail(slug)` for the article and `useNewsIndex()` for the "También te puede interesar" rail (filter out the current slug, sort by date desc, take 3). Since `useNewsDetail` throws when the slug is unknown, `isError` doubles as the article-level 404 and offers "Volver a las noticias" instead of a retry.

**`VidaParroquialPage`** — the only page whose content is a hardcoded `AREAS` const instead of JSON, and so the only one with no hook, no loading state and no `check:data` coverage. Adding a parish-life area means editing this array. If the list starts changing often, the right move is to promote it into `home.json`-style data rather than growing the const.

**`NotFoundPage.tsx`** exports two components: `NotFoundPage` (the `*` route) and `RouteErrorPage` (the router's `errorElement`). Note that `RouteErrorPage` declares `{ error, reset }` props, but React Router never passes props to an `errorElement` — so in practice the message is always the generic fallback and the "Intentar de nuevo" button never renders. Reading the real error requires `useRouteError()`.

## Local UI state

Pages hold small interaction state directly; only state that must outlive navigation goes to `stores/`:

- `SacramentosPage` — `activeId` highlights a card and scrolls to `#sacramento-<id>`; cards carry `scroll-mt-24` to clear the sticky header. Clicking the active chip deselects.
- `ApoyaPage` — `openFaq` drives a single-open accordion over `data.faq`, alongside the methods and `transparency` sections.
- `NewsPage` — holds nothing; filters live in `newsFiltersStore` and are read inside `NewsList`.
- `GaleriaPage` — the lightbox id lives in `uiStore` (`galleryOpenId`), not local state. The page adds an Escape listener and locks `document.body.style.overflow`, both cleaned up in the same effect. The overlay closes on backdrop click, with `stopPropagation` on the `<figure>`. Note `SiteHeader`'s mobile menu manipulates the same `body.overflow`.
- `FormacionPage` — a local `TYPE_ICON` map (`pdf`/`video`/`link`/`audio` → icon names) and `target="_blank"` only when `resource.url.startsWith('http')`.

## Adding a page

1. Create `src/pages/XPage.tsx` following the skeleton; add a `features/` hook if it needs new data.
2. Register the route in [../app/router.tsx](../app/router.tsx) as a child of `RootLayout`, **above** the `*` catch-all.
3. Add the link to `nav` and/or `footerNav` in `public/data/site.json` — navigation is data, not code. For an anchor link (`/#contacto`), make sure the target section has an `id` and `scroll-mt-*`.
4. Add the URL to `public/sitemap.xml`.
5. If the page is reachable from the parish-life index, add it to the `AREAS` const in `VidaParroquialPage`.

Formatting goes through [../lib/format.ts](../lib/format.ts) (`formatLongDate`, `formatRange`, `newsCategoryLabel`, …). `GaleriaPage`'s caption date is the one page-level exception, using `toLocaleDateString('es-MX')` directly — prefer `lib/format` in new code.
