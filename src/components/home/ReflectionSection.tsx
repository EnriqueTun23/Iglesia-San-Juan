import { Link } from 'react-router'

import { Container, Section } from '@/components/ui/Layout'
import { Icon } from '@/components/ui/Icon'
import { Reveal } from '@/components/ui/Reveal'
import type { CtaBanner, ReflectionPromo } from '@/types'

/** Reflexión del mes: cita sobre fondo verde. */
export function ReflectionSection({ data }: { data: ReflectionPromo }) {
  return (
    <Section tone="deep">
      <Container>
        <Reveal className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.24em] text-brand-300 uppercase">
            <span className="h-px w-8 bg-brand-500" />
            {data.label}
            <span className="h-px w-8 bg-brand-500" />
          </span>
          <h2 className="mt-6 font-display text-3xl leading-tight font-bold text-brand-50 md:text-4xl">
            {data.title}
          </h2>
          <p className="mt-6 font-display text-xl leading-relaxed text-brand-100/85 italic md:text-2xl">
            {data.quote}
          </p>
        </Reveal>
      </Container>
    </Section>
  )
}

/** Llamada final a la accion. */
export function CtaSection({ data }: { data: CtaBanner }) {
  return (
    <Section tone="white" className="!py-14 md:!py-16">
      <Container>
        <Reveal>
          <div className="flex flex-col items-center gap-6 rounded-3xl bg-brand-100/70 px-6 py-12 text-center md:flex-row md:justify-between md:text-left">
            <div>
              <h2 className="font-display text-2xl font-bold text-brand-950 md:text-3xl">
                {data.title}
              </h2>
              <p className="mt-2 text-ink-muted">{data.body}</p>
            </div>
            <Link
              to={data.cta.to}
              className="inline-flex h-13 shrink-0 items-center gap-2.5 rounded-full bg-brand-900 px-7 text-base font-semibold text-brand-50 transition-transform duration-300 hover:-translate-y-0.5"
            >
              {data.cta.label}
              <Icon name="arrowRight" className="size-4" />
            </Link>
          </div>
        </Reveal>
      </Container>
    </Section>
  )
}
