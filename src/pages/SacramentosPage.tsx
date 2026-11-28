import { useState } from 'react'

import { PageHeader } from '@/components/layout/PageHeader'
import { Container, Section } from '@/components/ui/Layout'
import { Icon } from '@/components/ui/Icon'
import { Reveal } from '@/components/ui/Reveal'
import { ErrorState, LoadingBlock } from '@/components/ui/States'
import { useSacramentos } from '@/features/life/useLife'
import { cn } from '@/lib/cn'
import { usePageMeta } from '@/lib/seo'

export function SacramentosPage() {
  usePageMeta(
    'Sacramentos',
    'Requisitos, documentos y pasos para preparar los sacramentos en la parroquia.',
  )
  const { data, isPending, isError, refetch } = useSacramentos()
  const [activeId, setActiveId] = useState<string | null>(null)

  return (
    <>
      <PageHeader
        eyebrow="Vida parroquial"
        title="Sacramentos"
        description="Cada sacramento es un encuentro con la gracia. Aquí encontrarás los requisitos, los documentos y los pasos para preparar tu celebración."
        breadcrumbs={[
          { label: 'Inicio', to: '/' },
          { label: 'Vida parroquial', to: '/vida-parroquial' },
          { label: 'Sacramentos' },
        ]}
      />

      <Container className="py-16 md:py-20">
        {isPending ? <LoadingBlock label="Cargando los sacramentos…" /> : null}

        {isError ? (
          <ErrorState
            message="No pudimos leer /public/data/sacramentos.json."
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
          <div className="space-y-6">
            {/* Selector: enfoca un sacramento y lo desplaza a la vista */}
            <nav className="flex flex-wrap gap-2" aria-label="Sacramentos">
              {data.map((sacramento) => {
                const active = activeId === sacramento.id
                return (
                  <button
                    key={sacramento.id}
                    type="button"
                    onClick={() => {
                      setActiveId(active ? null : sacramento.id)
                      if (!active) {
                        document
                          .getElementById(`sacramento-${sacramento.id}`)
                          ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                      }
                    }}
                    aria-pressed={active}
                    className={cn(
                      'inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-semibold transition-all',
                      active
                        ? 'border-brand-900 bg-brand-900 text-brand-50'
                        : 'border-line-strong bg-surface text-ink-soft hover:border-brand-400 hover:text-brand-800',
                    )}
                  >
                    <Icon name={sacramento.icon} className="size-4" />
                    {sacramento.name}
                  </button>
                )
              })}
            </nav>

            {/* Detalle */}
            {data.map((sacramento) => {
              const active = activeId === sacramento.id
              return (
                <Reveal key={sacramento.id}>
                  <article
                    id={`sacramento-${sacramento.id}`}
                    className={cn(
                      'scroll-mt-24 rounded-3xl border bg-surface p-7 shadow-soft transition-colors md:p-10',
                      active ? 'border-brand-400 ring-2 ring-brand-200' : 'border-line',
                    )}
                  >
                    <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
                      <div>
                        <div className="flex items-center gap-3">
                          <span className="inline-flex size-12 items-center justify-center rounded-xl bg-brand-100 text-brand-700">
                            <Icon name={sacramento.icon} className="size-6" />
                          </span>
                          <h2 className="font-display text-2xl font-bold text-ink md:text-3xl">
                            {sacramento.name}
                          </h2>
                        </div>
                        {sacramento.tagline ? (
                          <p className="mt-3 font-display text-lg text-brand-700 italic">
                            {sacramento.tagline}
                          </p>
                        ) : null}
                      </div>
                    </div>

                    <p className="mt-6 max-w-3xl text-base leading-relaxed text-ink-soft">
                      {sacramento.description}
                    </p>

                    <div className="mt-8 grid gap-8 lg:grid-cols-2">
                      <div className="space-y-8">
                        <Block title="¿Para quién es?">
                          <p className="text-sm leading-relaxed text-ink-soft">
                            {sacramento.audience}
                          </p>
                        </Block>

                        <Block title="Requisitos">
                          <ul className="space-y-2.5">
                            {sacramento.requirements.map((requirement) => (
                              <li
                                key={requirement}
                                className="flex gap-3 text-sm leading-relaxed text-ink-soft"
                              >
                                <Icon
                                  name="check"
                                  className="mt-0.5 size-4 shrink-0 text-brand-500"
                                />
                                {requirement}
                              </li>
                            ))}
                          </ul>
                        </Block>

                        <Block title="Documentos">
                          <ul className="space-y-2.5">
                            {sacramento.documents.map((document) => (
                              <li
                                key={document}
                                className="flex gap-3 text-sm leading-relaxed text-ink-soft"
                              >
                                <Icon
                                  name="file"
                                  className="mt-0.5 size-4 shrink-0 text-brand-500"
                                />
                                {document}
                              </li>
                            ))}
                          </ul>
                        </Block>
                      </div>

                      <div className="space-y-8">
                        <Block title="Cómo es el proceso">
                          <ol className="space-y-4">
                            {sacramento.steps.map((step) => (
                              <li key={step.title} className="flex gap-4">
                                <span className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-900 text-xs font-bold text-brand-50">
                                  {sacramento.steps.indexOf(step) + 1}
                                </span>
                                <span>
                                  <span className="block text-sm font-semibold text-ink">
                                    {step.title}
                                  </span>
                                  <span className="mt-0.5 block text-sm leading-relaxed text-ink-muted">
                                    {step.description}
                                  </span>
                                </span>
                              </li>
                            ))}
                          </ol>
                        </Block>

                        <dl className="grid gap-4 rounded-2xl bg-cream-deep p-6 sm:grid-cols-2">
                          {sacramento.duration ? (
                            <div>
                              <dt className="text-xs font-bold tracking-[0.14em] text-ink-muted uppercase">
                                Duración
                              </dt>
                              <dd className="mt-1.5 text-sm text-ink-soft">
                                {sacramento.duration}
                              </dd>
                            </div>
                          ) : null}
                          {sacramento.fee ? (
                            <div>
                              <dt className="text-xs font-bold tracking-[0.14em] text-ink-muted uppercase">
                                Ofrenda
                              </dt>
                              <dd className="mt-1.5 text-sm text-ink-soft">{sacramento.fee}</dd>
                            </div>
                          ) : null}
                          {sacramento.contact ? (
                            <div className="sm:col-span-2">
                              <dt className="text-xs font-bold tracking-[0.14em] text-ink-muted uppercase">
                                Contacto
                              </dt>
                              <dd className="mt-1.5 text-sm text-ink-soft">
                                {sacramento.contact}
                              </dd>
                            </div>
                          ) : null}
                        </dl>
                      </div>
                    </div>
                  </article>
                </Reveal>
              )
            })}
          </div>
        ) : null}
      </Container>

      <Section tone="soft">
        <Container>
          <p className="mx-auto max-w-3xl text-center text-base leading-relaxed text-ink-muted">
            Ante cualquier duda sobre los sacramentos, la oficina parroquial con gusto te orienta
            de lunes a viernes en horario de oficina.
          </p>
        </Container>
      </Section>
    </>
  )
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="flex items-center gap-2 text-xs font-bold tracking-[0.18em] text-brand-700 uppercase">
        <span className="h-px w-6 bg-brand-300" />
        {title}
      </h3>
      <div className="mt-4">{children}</div>
    </div>
  )
}
