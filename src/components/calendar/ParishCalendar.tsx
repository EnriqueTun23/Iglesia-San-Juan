import { useCallback, useMemo, useState } from 'react'
import FullCalendar, {
  useCalendarController,
  type DateClickInfo,
  type DatesSetInfo,
  type DayCellInfo,
  type DayHeaderInfo,
  type EventClickInfo,
  type EventInput,
} from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/react/daygrid'
import listPlugin from '@fullcalendar/react/list'
import interactionPlugin from '@fullcalendar/react/interaction'
import classicThemePlugin from '@fullcalendar/react/themes/classic'
import esLocale from '@fullcalendar/react/locales/es'

import { Icon } from '@/components/ui/Icon'
import { cn } from '@/lib/cn'
import {
  addDays,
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

/** Encabezados lunes-primero, igual que `startOfWeek` y el locale `es`. */
const WEEK_HEADERS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']

/** Color de respaldo cuando la categoría del evento no existe en el JSON. */
const CATEGORY_FALLBACK = '#2c7c40'

/** Vistas de FullCalendar que usa el sitio. */
const MONTH_VIEW = 'dayGridMonth'
const AGENDA_VIEW = 'listMonth'

/* Referencias estables: FullCalendar re-diffea sus opciones en cada render,
   así que nada de esto se construye dentro del componente. */
const PLUGINS = [dayGridPlugin, listPlugin, interactionPlugin, classicThemePlugin]

/** Encabezado de columna: nuestro texto, no el del locale. */
const dayHeaderContent = (info: DayHeaderInfo) => WEEK_HEADERS[(info.date.getDay() + 6) % 7]

const moreLinkText = (count: number) => `+${count} más`

const noEventsContent = () => (
  <div className="px-6 py-14 text-center">
    <p className="font-display text-xl text-ink">No hay actividades este mes</p>
    <p className="mt-2 text-sm text-ink-muted">Prueba con otro mes o cambia los filtros.</p>
  </div>
)

/** Ventana visible reportada por FullCalendar en `datesSet`. */
interface VisibleRange {
  /** Primer día pintado en la rejilla (puede ser del mes anterior). */
  activeStart: Date
  /** Límite exclusivo del último día pintado. */
  activeEnd: Date
  /** Primer día del mes al que pertenece la vista (para el título). */
  monthStart: Date
}

function currentMonthRange(): VisibleRange {
  const now = new Date()
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
  const activeStart = startOfWeek(monthStart)
  return { monthStart, activeStart, activeEnd: addDays(activeStart, 42) }
}

function dayKey(date: Date) {
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`
}

interface ParishCalendarProps {
  events: CalendarEvent[]
  categories: EventCategory[]
  /** Muestra solo el mes visible sin panel de detalle (vista compacta). */
  compact?: boolean
  className?: string
}

/**
 * Calendario parroquial con vista de mes y vista de agenda, montado sobre
 * `@fullcalendar/react` (v7: los plugins viven en subrutas del mismo paquete).
 *
 * FullCalendar no conoce el formato de recurrencia de `events.json`, así que
 * los eventos recurrentes se siguen expandiendo con `expandEvents` para la
 * ventana que la propia vista reporta en `datesSet`.
 */
export function ParishCalendar({
  events,
  categories,
  compact = false,
  className,
}: ParishCalendarProps) {
  const view = useUiStore((state) => state.calendarView)
  const setView = useUiStore((state) => state.setCalendarView)
  const controller = useCalendarController()

  // La vista inicial se fija al montar: después solo cambia por el controller,
  // así `initialView` nunca se vuelve una prop que FullCalendar deba reconciliar.
  const [initialView] = useState(() =>
    !compact && view === 'agenda' ? AGENDA_VIEW : MONTH_VIEW,
  )
  const [range, setRange] = useState<VisibleRange>(currentMonthRange)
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

  const occurrences = useMemo(
    () => expandEvents(visibleEvents, range.activeStart, range.activeEnd),
    [visibleEvents, range.activeStart, range.activeEnd],
  )

  const byDay = useMemo(() => groupByDay(occurrences), [occurrences])

  const calendarEvents = useMemo<EventInput[]>(
    () =>
      occurrences.map((occurrence) => ({
        id: occurrence.id,
        title: occurrence.event.title,
        start: occurrence.start,
        end: occurrence.end,
        allDay: occurrence.event.allDay ?? false,
        // Los colores de categoría son hex crudos del JSON: no siguen el tema
        // litúrgico a propósito, cada categoría necesita un color estable.
        color: colorByCategory.get(occurrence.event.category) ?? CATEGORY_FALLBACK,
        contrastColor: '#ffffff',
        extendedProps: { occurrence },
      })),
    [occurrences, colorByCategory],
  )

  const toggleCategory = (id: string) => {
    setActiveCategories((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    )
  }

  const goToMonth = (direction: 'prev' | 'next') => {
    if (direction === 'prev') controller.prev()
    else controller.next()
    setSelectedDay(null)
  }

  const goToToday = () => {
    controller.today()
    setSelectedDay(startOfDay(new Date()))
  }

  const changeView = (next: 'month' | 'agenda') => {
    setView(next)
    controller.changeView(next === 'agenda' ? AGENDA_VIEW : MONTH_VIEW)
  }

  const handleDatesSet = useCallback((info: DatesSetInfo) => {
    const next: VisibleRange = {
      activeStart: info.start,
      activeEnd: info.end,
      monthStart: info.view.currentStart,
    }
    setRange((current) =>
      current.activeStart.getTime() === next.activeStart.getTime() &&
      current.activeEnd.getTime() === next.activeEnd.getTime() &&
      current.monthStart.getTime() === next.monthStart.getTime()
        ? current
        : next,
    )
  }, [])

  const handleDateClick = useCallback((info: DateClickInfo) => {
    setSelectedDay(startOfDay(info.date))
  }, [])

  const handleEventClick = useCallback((info: EventClickInfo) => {
    if (info.event.start) setSelectedDay(startOfDay(info.event.start))
  }, [])

  const dayCellClass = useCallback(
    (info: DayCellInfo) =>
      selectedDay && isSameDay(info.date, selectedDay) ? 'bg-brand-100/70' : undefined,
    [selectedDay],
  )

  const dayHeaderClass = useCallback((info: DayHeaderInfo) => {
    const weekend = info.date.getDay() === 0 || info.date.getDay() === 6
    return cn(
      'text-xs font-bold tracking-[0.12em] uppercase',
      weekend ? 'text-brand-600' : 'text-ink-muted',
    )
  }, [])

  const dayOccurrences = selectedDay ? (byDay.get(dayKey(selectedDay)) ?? []) : []

  return (
    <div className={cn('space-y-6', className)}>
      {/* Controles */}
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => goToMonth('prev')}
            aria-label="Mes anterior"
            className="inline-flex size-10 items-center justify-center rounded-full border border-line-strong bg-surface text-ink-soft transition-colors hover:border-brand-400 hover:text-brand-800"
          >
            <Icon name="chevronLeft" className="size-4" />
          </button>
          <h3 className="min-w-44 text-center font-display text-xl font-bold text-ink md:text-2xl">
            {formatMonthYear(range.monthStart)}
          </h3>
          <button
            type="button"
            onClick={() => goToMonth('next')}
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
                onClick={() => changeView(option.id)}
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

      <div className="parish-calendar overflow-hidden rounded-2xl border border-line bg-surface">
        <FullCalendar
          controller={controller}
          plugins={PLUGINS}
          initialView={initialView}
          locale={esLocale}
          height="auto"
          tableHeaderSticky={false}
          headerToolbar={false}
          events={calendarEvents}
          datesSet={handleDatesSet}
          dateClick={compact ? undefined : handleDateClick}
          eventClick={compact ? undefined : handleEventClick}
          dayCellClass={compact ? undefined : dayCellClass}
          dayHeaderClass={dayHeaderClass}
          dayHeaderContent={dayHeaderContent}
          eventDisplay={compact ? 'list-item' : 'block'}
          dayMaxEvents={compact ? 2 : 3}
          moreLinkText={moreLinkText}
          noEventsContent={noEventsContent}
        />
      </div>

      {/* Detalle del dia seleccionado */}
      {!compact && view === 'month' && selectedDay ? (
        <DayPanel
          date={selectedDay}
          occurrences={dayOccurrences}
          colorByCategory={colorByCategory}
        />
      ) : null}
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
                    colorByCategory.get(occurrence.event.category) ?? CATEGORY_FALLBACK,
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
