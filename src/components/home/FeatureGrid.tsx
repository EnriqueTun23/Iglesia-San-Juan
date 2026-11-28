import { Link } from 'react-router'

import { Badge } from '@/components/ui/Badge'
import { Container, Section, SectionHeading } from '@/components/ui/Layout'
import { Icon } from '@/components/ui/Icon'
import { Reveal } from '@/components/ui/Reveal'
import type { FeatureCard } from '@/types'

/** Retícula de enlaces destacados (vida parroquial). */
export function FeatureGrid({
  items,
  eyebrow,
  title,
  description,
}: {
  items: FeatureCard[]
  eyebrow?: string
  title?: string
  description?: string
}) {
  return (
    <Section>
      <Container>
        {eyebrow && title ? (
          <SectionHeading
            eyebrow={eyebrow}
            title={title}
            description={description}
            className="mb-12"
          />
        ) : null}

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item, index) => (
            <Reveal key={item.id} delay={index * 70}>
              <Link
                to={item.to}
                className="group relative flex h-full flex-col gap-4 overflow-hidden rounded-2xl border border-line bg-surface p-7 transition-all duration-300 hover:-translate-y-1 hover:border-brand-300 hover:shadow-lift"
              >
                {item.tag ? (
                  <Badge tone="gold" className="absolute top-5 right-5">
                    {item.tag}
                  </Badge>
                ) : null}
                <span className="inline-flex size-13 items-center justify-center rounded-2xl bg-brand-100 text-brand-700 transition-colors group-hover:bg-brand-900 group-hover:text-brand-50">
                  <Icon name={item.icon} className="size-6" />
                </span>
                <h3 className="font-display text-xl font-semibold text-ink">{item.title}</h3>
                <p className="flex-1 text-sm leading-relaxed text-ink-muted">
                  {item.description}
                </p>
                <span className="inline-flex items-center gap-2 text-sm font-semibold text-brand-700">
                  Conocer más
                  <Icon
                    name="arrowRight"
                    className="size-4 transition-transform duration-300 group-hover:translate-x-1"
                  />
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </Container>
    </Section>
  )
}
