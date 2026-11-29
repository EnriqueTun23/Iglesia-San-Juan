import { Link } from 'react-router'

import { Container, Section, SectionHeading } from '@/components/ui/Layout'
import { Icon } from '@/components/ui/Icon'
import { Reveal } from '@/components/ui/Reveal'
import type { CommunitySection as CommunitySectionData } from '@/types'

/** Bloque "Nuestra comunidad" con imagen y texto. */
export function CommunitySection({ data }: { data: CommunitySectionData }) {
  return (
    <Section id={data.id}>
      <Container>
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <Reveal className="order-2 lg:order-1">
            <div className="image-zoom overflow-hidden rounded-3xl shadow-lift">
              <img
                src={data.image}
                alt={data.imageAlt}
                className="aspect-4/3 w-full object-cover"
                loading="lazy"
              />
            </div>
          </Reveal>

          <Reveal delay={120} className="order-1 lg:order-2">
            <SectionHeading eyebrow={data.eyebrow} title={data.title} />
            <p className="mt-6 text-base leading-relaxed text-ink-muted md:text-lg">
              {data.body}
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                to={data.cta.to}
                className="inline-flex h-12 items-center gap-2 rounded-full bg-brand-900 px-6 text-sm font-semibold text-brand-50 transition-colors hover:bg-brand-800"
              >
                {data.cta.label}
                <Icon name="arrowRight" className="size-4" />
              </Link>
              <Link
                to="/calendario"
                className="inline-flex h-12 items-center gap-2 rounded-full border border-line-strong px-6 text-sm font-semibold text-brand-900 transition-colors hover:border-brand-900/40 hover:bg-brand-50"
              >
                Ver calendario
              </Link>
            </div>
          </Reveal>
        </div>

        {data.stats?.length ? (
          <Reveal delay={180}>
            <div className="mt-14 grid grid-cols-2 gap-6 rounded-3xl border border-line bg-surface px-6 py-8 sm:grid-cols-4 sm:px-10">
              {data.stats.map((stat) => (
                <div key={stat.label} className="text-center">
                  <p className="font-display text-3xl font-bold text-brand-800 md:text-4xl">
                    {stat.value}
                  </p>
                  <p className="mt-1 text-sm text-ink-muted">{stat.label}</p>
                </div>
              ))}
            </div>
          </Reveal>
        ) : null}
      </Container>
    </Section>
  )
}
