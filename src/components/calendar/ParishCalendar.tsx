import { useMemo, useState } from 'react'

import { Icon } from '@/components/ui/Icon'
import { cn } from '@/lib/cn'
import {
  addDays,
  buildMonthGrid,
  expandEvents,
  formatMonthYear,
  formatRange,
  groupByDay,
  isSameDay,
  startOfDay,
  startOfWeek,
  WEEKDAY_NAMES,
  type Occurrence,
} from '@/lib/format'
import { useUiStore } from '@/stores/uiStore'
import type { CalendarEvent, EventCategory } from '@/types'

const WEEK_HEADERS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']

interface ParishCalendarProps {
  events: CalendarEvent[]
  categories: EventCategory[]
  /** Muestra solo el mes visible sin panel de detalle (vista compacta). */
  compact?: boolean
  className?: string
}

/**
 * Calendario parroquial con vista de mes y vista de agenda.
 * Los eventos recurrentes se expanden desde el JSON (ver `expandEvents`).
 */
export function ParishCalendar({
  events,
  categories,
  compact = false,
  className,
}: ParishCalendarProps) {
  const view = useUiStore((state) => state.calendarView)
  const setView = useUiStore((state) => state.setCalendarView)

  const [month, setMonth] = useState(() => {
    const now = new Date()
    return new Date(now.getFullYear(), now.getMonth(), 1)
  })
  const [selectedDay, setSelectedDay] = useState<Date | null>(null)
  const [activeCategories, setActiveCategories] = useState<string[]>(() =>
    categories.map((category) => category.id),
  )

  const colorByCategory = useMemo(
    () => new Map(categories.map((category) => [category.id, category.color])),
    [categories],
  )

  const visibleEvents = useMemo(
    () => events.filter((event) => activeCategories.includes(event.category)),
    [events, activeCategories],
  )

  const occurrences = useMemo(() => {
    const from = startOfWeek(new Date(month.getFullYear(), month.getMonth(), 1))
    const to = addDays(from, 41)
    return expandEvents(visibleEvents, from, to)
  }, [visibleEvents, month])

  const byDay = useMemo(() => groupByDay(occurrences), [occurrences])

  const monthOccurrences = useMemo(
    () =>
      occurrences.filter(
        (occurrence) =>
          occurrence.start.getMonth() === month.getMonth() &&
          occurrence.start.getFullYear() === month.getFullYear(),
      ),
    [occurrences, month],
  )

  const toggleCategory = (id: string) => {
    setActiveCategories((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    )
  }

  const goToMonth = (amount: number) => {
    setMonth((current) => new Date(current.getFullYear(), current.getMonth() + amount, 1))
    setSelectedDay(null)
  }

  const goToToday = () => {
    const now = new Date()
    setMonth(new Date(now.getFullYear(), now.getMonth(), 1))
    setSelectedDay(startOfDay(now))
  }

  const grid = useMemo(() => buildMonthGrid(month), [month])

  const dayOccurrences = selectedDay
    ? (byDay.get(
        `${selectedDay.getFullYear()}-${selectedDay.getMonth()}-${selectedDay.getDate()}`,
      ) ?? [])
    : []

  return (
    <div className={cn('space-y-6', className)}>
      {/* Controles */}
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => goToMonth(-1)}
            aria-label="Mes anterior"
            className="inline-flex size-10 items-center justify-center rounded-full border border-line-strong bg-surface text-ink-soft transition-colors hover:border-brand-400 hover:text-brand-800"
          >
            <Icon name="chevronLeft" className="size-4" />
          </button>
          <h3 className="min-w-44 text-center font-display text-xl font-bold text-ink md:text-2xl">
            {formatMonthYear(month)}
          </h3>
          <button
            type="button"
            onClick={() => goToMonth(1)}
            aria-label="Mes siguiente"
            className="inline-flex size-10 items-center justify-center rounded-full border border-line-strong bg-surface text-ink-soft transition-colors hover:border-brand-400 hover:text-brand-800"
          >
            <Icon name="chevronRight" className="size-4" />
          </button>
          <button
            type="button"
            onClick={goToToday}
            className="ml-2 rounded-full border border-line-strong bg-surface px-4 py-2 text-xs font-semibold text-ink-soft transition-colors hover:border-brand-400 hover:text-brand-800"
          >
            Hoy
          </button>
        </div>

        {!compact ? (
          <div
            className="inline-flex w-fit shrink-0 rounded-full border border-line-strong bg-surface p-1"
            role="group"
            aria-label="Cambiar vista del calendario"
          >
            {(
              [
                { id: 'month', label: 'Mes' },
                { id: 'agenda', label: 'Agenda' },
              ] as const
            ).map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => setView(option.id)}
                aria-pressed={view === option.id}
                className={cn(
                  'rounded-full px-5 py-2 text-sm font-semibold transition-colors',
                  view === option.id
                    ? 'bg-brand-900 text-brand-50'
                    : 'text-ink-muted hover:text-brand-800',
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      {/* Filtros por categoria */}
      <div className="flex flex-wrap items-center gap-2">
        {categories.map((category) => {
          const active = activeCategories.includes(category.id)
          return (
            <button
              key={category.id}
              type="button"
              onClick={() => toggleCategory(category.id)}
              aria-pressed={active}
              className={cn(
                'inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all',
                active
                  ? 'border-transparent bg-cream-deep text-ink'
                  : 'border-line-strong bg-transparent text-ink-faint',
              )}
            >
              <span
                className="size-2.5 rounded-full transition-opacity"
                style={{
                  backgroundColor: category.color,
                  opacity: active ? 1 : 0.35,
                }}
              />
              {category.label}
            </button>
          )
        })}
      </div>

      {view === 'month' || compact ? (
        <MonthView
          grid={grid}
          month={month}
          byDay={byDay}
          selectedDay={selectedDay}
          onSelect={setSelectedDay}
          colorByCategory={colorByCategory}
          compact={compact}
        />
      ) : (
        <AgendaView occurrences={monthOccurrences} colorByCategory={colorByCategory} />
      )}

      {/* Detalle del dia seleccionado */}
      {view === 'month' && !compact && selectedDay ? (
        <DayPanel
          date={selectedDay}
          occurrences={dayOccurrences}
          colorByCategory={colorByCategory}
        />
      ) : null}
    </div>
  )
}

interface MonthViewProps {
  grid: Date[]
  month: Date
  byDay: Map<string, Occurrence[]>
  selectedDay: Date | null
  onSelect: (date: Date) => void
  colorByCategory: Map<string, string>
  compact: boolean
}

function MonthView({
  grid,
  month,
  byDay,
  selectedDay,
  onSelect,
  colorByCategory,
  compact,
}: MonthViewProps) {
  const today = new Date()

  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-surface">
      <div className="grid grid-cols-7 border-b border-line bg-cream-deep/60">
        {WEEK_HEADERS.map((day, index) => (
          <div
            key={day}
            className={cn(
              'py-3 text-center text-xs font-bold tracking-[0.12em] uppercase',
              index >= 5 ? 'text-brand-600' : 'text-ink-muted',
            )}
          >
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7">
        {grid.map((date) => {
          const key = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`
          const dayEvents = byDay.get(key) ?? []
          const outside = date.getMonth() !== month.getMonth()
          const isToday = isSameDay(date, today)
          const isSelected = selectedDay ? isSameDay(date, selectedDay) : false

          return (
            <button
              key={key}
              type="button"
              onClick={() => onSelect(date)}
              aria-label={`${date.getDate()} de ${WEEKDAY_NAMES[date.getDay()]}${dayEvents.length ? `, ${dayEvents.length} actividades` : ''}`}
              aria-pressed={isSelected}
              className={cn(
                'flex min-h-16 flex-col items-start gap-1.5 border-r border-b border-line px-2 py-2 text-left transition-colors sm:min-h-24 sm:px-3',
                'last:border-r-0 [&:nth-child(7n)]:border-r-0',
                outside && 'bg-cream/45 text-ink-faint',
                isToday && 'bg-brand-50',
                isSelected && 'bg-brand-100',
                'hover:bg-brand-50',
              )}
            >
              <span
                className={cn(
                  'inline-flex size-7 items-center justify-center rounded-full text-sm font-semibold',
                  isToday
                    ? 'bg-brand-900 text-brand-50'
                    : isSelected
                      ? 'text-brand-900'
                      : 'text-ink',
                )}
              >
                {date.getDate()}
              </span>

              {dayEvents.length ? (
                compact ? (
                  <span className="flex flex-wrap gap-1">
                    {dayEvents.slice(0, 4).map((occurrence) => (
                      <span
                        key={occurrence.id}
                        className="size-1.5 rounded-full"
                        style={{
                          backgroundColor:
                            colorByCategory.get(occurrence.event.category) ?? '#2c7c40',
                        }}
                      />
                    ))}
                  </span>
                ) : (
                  <span className="hidden w-full space-y-1 sm:block">
                    {dayEvents.slice(0, 2).map((occurrence) => (
                      <span
                        key={occurrence.id}
                        className="block truncate rounded-md px-1.5 py-0.5 text-[0.68rem] font-semibold text-white"
                        style={{
                          backgroundColor:
                            colorByCategory.get(occurrence.event.category) ?? '#2c7c40',
                        }}
                      >
                        {occurrence.event.title}
                      </span>
                    ))}
                    {dayEvents.length > 2 ? (
                      <span className="block px-1 text-[0.68rem] font-medium text-ink-muted">
                        +{dayEvents.length - 2} más
                      </span>
                    ) : null}
                  </span>
                )
              ) : null}
            </button>
          )
        })}
      </div>
    </div>
  )
}

interface AgendaViewProps {
  occurrences: Occurrence[]
  colorByCategory: Map<string, string>
}

function AgendaView({ occurrences, colorByCategory }: AgendaViewProps) {
  const groups = useMemo(() => {
    const map = new Map<string, Occurrence[]>()
    for (const occurrence of occurrences) {
      const key = occurrence.start.toDateString()
      const bucket = map.get(key)
      if (bucket) bucket.push(occurrence)
      else map.set(key, [occurrence])
    }
    return [...map.entries()]
  }, [occurrences])

  if (!groups.length) {
    return (
      <div className="rounded-2xl border border-dashed border-line-strong bg-surface px-6 py-16 text-center">
        <p className="font-display text-xl text-ink">No hay actividades este mes</p>
        <p className="mt-2 text-sm text-ink-muted">Prueba con otro mes o cambia los filtros.</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {groups.map(([key, dayEvents]) => {
        const date = dayEvents[0].start
        return (
          <section key={key} className="rounded-2xl border border-line bg-surface p-5 md:p-6">
            <h4 className="flex items-baseline gap-3 font-display text-lg font-bold text-ink">
              <span className="text-brand-700">{date.getDate()}</span>
              <span className="text-base font-medium text-ink-muted capitalize">
                {WEEKDAY_NAMES[date.getDay()]} de {date.getMonth() + 1}
              </span>
            </h4>
            <ul className="mt-4 space-y-3">
              {dayEvents.map((occurrence) => (
                <li
                  key={occurrence.id}
                  className="flex gap-4 border-l-2 pl-4"
                  style={{
                    borderColor:
                      colorByCategory.get(occurrence.event.category) ?? '#2c7c40',
                  }}
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-ink">{occurrence.event.title}</p>
                    {occurrence.event.description ? (
                      <p className="mt-0.5 text-sm text-ink-muted">
                        {occurrence.event.description}
                      </p>
                    ) : null}
                    <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-faint">
                      {formatRange(occurrence.start.toISOString(), occurrence.end.toISOString())}
                      {occurrence.event.location ? (
                        <span className="inline-flex items-center gap-1">
                          <Icon name="mapPin" className="size-3.5" />
                          {occurrence.event.location}
                        </span>
                      ) : null}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )
      })}
    </div>
  )
}

function DayPanel({
  date,
  occurrences,
  colorByCategory,
}: {
  date: Date
  occurrences: Occurrence[]
  colorByCategory: Map<string, string>
}) {
  return (
    <section className="rounded-2xl border border-brand-200 bg-brand-50/50 p-6">
      <h4 className="font-display text-xl font-bold text-brand-950 capitalize">
        {WEEKDAY_NAMES[date.getDay()]} {date.getDate()} de{' '}
        {date.toLocaleDateString('es-MX', { month: 'long' })}
      </h4>

      {occurrences.length === 0 ? (
        <p className="mt-3 text-sm text-ink-muted">
          No hay actividades programadas para este día.
        </p>
      ) : (
        <ul className="mt-5 space-y-3">
          {occurrences.map((occurrence) => (
            <li
              key={occurrence.id}
              className="flex gap-4 rounded-xl border border-line bg-surface p-4"
            >
              <span
                className="mt-1 size-3 shrink-0 rounded-full"
                style={{
                  backgroundColor:
                    colorByCategory.get(occurrence.event.category) ?? '#2c7c40',
                }}
              />
              <div className="min-w-0">
                <p className="font-semibold text-ink">{occurrence.event.title}</p>
                <p className="mt-1 text-xs text-ink-muted">
                  {formatRange(occurrence.start.toISOString(), occurrence.end.toISOString())}
                  {occurrence.event.location ? ` · ${occurrence.event.location}` : ''}
                </p>
                {occurrence.event.description ? (
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
                    {occurrence.event.description}
                  </p>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
