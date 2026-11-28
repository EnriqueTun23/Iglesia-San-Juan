import type { CalendarEvent, NewsCategoryId } from '@/types'

/* ------------------------------------------------------------- Fechas --- */

const MONTHS = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
]

const WEEKDAYS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado']

export const MONTH_NAMES = MONTHS
export const WEEKDAY_NAMES = WEEKDAYS

/** "15 de octubre de 2026" */
export function formatLongDate(value: string | Date) {
  const date = toDate(value)
  return `${date.getDate()} de ${MONTHS[date.getMonth()]} de ${date.getFullYear()}`
}

/** "15 oct 2026" */
export function formatShortDate(value: string | Date) {
  const date = toDate(value)
  const month = MONTHS[date.getMonth()].slice(0, 3)
  return `${date.getDate()} ${month} ${date.getFullYear()}`
}

/** "Octubre 2026" */
export function formatMonthYear(date: Date) {
  const month = MONTHS[date.getMonth()]
  return `${month.charAt(0).toUpperCase()}${month.slice(1)} ${date.getFullYear()}`
}

/** "6:00 p. m." */
export function formatTime(value: string | Date) {
  const date = toDate(value)
  const hours = date.getHours()
  const minutes = date.getMinutes().toString().padStart(2, '0')
  const suffix = hours >= 12 ? 'p. m.' : 'a. m.'
  const display = hours % 12 === 0 ? 12 : hours % 12
  return `${display}:${minutes} ${suffix}`
}

/** "18:00 – 20:00" usando el formato de 24 h que ya viene en los JSON. */
export function formatTimeRange(start: string, end?: string) {
  if (!end) return formatTime(start)
  return `${formatTime(start)} – ${formatTime(end)}`
}

export function formatRange(start: string, end?: string) {
  const from = toDate(start)
  const to = end ? toDate(end) : null

  if (!to) return formatLongDate(from)

  const sameDay = from.toDateString() === to.toDateString()
  if (sameDay) {
    return `${formatLongDate(from)} · ${formatTimeRange(start, end)}`
  }

  return `${formatLongDate(from)} — ${formatLongDate(to)}`
}

export function toDate(value: string | Date) {
  return value instanceof Date ? value : new Date(value)
}

export function isSameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  )
}

export function startOfDay(date: Date) {
  const copy = new Date(date)
  copy.setHours(0, 0, 0, 0)
  return copy
}

export function addMonths(date: Date, amount: number) {
  const copy = new Date(date.getFullYear(), date.getMonth() + amount, 1)
  return copy
}

export function addDays(date: Date, amount: number) {
  const copy = new Date(date)
  copy.setDate(copy.getDate() + amount)
  return copy
}

/** Lunes = 0 ... Domingo = 6 */
export function startOfWeek(date: Date) {
  const copy = startOfDay(date)
  const weekday = copy.getDay()
  const diff = weekday === 0 ? -6 : 1 - weekday
  copy.setDate(copy.getDate() + diff)
  return copy
}

/** Rejilla de 6 semanas que cubre el mes visible. */
export function buildMonthGrid(month: Date) {
  const first = new Date(month.getFullYear(), month.getMonth(), 1)
  const gridStart = startOfWeek(first)
  return Array.from({ length: 42 }, (_, index) => addDays(gridStart, index))
}

/* ---------------------------------------------------------- Noticias --- */

export const NEWS_CATEGORY_LABELS: Record<NewsCategoryId, string> = {
  aviso: 'Aviso',
  evento: 'Evento',
  formacion: 'Formación',
  jovenes: 'Jóvenes',
  pastoral: 'Pastoral',
  comunidad: 'Comunidad',
}

export function newsCategoryLabel(id: string, fallback?: string) {
  return (NEWS_CATEGORY_LABELS as Record<string, string>)[id] ?? fallback ?? id
}

/* --------------------------------------------------------- Calendario --- */

/** Una instancia concreta de un evento (puede venir de una recurrencia). */
export interface Occurrence {
  id: string
  event: CalendarEvent
  start: Date
  end: Date
}

/** Duracion en milisegundos de un evento. */
function eventDuration(event: CalendarEvent) {
  if (!event.end) return event.allDay ? 0 : 60 * 60 * 1000
  return new Date(event.end).getTime() - new Date(event.start).getTime()
}

