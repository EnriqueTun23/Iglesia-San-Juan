import { PageHeader } from '@/components/layout/PageHeader'
import { Container } from '@/components/ui/Layout'
import { Icon } from '@/components/ui/Icon'
import { Reveal } from '@/components/ui/Reveal'
import { ErrorState, LoadingBlock } from '@/components/ui/States'
import { useFormacion } from '@/features/life/useLife'
import { usePageMeta } from '@/lib/seo'

const TYPE_ICON: Record<string, string> = {
  pdf: 'file',
  video: 'play',
  link: 'link',
  audio: 'music',
}

export function FormacionPage() {
  usePageMeta(
    'Formación en la fe',
    'Materiales, catequesis y recursos para seguir creciendo en la fe.',
  )
  const { data, isPending, isError, refetch } = useFormacion()

  return (
    <>
      <PageHeader
        eyebrow="Vida parroquial"
        title="Formación en la fe"
        description="Materiales, catequesis y recursos para seguir creciendo. Todo lo que necesitas para estudiar la Palabra y vivir la fe en casa."
        breadcrumbs={[
          { label: 'Inicio', to: '/' },
          { label: 'Vida parroquial', to: '/vida-parroquial' },
          { label: 'Formación en la fe' },
        ]}
      />

      <Container className="py-16 md:py-20">
        {isPending ? <LoadingBlock label="Cargando los recursos…" /> : null}

        {isError ? (
          <ErrorState
            message="No pudimos leer /public/data/formacion.json."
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
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {data.map((resource, index) => (
              <Reveal key={resource.id} delay={index * 60}>
                <a
                  href={resource.url}
                  target={resource.url.startsWith('http') ? '_blank' : undefined}
                  rel="noreferrer noopener"
                  className="group flex h-full flex-col gap-4 rounded-2xl border border-line bg-surface p-7 transition-all duration-300 hover:-translate-y-1 hover:border-brand-300 hover:shadow-lift"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex size-12 items-center justify-center rounded-xl bg-brand-100 text-brand-700 transition-colors group-hover:bg-brand-900 group-hover:text-brand-50">
                      <Icon name={TYPE_ICON[resource.type] ?? 'file'} className="size-5" />
                    </span>
                    {resource.category ? (
                      <span className="rounded-full bg-cream-deep px-3 py-1 text-xs font-semibold text-ink-muted">
                        {resource.category}
                      </span>
                    ) : null}
                  </div>

                  <h2 className="font-display text-lg font-semibold text-ink">{resource.title}</h2>
                  <p className="flex-1 text-sm leading-relaxed text-ink-muted">
                    {resource.description}
                  </p>

                  <div className="flex items-center justify-between border-t border-line pt-4">
                    <span className="text-xs font-medium text-ink-faint">{resource.meta}</span>
                    <Icon
                      name="externalLink"
                      className="size-4 text-brand-500 transition-transform duration-300 group-hover:translate-x-0.5"
                    />
                  </div>
                </a>
              </Reveal>
            ))}
          </div>
        ) : null}
      </Container>
    </>
  )
}
