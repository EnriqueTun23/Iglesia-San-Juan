import { Link } from 'react-router'

import { Container } from '@/components/ui/Layout'
import { Icon } from '@/components/ui/Icon'
import { Reveal } from '@/components/ui/Reveal'
import type { QuickAccessItem } from '@/types'

/**
 * Accesos rapidos: un solo panel blanco que monta sobre el hero y se divide
 * en columnas con lineas finas (el `gap-px` sobre fondo `bg-line`).
 */
export function QuickAccess({ items }: { items: QuickAccessItem[] }) {
  if (!items.length) return null

  return (
    <section className="relative z-20 -mt-12 pb-4 md:-mt-16">
      <Container>
        <Reveal>
          <div className="overflow-hidden rounded-3xl bg-line shadow-lift ring-1 ring-line">
            <div className="grid gap-px sm:grid-cols-2 lg:grid-cols-3">
              {items.map((item) => (
                <Link
                  key={item.id}
                  to={item.to}
                  className="group flex items-start gap-4 bg-surface px-6 py-6 transition-colors hover:bg-brand-50"
                >
                  <span className="card-icon mt-0.5 shrink-0 text-gold transition-colors group-hover:text-brand-700">
                    <Icon name={item.icon} className="size-7" strokeWidth={1.4} />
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
                </Link>
              ))}
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  )
}
