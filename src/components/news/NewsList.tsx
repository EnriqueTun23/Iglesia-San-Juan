import { useMemo, useState } from 'react'

import { NewsCard } from '@/components/news/NewsCard'
import { EmptyState } from '@/components/ui/States'
import { Icon } from '@/components/ui/Icon'
import { cn } from '@/lib/cn'
import { useNewsFiltersStore } from '@/stores/newsFiltersStore'
import type { NewsCategory, NewsItem } from '@/types'

/**
 * Listado de noticias con filtro por categoria y busqueda por texto.
 * Los filtros viven en Zustand (estado efimero de exploracion).
 */
export function NewsList({
  items,
  categories,
}: {
  items: NewsItem[]
  categories: NewsCategory[]
}) {
  const category = useNewsFiltersStore((state) => state.category)
  const query = useNewsFiltersStore((state) => state.query)
  const setCategory = useNewsFiltersStore((state) => state.setCategory)
  const setQuery = useNewsFiltersStore((state) => state.setQuery)
  const reset = useNewsFiltersStore((state) => state.reset)
  const [searchOpen, setSearchOpen] = useState(false)

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase()
    return items
      .filter((item) => (category === 'all' ? true : item.category === category))
      .filter((item) =>
        term
          ? item.title.toLowerCase().includes(term) ||
            item.excerpt.toLowerCase().includes(term) ||
            item.tags?.some((tag) => tag.toLowerCase().includes(term))
          : true,
      )
      .sort((a, b) => +new Date(b.date) - +new Date(a.date))
  }, [items, category, query])

  const chips: { id: string; label: string }[] = [
    { id: 'all', label: 'Todas' },
    ...categories.map((entry) => ({ id: entry.id, label: entry.label })),
  ]

  return (
    <div className="space-y-10">
      {/* Controles */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {chips.map((chip) => (
            <button
              key={chip.id}
              type="button"
              onClick={() => setCategory(chip.id)}
              aria-pressed={category === chip.id}
              className={cn(
                'rounded-full border px-4 py-2 text-sm font-medium transition-all duration-200',
                category === chip.id
                  ? 'border-brand-900 bg-brand-900 text-brand-50'
                  : 'border-line-strong bg-surface text-ink-soft hover:border-brand-400 hover:text-brand-800',
              )}
            >
              {chip.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          {searchOpen ? (
            <div className="relative">
              <Icon
                name="arrowRight"
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 rotate-[-45deg] text-ink-faint"
              />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Buscar noticia…"
                aria-label="Buscar noticias"
                className="h-11 w-full rounded-full border border-line-strong bg-surface pr-4 pl-9 text-sm outline-none placeholder:text-ink-faint focus:border-brand-500 sm:w-64"
              />
            </div>
          ) : null}
          <button
            type="button"
            onClick={() => setSearchOpen((value) => !value)}
            aria-label="Buscar noticias"
            aria-expanded={searchOpen}
            className="inline-flex size-11 items-center justify-center rounded-full border border-line-strong bg-surface text-ink-soft transition-colors hover:border-brand-400 hover:text-brand-800"
          >
            <svg
              viewBox="0 0 24 24"
              className="size-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
          </button>
        </div>
      </div>

      {/* Resultados */}
      {filtered.length === 0 ? (
        <EmptyState
          title="No encontramos noticias con esos filtros"
          message="Prueba con otra categoría o limpia la búsqueda."
        />
      ) : (
        <>
          <p className="text-sm text-ink-muted">
            {filtered.length} {filtered.length === 1 ? 'noticia' : 'noticias'}
            {category !== 'all' ? ' en esta categoría' : ''}
          </p>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((item) => (
              <NewsCard key={item.id} item={item} />
            ))}
          </div>
          {category !== 'all' || query ? (
            <button
              type="button"
              onClick={reset}
              className="inline-flex items-center gap-2 text-sm font-semibold text-brand-700 hover:text-brand-600"
            >
              <Icon name="x" className="size-4" />
              Limpiar filtros
            </button>
          ) : null}
        </>
      )}
    </div>
  )
}
