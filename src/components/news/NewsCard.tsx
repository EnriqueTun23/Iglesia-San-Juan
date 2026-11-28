import { Link } from 'react-router'

import { Badge } from '@/components/ui/Badge'
import { Icon } from '@/components/ui/Icon'
import { cn } from '@/lib/cn'
import { formatLongDate, newsCategoryLabel } from '@/lib/format'
import type { NewsItem } from '@/types'

export interface NewsCardProps {
  item: NewsItem
  variant?: 'default' | 'compact' | 'featured'
  className?: string
}

/** Tarjeta de noticia reutilizada en la portada y en el listado. */
export function NewsCard({ item, variant = 'default', className }: NewsCardProps) {
  if (variant === 'compact') {
    return (
      <Link
        to={`/noticias/${item.slug}`}
        className={cn(
          'group flex items-start gap-4 rounded-xl border border-line bg-surface p-4 transition-colors hover:border-brand-300 hover:bg-brand-50/40',
          className,
        )}
      >
        {item.image ? (
          <img
            src={item.image}
            alt=""
            className="size-16 shrink-0 rounded-lg object-cover"
            loading="lazy"
          />
        ) : null}
        <span className="min-w-0">
          <span className="text-[0.65rem] font-bold tracking-[0.16em] text-brand-600 uppercase">
            {newsCategoryLabel(item.category)}
          </span>
          <span className="mt-1 block font-display text-base leading-snug font-semibold text-ink group-hover:text-brand-800">
            {item.title}
          </span>
          <span className="mt-1 block text-xs text-ink-muted">{formatLongDate(item.date)}</span>
        </span>
      </Link>
    )
  }

  return (
    <article
      className={cn(
        'group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface transition-all duration-300 hover:-translate-y-1 hover:border-brand-300 hover:shadow-lift',
        className,
      )}
    >
      <Link to={`/noticias/${item.slug}`} className="flex h-full flex-col">
        {item.image ? (
          <div className="overflow-hidden">
            <img
              src={item.image}
              alt={item.imageAlt ?? item.title}
              className="aspect-16/10 w-full object-cover transition-transform duration-500 group-hover:scale-105"
              loading="lazy"
            />
          </div>
        ) : null}

        <div className="flex flex-1 flex-col gap-3 p-6">
          <div className="flex items-center gap-3">
            <Badge tone="brand">{newsCategoryLabel(item.category)}</Badge>
            <time className="text-xs text-ink-muted" dateTime={item.date}>
              {formatLongDate(item.date)}
            </time>
          </div>

          <h3 className="font-display text-xl leading-snug font-semibold text-ink group-hover:text-brand-800">
            {item.title}
          </h3>

          <p className="flex-1 text-sm leading-relaxed text-ink-muted">{item.excerpt}</p>

          <span className="mt-2 inline-flex items-center gap-2 text-sm font-semibold text-brand-700">
            Leer la noticia
            <Icon
              name="arrowRight"
              className="size-4 transition-transform duration-300 group-hover:translate-x-1"
            />
          </span>
        </div>
      </Link>
    </article>
  )
}
