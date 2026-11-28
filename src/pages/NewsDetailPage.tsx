import { Link, useParams } from 'react-router'

import { PageHeader } from '@/components/layout/PageHeader'
import { NewsBody } from '@/components/news/NewsBody'
import { NewsCard } from '@/components/news/NewsCard'
import { Badge } from '@/components/ui/Badge'
import { Container } from '@/components/ui/Layout'
import { Icon } from '@/components/ui/Icon'
import { ErrorState, LoadingBlock } from '@/components/ui/States'
import { useNewsDetail, useNewsIndex } from '@/features/news/useNews'
import { formatLongDate, newsCategoryLabel } from '@/lib/format'
import { usePageMeta } from '@/lib/seo'

export function NewsDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const { data: item, isPending, isError } = useNewsDetail(slug)
  const { data: index } = useNewsIndex()

  usePageMeta(item?.title ?? 'Noticias', item?.excerpt)

  if (isPending) {
    return (
      <Container className="py-24">
        <LoadingBlock label="Cargando la noticia…" />
      </Container>
    )
  }

  if (isError || !item) {
    return (
      <Container className="py-24">
        <ErrorState
          title="No encontramos esta noticia"
          message="Es posible que el enlace haya cambiado o que la publicación ya no esté disponible."
          action={
            <Link
              to="/noticias"
              className="rounded-full bg-brand-900 px-5 py-2.5 text-sm font-semibold text-brand-50"
            >
              Volver a las noticias
            </Link>
          }
        />
      </Container>
    )
  }

  const related = (index?.items ?? [])
    .filter((entry) => entry.slug !== item.slug)
    .sort((a, b) => +new Date(b.date) - +new Date(a.date))
    .slice(0, 3)

  return (
    <>
      <PageHeader
        eyebrow={newsCategoryLabel(item.category)}
        title={item.title}
        breadcrumbs={[
          { label: 'Inicio', to: '/' },
          { label: 'Noticias', to: '/noticias' },
          { label: item.title },
        ]}
      />

      <article className="py-14 md:py-20">
        <Container className="max-w-3xl">
          <div className="flex flex-wrap items-center gap-4 border-b border-line pb-6">
            <Badge tone="brand">{newsCategoryLabel(item.category)}</Badge>
            <time className="text-sm text-ink-muted" dateTime={item.date}>
              {formatLongDate(item.date)}
            </time>
            {item.author ? (
              <span className="flex items-center gap-1.5 text-sm text-ink-muted">
                <Icon name="users" className="size-4 text-brand-400" />
                {item.author}
              </span>
            ) : null}
          </div>

          {item.image ? (
            <img
              src={item.image}
              alt={item.imageAlt ?? item.title}
              className="mt-10 w-full rounded-2xl shadow-soft"
              loading="lazy"
            />
          ) : null}

          <p className="mt-10 border-l-4 border-brand-300 pl-6 font-display text-xl leading-relaxed text-ink-soft italic">
            {item.excerpt}
          </p>

          <div className="mt-10">
            <NewsBody blocks={item.body} />
          </div>

          {item.tags?.length ? (
            <div className="mt-12 flex flex-wrap items-center gap-2 border-t border-line pt-8">
              <span className="text-sm font-semibold text-ink-muted">Etiquetas:</span>
              {item.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-cream-deep px-3 py-1 text-xs font-medium text-ink-soft"
                >
                  {tag}
                </span>
              ))}
            </div>
          ) : null}

          <div className="mt-10">
            <Link
              to="/noticias"
              className="inline-flex items-center gap-2 text-sm font-semibold text-brand-800 hover:text-brand-600"
            >
              <Icon name="arrowLeft" className="size-4" />
              Volver a las noticias
            </Link>
          </div>
        </Container>
      </article>

      {related.length ? (
        <section className="border-t border-line bg-cream-deep py-16">
          <Container>
            <h2 className="font-display text-2xl font-bold text-ink md:text-3xl">
              También te puede interesar
            </h2>
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {related.map((entry) => (
                <NewsCard key={entry.id} item={entry} />
              ))}
            </div>
          </Container>
        </section>
      ) : null}
    </>
  )
}
