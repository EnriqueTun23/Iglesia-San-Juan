import { Link } from 'react-router'

import { Container } from '@/components/ui/Layout'
import { Icon } from '@/components/ui/Icon'
import { Reveal } from '@/components/ui/Reveal'
import type { MassSchedule } from '@/types'

/** Franja de horarios de misa, justo debajo del hero. */
export function MassTimes({ masses }: { masses: MassSchedule[] }) {
  if (!masses.length) return null

  return (
    <section className="section-white relative isolate overflow-hidden py-16 md:py-24">
      <Container>
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="eyebrow">Horario de misas</span>
            <h2 className="mt-3 max-w-2xl font-display text-3xl leading-tight font-bold text-ink md:text-4xl">
              Te esperamos en el templo
            </h2>
          </div>
          <Link
            to="/calendario"
            className="inline-flex items-center gap-2 text-sm font-semibold text-brand-800 hover:text-brand-600"
          >
            Ver calendario completo
            <Icon name="arrowRight" className="size-4" />
          </Link>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {masses.map((mass, index) => (
            <Reveal key={mass.id} delay={index * 70}>
              <div className="card-premium flex h-full flex-col gap-3 p-6">
                <span className="card-icon inline-flex size-11 items-center justify-center rounded-xl bg-brand-900 text-brand-50">
                  <Icon name="clock" className="size-5" />
                </span>
                <p className="font-display text-lg font-semibold text-ink">{mass.label}</p>
                <p className="text-sm font-medium text-brand-800">{mass.days}</p>
                <p className="font-display text-2xl font-bold text-brand-900">{mass.time}</p>
                {mass.note ? <p className="text-sm text-ink-muted">{mass.note}</p> : null}
              </div>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  )
}
