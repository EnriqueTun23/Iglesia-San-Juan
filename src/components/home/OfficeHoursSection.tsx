import { Link } from 'react-router'

import { Badge } from '@/components/ui/Badge'
import { Container, Section } from '@/components/ui/Layout'
import { Icon } from '@/components/ui/Icon'
import { Reveal } from '@/components/ui/Reveal'
import type { MagazinePromo, OfficeHoursEntry } from '@/types'

/** Horarios de oficina + revista parroquial. */
export function OfficeHoursSection({
  hours,
  magazine,
}: {
  hours: OfficeHoursEntry[]
  magazine: MagazinePromo
}) {
  return (
    <Section id="horarios" tone="soft" className="scroll-mt-24">
      <Container>
        <div className="grid gap-10 lg:grid-cols-[1fr_1.15fr] lg:gap-14">
          {/* Horarios */}
          <Reveal>
            <div className="surface-card h-full p-7 md:p-9">
              <div className="flex items-center gap-3">
                <span className="inline-flex size-11 items-center justify-center rounded-xl bg-brand-100 text-brand-700">
                  <Icon name="clock" className="size-5" />
                </span>
                <h3 className="font-display text-2xl font-semibold text-ink">
                  Horarios de oficinas parroquiales
                </h3>
              </div>

              <dl className="mt-7 divide-y divide-line">
                {hours.map((entry) => (
                  <div key={entry.label} className="py-4 first:pt-0 last:pb-0">
                    <dt className="text-sm font-semibold tracking-wide text-brand-800">
                      {entry.label}
                    </dt>
                    <dd className="mt-1.5 space-y-1">
                      {entry.hours.map((line) => (
                        <p key={line} className="text-sm text-ink-muted">
                          {line}
                        </p>
                      ))}
                      {entry.note ? (
                        <p className="text-xs text-ink-faint italic">{entry.note}</p>
                      ) : null}
                    </dd>
                  </div>
                ))}
              </dl>

              <Link
                to="/calendario"
                className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-brand-800 hover:text-brand-600"
              >
                Ver más información
                <Icon name="arrowRight" className="size-4" />
              </Link>
            </div>
          </Reveal>

          {/* Revista */}
          <Reveal delay={120}>
            <div id="revista" className="image-zoom relative h-full scroll-mt-24 overflow-hidden rounded-3xl bg-brand-900 shadow-lift">
              <img
                src={magazine.image}
                alt={magazine.imageAlt}
                className="absolute inset-0 size-full object-cover opacity-70"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-brand-950 via-brand-950/85 to-brand-950/55" />
              <div className="relative flex h-full flex-col justify-end gap-5 p-7 md:p-10">
                <Badge tone="light">{magazine.eyebrow}</Badge>
                <div>
                  <h3 className="font-display text-3xl leading-tight font-bold text-white md:text-4xl">
                    {magazine.title}
                  </h3>
                  <p className="mt-2 text-sm font-medium tracking-wide text-brand-300">
                    {magazine.edition}
                  </p>
                </div>
                <p className="max-w-lg text-base leading-relaxed text-brand-100/85">
                  {magazine.description}
                </p>
                <div className="flex flex-wrap gap-3 pt-1">
                  <Link
                    to={magazine.cta.to}
                    className="inline-flex h-12 items-center gap-2 rounded-full bg-white px-6 text-sm font-semibold text-brand-950 transition-transform duration-300 hover:-translate-y-0.5"
                  >
                    {magazine.cta.label}
                    <Icon name="arrowRight" className="size-4" />
                  </Link>
                  {magazine.secondaryCta ? (
                    <a
                      href={magazine.secondaryCta.href}
                      className="inline-flex h-12 items-center gap-2 rounded-full border border-white/35 px-6 text-sm font-semibold text-white transition-colors hover:bg-white/10"
                    >
                      <Icon name="mail" className="size-4" />
                      {magazine.secondaryCta.label}
                    </a>
                  ) : null}
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </Container>
    </Section>
  )
}
