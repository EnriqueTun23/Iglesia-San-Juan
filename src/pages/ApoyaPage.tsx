import { useState } from 'react'

import { PageHeader } from '@/components/layout/PageHeader'
import { Container, Section, SectionHeading } from '@/components/ui/Layout'
import { Icon } from '@/components/ui/Icon'
import { Reveal } from '@/components/ui/Reveal'
import { ErrorState, LoadingBlock } from '@/components/ui/States'
import { useSupport } from '@/features/life/useLife'
import { cn } from '@/lib/cn'
import { usePageMeta } from '@/lib/seo'

export function ApoyaPage() {
  usePageMeta(
    'Apoya nuestra misión',
    'Formas de apoyar la misión de la parroquia: ofrendas, víveres, voluntariado y transparencia.',
  )
  const { data, isPending, isError, refetch } = useSupport()
  const [openFaq, setOpenFaq] = useState<string | null>(null)

  return (
    <>
      <PageHeader
        eyebrow="Vida parroquial"
        title="Apoya nuestra misión"
        description="Cada ofrenda se transforma en algo concreto: una vela encendida, un víver entregado a una familia, una formación para un catequista."
        breadcrumbs={[
          { label: 'Inicio', to: '/' },
          { label: 'Vida parroquial', to: '/vida-parroquial' },
          { label: 'Apoya nuestra misión' },
        ]}
      />

      <Container className="py-16 md:py-20">
        {isPending ? <LoadingBlock label="Cargando la información de apoyo…" /> : null}

        {isError ? (
          <ErrorState
            message="No pudimos leer /public/data/apoyo.json."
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
          <div className="space-y-16">
            {/* Metodos */}
            <section>
              <SectionHeading
                eyebrow="Formas de ayudar"
                title="Elige cómo quieres participar"
                description={data.body}
                className="mb-10"
              />
              <div className="grid gap-5 md:grid-cols-2">
                {data.methods.map((method, index) => (
                  <Reveal key={method.id} delay={index * 70}>
                    <article className="flex h-full flex-col gap-5 rounded-2xl border border-line bg-surface p-7">
                      <span className="inline-flex size-12 items-center justify-center rounded-xl bg-brand-100 text-brand-700">
                        <Icon name={method.icon} className="size-5" />
                      </span>
                      <div>
                        <h3 className="font-display text-xl font-semibold text-ink">
                          {method.title}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                          {method.description}
                        </p>
                      </div>
                      <dl className="mt-auto space-y-2 border-t border-line pt-4 text-sm">
                        {method.details.map((detail) => (
                          <div key={detail.label} className="flex gap-3">
                            <dt className="shrink-0 font-semibold text-ink-soft">
                              {detail.label}:
                            </dt>
                            <dd className="text-ink-muted">{detail.value}</dd>
                          </div>
                        ))}
                      </dl>
                    </article>
                  </Reveal>
                ))}
              </div>
            </section>

            {/* Transparencia */}
            <section>
              <SectionHeading eyebrow="Transparencia" title="A dónde va tu ayuda" className="mb-10" />
              <div className="grid gap-5 md:grid-cols-3">
                {data.transparency.map((item, index) => (
                  <Reveal key={item.id} delay={index * 70}>
                    <article className="h-full rounded-2xl border border-brand-200 bg-brand-50/60 p-6">
                      <h3 className="font-display text-lg font-semibold text-brand-950">
                        {item.title}
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-ink-soft">
                        {item.description}
                      </p>
                    </article>
                  </Reveal>
                ))}
              </div>
            </section>

            {/* Preguntas */}
            <section>
              <SectionHeading eyebrow="Preguntas" title="Dudas frecuentes" className="mb-10" />
              <div className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
                {data.faq.map((entry) => {
                  const open = openFaq === entry.id
                  return (
                    <div key={entry.id}>
                      <button
                        type="button"
                        onClick={() => setOpenFaq(open ? null : entry.id)}
                        aria-expanded={open}
                        className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left transition-colors hover:bg-cream-deep/50"
                      >
                        <span className="font-display text-lg font-semibold text-ink">
                          {entry.question}
                        </span>
                        <Icon
                          name="chevronDown"
                          className={cn(
                            'size-5 shrink-0 text-brand-500 transition-transform duration-300',
                            open && 'rotate-180',
                          )}
                        />
                      </button>
                      {open ? (
                        <p className="px-6 pb-6 text-base leading-relaxed text-ink-muted">
                          {entry.answer}
                        </p>
                      ) : null}
                    </div>
                  )
                })}
              </div>
            </section>

            {/* Contacto */}
            <section>
              <div className="rounded-3xl bg-brand-900 px-7 py-10 md:px-12">
                <h2 className="font-display text-2xl font-bold text-brand-50 md:text-3xl">
                  ¿Necesitas más información?
                </h2>
                <p className="mt-2 max-w-2xl text-brand-100/80">
                  Escríbenos o pásate por la oficina parroquial. Con gusto te orientamos.
                </p>
                <ul className="mt-8 grid gap-4 sm:grid-cols-3">
                  {data.contact.map((entry) => (
                    <li key={entry.label} className="rounded-2xl bg-brand-100/8 p-5">
                      <p className="text-xs font-semibold tracking-[0.16em] text-brand-300 uppercase">
                        {entry.label}
                      </p>
                      {entry.href ? (
                        <a
                          href={entry.href}
                          className="mt-2 block text-sm text-brand-50 underline decoration-brand-500 underline-offset-4 hover:decoration-brand-300"
                        >
                          {entry.value}
                        </a>
                      ) : (
                        <p className="mt-2 text-sm text-brand-50">{entry.value}</p>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          </div>
        ) : null}
      </Container>

      <Section tone="soft">
        <Container>
          <p className="mx-auto max-w-3xl text-center text-base leading-relaxed text-ink-muted">
            La parroquia nunca condiciona un sacramento ni un servicio a una donación. Tu ayuda es
            una expresión libre de la fe y la gratitud.
          </p>
        </Container>
      </Section>
    </>
  )
}
