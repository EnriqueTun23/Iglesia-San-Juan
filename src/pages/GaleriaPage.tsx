import { useEffect } from 'react'

import { PageHeader } from '@/components/layout/PageHeader'
import { Container } from '@/components/ui/Layout'
import { Icon } from '@/components/ui/Icon'
import { ErrorState, LoadingBlock } from '@/components/ui/States'
import { useGaleria } from '@/features/life/useLife'
import { cn } from '@/lib/cn'
import { useUiStore } from '@/stores/uiStore'
import { usePageMeta } from '@/lib/seo'

export function GaleriaPage() {
  usePageMeta(
    'Galería parroquial',
    'Fotos y momentos de la vida de nuestra comunidad parroquial.',
  )
  const { data, isPending, isError, refetch } = useGaleria()
  const openId = useUiStore((state) => state.galleryOpenId)
  const openGallery = useUiStore((state) => state.openGallery)
  const closeGallery = useUiStore((state) => state.closeGallery)

  const active = data?.find((item) => item.id === openId) ?? null

  useEffect(() => {
    if (!active) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeGallery()
    }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [active, closeGallery])

  return (
    <>
      <PageHeader
        eyebrow="Vida parroquial"
        title="Galería parroquial"
        description="Fotos y momentos de nuestra comunidad: celebraciones, grupos, caridad y el templo que cuidamos entre todos."
        breadcrumbs={[
          { label: 'Inicio', to: '/' },
          { label: 'Vida parroquial', to: '/vida-parroquial' },
          { label: 'Galería parroquial' },
        ]}
      />

      <Container className="py-16 md:py-20">
        {isPending ? <LoadingBlock label="Cargando la galería…" /> : null}

        {isError ? (
          <ErrorState
            message="No pudimos leer /public/data/galeria.json."
            action={
              <button
                type="button"
                onClick={() => void refetch()}
                className="rounded-full bg-brand-900 px-5 py-2.5 text-sm font-semibold text-brand-50"
              >
                Reintentar
              </button>
            }
          />
        ) : null}

        {data ? (
          <div className="columns-1 gap-5 sm:columns-2 lg:columns-3">
            {data.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => openGallery(item.id)}
                className="group mb-5 block w-full break-inside-avoid overflow-hidden rounded-2xl border border-line bg-surface text-left transition-all duration-300 hover:-translate-y-1 hover:shadow-lift"
              >
                <img
                  src={item.src}
                  alt={item.alt}
                  className="w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  loading="lazy"
                />
                <span className="block px-5 py-4">
                  <span className="block font-display text-base font-semibold text-ink">
                    {item.caption}
                  </span>
                  {item.category ? (
                    <span className="mt-1 block text-xs text-ink-muted">{item.category}</span>
                  ) : null}
                </span>
              </button>
            ))}
          </div>
        ) : null}
      </Container>

      {/* Visor de imagen */}
      {active ? (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-brand-950/90 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={active.caption}
          onClick={closeGallery}
        >
          <button
            type="button"
            onClick={closeGallery}
            aria-label="Cerrar galería"
            className="absolute top-5 right-5 inline-flex size-11 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
          >
            <Icon name="x" className="size-5" />
          </button>

          <figure
            className="max-h-[85vh] w-full max-w-4xl overflow-hidden rounded-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <img src={active.src} alt={active.alt} className="w-full object-contain" />
            <figcaption className="mt-4 text-center text-sm text-brand-100/80">
              {active.caption}
              {active.date ? (
                <span className={cn('ml-2 text-brand-100/50')}>
                  · {new Date(active.date).toLocaleDateString('es-MX', {
                    month: 'long',
                    year: 'numeric',
                  })}
                </span>
              ) : null}
            </figcaption>
          </figure>
        </div>
      ) : null}
    </>
  )
}
