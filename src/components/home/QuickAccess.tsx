import { Link } from 'react-router'

import { Container } from '@/components/ui/Layout'
import { Icon } from '@/components/ui/Icon'
import { Reveal } from '@/components/ui/Reveal'
import type { QuickAccessItem } from '@/types'

/** Retícula de accesos rápidos bajo el hero. */
export function QuickAccess({ items }: { items: QuickAccessItem[] }) {
  return (
    <section className="relative z-20 -mt-10 pb-4 md:-mt-14">
      <Container>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item, index) => (
            <Reveal key={item.id} delay={index * 60}>
              <Link
                to={item.to}
                className="card-premium group flex h-full items-center gap-4 px-5 py-5 sm:px-6 sm:py-6"
              >
                <span className="card-icon inline-flex size-12 shrink-0 items-center justify-center rounded-xl bg-brand-100 text-brand-700 transition-colors group-hover:bg-gold-soft group-hover:text-gold">
                  <Icon name={item.icon} className="size-6" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-lg leading-tight font-semibold text-ink">
                    {item.label}
                  </span>
                  {item.description ? (
                    <span className="mt-1 block text-sm leading-snug text-ink-muted">
                      {item.description}
                    </span>
                  ) : null}
                </span>
                <Icon
                  name="arrowRight"
                  className="size-5 shrink-0 text-brand-400 transition-all duration-300 group-hover:translate-x-1 group-hover:text-gold"
                />
              </Link>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  )
}
