import { Link } from 'react-router'

import { ParishCalendar } from '@/components/calendar/ParishCalendar'
import { Container } from '@/components/ui/Layout'
import { Icon } from '@/components/ui/Icon'
import { useCalendarIndex } from '@/features/calendar/useCalendar'

/** Vista previa del calendario en la portada. */
export function CalendarPreview() {
  const { data: calendar } = useCalendarIndex()

  if (!calendar) return null

  return (
    <section className="section-soft relative isolate overflow-hidden py-16 md:py-24">
      <Container>
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="eyebrow">Calendario de actividades</span>
            <h2 className="mt-3 max-w-2xl font-display text-3xl leading-tight font-bold text-ink md:text-4xl">
              Misas, pláticas y actividades
            </h2>
          </div>
          <Link
            to="/calendario"
            className="inline-flex items-center gap-2 text-sm font-semibold text-brand-800 hover:text-brand-600"
          >
            Ver mes completo
            <Icon name="arrowRight" className="size-4" />
          </Link>
        </div>

        <div className="mt-12">
          <ParishCalendar events={calendar.events} categories={calendar.categories} compact />
        </div>
      </Container>
    </section>
  )
}
