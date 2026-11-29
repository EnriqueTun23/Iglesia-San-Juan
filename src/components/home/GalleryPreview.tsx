import { Link } from 'react-router'

import { Container } from '@/components/ui/Layout'
import { Icon } from '@/components/ui/Icon'
import { Reveal } from '@/components/ui/Reveal'
import { useGaleria } from '@/features/life/useLife'

/** Vista previa de la galería parroquial en la portada. */
export function GalleryPreview() {
  const { data } = useGaleria()
  const items = (data ?? []).slice(0, 6)

  if (!items.length) return null

  return (
    <section className="section-cream relative isolate overflow-hidden py-16 md:py-24">
      <Container>
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="eyebrow">Galería parroquial</span>
            <h2 className="mt-3 max-w-2xl font-display text-3xl leading-tight font-bold text-ink md:text-4xl">
              Momentos de nuestra comunidad
            </h2>
          </div>
          <Link
            to="/vida-parroquial/galeria-parroquial"
            className="inline-flex items-center gap-2 text-sm font-semibold text-brand-800 hover:text-brand-600"
          >
            Ver galería completa
            <Icon name="arrowRight" className="size-4" />
          </Link>
        </div>

        <div className="mt-12 grid grid-cols-2 gap-5 sm:grid-cols-3">
          {items.map((item, index) => (
            <Reveal key={item.id} delay={index * 60}>
              <Link
                to="/vida-parroquial/galeria-parroquial"
                className="group block h-full overflow-hidden rounded-2xl border border-line bg-surface shadow-soft transition-shadow duration-300 hover:shadow-lift"
              >
                <div className="image-zoom overflow-hidden">
                  <img
                    src={item.src}
                    alt={item.alt}
                    className="aspect-square w-full object-cover"
                    loading="lazy"
                  />
                </div>
                <div className="p-4">
                  <p className="truncate font-display text-sm font-semibold text-ink">
                    {item.caption}
                  </p>
                  {item.category ? (
                    <p className="mt-0.5 text-xs text-ink-muted">{item.category}</p>
                  ) : null}
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  )
}
