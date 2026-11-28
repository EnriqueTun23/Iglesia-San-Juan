import { PageHeader } from '@/components/layout/PageHeader'
import { Container } from '@/components/ui/Layout'
import { Icon } from '@/components/ui/Icon'
import { Reveal } from '@/components/ui/Reveal'
import { ErrorState, LoadingBlock } from '@/components/ui/States'
import { useGrupos } from '@/features/life/useLife'
import { usePageMeta } from '@/lib/seo'

export function GruposPage() {
  usePageMeta(
    'Grupos y pastorales',
    'Comunidades de la parroquia donde orar, formarse y servir.',
  )
  const { data, isPending, isError, refetch } = useGrupos()

  return (
    <>
      <PageHeader
        eyebrow="Vida parroquial"
        title="Grupos y pastorales"
        description="Comunidades donde orar, formarse y servir. Cada grupo tiene su ritmo y su coordinador; todos son un buen lugar para empezar."
        breadcrumbs={[
          { label: 'Inicio', to: '/' },
          { label: 'Vida parroquial', to: '/vida-parroquial' },
          { label: 'Grupos y pastorales' },
        ]}
      />

      <Container className="py-16 md:py-20">
        {isPending ? <LoadingBlock label="Cargando los grupos…" /> : null}

        {isError ? (
          <ErrorState
            message="No pudimos leer /public/data/grupos.json."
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
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {data.map((group, index) => (
              <Reveal key={group.id} delay={index * 60}>
                <article className="flex h-full flex-col gap-5 rounded-2xl border border-line bg-surface p-7 transition-all duration-300 hover:-translate-y-1 hover:border-brand-300 hover:shadow-lift">
                  <div className="flex items-start justify-between gap-4">
                    <span className="inline-flex size-12 items-center justify-center rounded-xl bg-brand-100 text-brand-700">
                      <Icon name={group.icon} className="size-5" />
                    </span>
                    <span className="rounded-full bg-cream-deep px-3 py-1 text-xs font-semibold text-ink-muted">
                      {group.category}
                    </span>
                  </div>

                  <div>
                    <h2 className="font-display text-xl font-semibold text-ink">
                      {group.name}
                    </h2>
                    <p className="mt-2.5 text-sm leading-relaxed text-ink-muted">
                      {group.description}
                    </p>
                  </div>

                  <dl className="mt-auto space-y-2.5 border-t border-line pt-5 text-sm">
                    <div className="flex gap-3">
                      <Icon name="users" className="mt-0.5 size-4 shrink-0 text-brand-400" />
                      <dt className="sr-only">Dirigido a</dt>
                      <dd className="text-ink-muted">{group.audience}</dd>
                    </div>
                    <div className="flex gap-3">
                      <Icon name="clock" className="mt-0.5 size-4 shrink-0 text-brand-400" />
                      <dt className="sr-only">Horario</dt>
                      <dd className="text-ink-muted">{group.schedule}</dd>
                    </div>
                    <div className="flex gap-3">
                      <Icon name="mapPin" className="mt-0.5 size-4 shrink-0 text-brand-400" />
                      <dt className="sr-only">Lugar</dt>
                      <dd className="text-ink-muted">{group.place}</dd>
                    </div>
                    {group.contact ? (
                      <div className="flex gap-3">
                        <Icon name="mail" className="mt-0.5 size-4 shrink-0 text-brand-400" />
                        <dt className="sr-only">Contacto</dt>
                        <dd className="text-ink-muted">{group.contact}</dd>
                      </div>
                    ) : null}
                  </dl>
                </article>
              </Reveal>
            ))}
          </div>
        ) : null}
      </Container>
    </>
  )
}
