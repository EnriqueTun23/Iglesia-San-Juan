import { Link } from 'react-router'

import { Container, Section } from '@/components/ui/Layout'
import { Icon } from '@/components/ui/Icon'
import { Reveal } from '@/components/ui/Reveal'
import { useSupport } from '@/features/life/useLife'

/** Banner de apoyo y donaciones, antes de la despedida de la portada. */
export function SupportCta() {
  const { data } = useSupport()

  if (!data) return null

  return (
    <Section tone="deep">
      <Container>
        <Reveal>
          <div className="flex flex-col items-center gap-8 text-center md:flex-row md:items-center md:justify-between md:text-left">
            <div className="flex items-start gap-5">
              <span className="hidden size-14 shrink-0 items-center justify-center rounded-2xl bg-brand-50/10 text-brand-200 sm:flex">
                <Icon name="heartHandshake" className="size-7" />
              </span>
              <div>
                <span className="eyebrow text-brand-300">{data.eyebrow}</span>
                <h2 className="mt-3 max-w-xl font-display text-2xl leading-tight font-bold text-brand-50 md:text-3xl">
                  {data.title}
                </h2>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-brand-100/80 md:text-base">
                  {data.body}
                </p>
              </div>
            </div>
            <Link
              to="/vida-parroquial/apoya-nuestra-mision"
              className="inline-flex h-13 shrink-0 items-center gap-2.5 rounded-full bg-white px-7 text-base font-semibold text-brand-950 transition-transform duration-300 hover:-translate-y-0.5"
            >
              Conoce cómo apoyar
              <Icon name="arrowRight" className="size-4" />
            </Link>
          </div>
        </Reveal>
      </Container>
    </Section>
  )
}
