import { Link } from 'react-router'

import { NewsCard } from '@/components/news/NewsCard'
import { Container } from '@/components/ui/Layout'
import { Icon } from '@/components/ui/Icon'
import { useNewsIndex } from '@/features/news/useNews'

/** Vista previa de noticias para la portada. */
export function NewsPreview() {
  const { data: news } = useNewsIndex()

  const items = (news?.items ?? [])
    .slice()
    .sort((a, b) => +new Date(b.date) - +new Date(a.date))
    .slice(0, 3)

  if (!items.length) return null

  return (
    <section className="section-white relative isolate overflow-hidden py-16 md:py-24">
      <Container>
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="eyebrow">Noticias y avisos</span>
            <h2 className="mt-3 max-w-2xl font-display text-3xl leading-tight font-bold text-ink md:text-4xl">
              Lo último de nuestra comunidad
            </h2>
          </div>
          <Link
            to="/noticias"
            className="inline-flex items-center gap-2 text-sm font-semibold text-brand-800 hover:text-brand-600"
          >
            Ver todas las noticias
            <Icon name="arrowRight" className="size-4" />
          </Link>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {items.map((item) => (
            <NewsCard key={item.id} item={item} />
          ))}
        </div>
      </Container>
    </section>
  )
}
