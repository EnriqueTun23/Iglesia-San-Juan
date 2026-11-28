import { useQuery } from '@tanstack/react-query'

import { fetchData } from '@/lib/fetcher'
import { queryKeys } from '@/lib/queryKeys'
import type { CalendarIndex } from '@/types'

/** Eventos del calendario con sus categorias. */
export function useCalendarIndex() {
  return useQuery({
    queryKey: queryKeys.calendar.index(),
    queryFn: ({ signal }) => fetchData<CalendarIndex>('events.json', signal),
    staleTime: 1000 * 60 * 30,
  })
}