/**
 * Expande un evento (posiblemente recurrente) a ocurrencias concretas
 * dentro de un rango de fechas.
 *
 * Reglas soportadas en el JSON:
 *  - daily:   cada `interval` dias.
 *  - weekly:  los dias de `weekdays` (0 = domingo) cada `interval` semanas.
 *  - monthly: el dia `dayOfMonth` cada `interval` meses.
 * Opcionales: `until` (fecha limite) y `count` (numero maximo).
 */
export function expandEvents(
  events: CalendarEvent[],
  rangeStart: Date,
  rangeEnd: Date,
): Occurrence[] {
  const occurrences: Occurrence[] = []
  const limit = rangeEnd.getTime()
  const windowStart = rangeStart.getTime()

  const push = (date: Date, event: CalendarEvent, duration: number) => {
    const end = new Date(date.getTime() + duration)
    if (date.getTime() > limit) return
    if (end.getTime() < windowStart) return
    occurrences.push({
      id: `${event.id}-${date.getTime()}`,
      event,
      start: date,
      end,
    })
  }

  for (const event of events) {
    const baseStart = new Date(event.start)
    const duration = eventDuration(event)
    const recurrence = event.recurrence

    if (!recurrence) {
      push(baseStart, event, duration)
      continue
    }

    const interval = Math.max(1, recurrence.interval ?? 1)
    const until = recurrence.until ? new Date(recurrence.until).getTime() : null
    const maxCount = recurrence.count ?? 200
    let produced = 0

    const withinUntil = (time: number) => until === null || time <= until

    if (recurrence.frequency === 'daily') {
      for (let i = 0; i < maxCount; i++) {
        const date = addDays(baseStart, i * interval)
        if (date.getTime() > limit) break
        if (!withinUntil(date.getTime())) break
        produced += 1
        push(date, event, duration)
      }
      continue
    }

    if (recurrence.frequency === 'weekly') {
      const weekdays = [...new Set(recurrence.weekdays?.length ? recurrence.weekdays : [baseStart.getDay()])]
        .sort((a, b) => a - b)
      const weekStart = startOfWeek(baseStart)

      for (const weekday of weekdays) {
        const offsetInWeek = (weekday - weekStart.getDay() + 7) % 7
        const first = addDays(weekStart, offsetInWeek)
        first.setHours(baseStart.getHours(), baseStart.getMinutes(), 0, 0)

        for (let week = 0; week < maxCount; week++) {
          const date = addDays(first, week * 7 * interval)
          if (date.getTime() < baseStart.getTime()) continue
          if (date.getTime() > limit) break
          if (!withinUntil(date.getTime())) break
          produced += 1
          push(date, event, duration)
          if (produced >= maxCount) break
        }
      }
      continue
    }

    // Mensual
    const dayOfMonth = recurrence.dayOfMonth ?? baseStart.getDate()
    for (let i = 0; i < maxCount; i++) {
      const monthIndex = baseStart.getMonth() + i * interval
      const year = baseStart.getFullYear() + Math.floor(monthIndex / 12)
      const month = ((monthIndex % 12) + 12) % 12
      const daysInMonth = new Date(year, month + 1, 0).getDate()
      const date = new Date(
        year,
        month,
        Math.min(dayOfMonth, daysInMonth),
        baseStart.getHours(),
        baseStart.getMinutes(),
        0,
        0,
      )
      if (date.getTime() < baseStart.getTime()) continue
      if (date.getTime() > limit) break
      if (!withinUntil(date.getTime())) break
      produced += 1
      push(date, event, duration)
    }
  }

  return occurrences.sort((a, b) => a.start.getTime() - b.start.getTime())
}

/** Cuenta de ocurrencias por dia (para los puntitos del calendario). */
export function groupByDay(occurrences: Occurrence[]) {
  const map = new Map<string, Occurrence[]>()
  for (const occurrence of occurrences) {
    const key = `${occurrence.start.getFullYear()}-${occurrence.start.getMonth()}-${occurrence.start.getDate()}`
    const bucket = map.get(key)
    if (bucket) bucket.push(occurrence)
    else map.set(key, [occurrence])
  }
  return map
}
