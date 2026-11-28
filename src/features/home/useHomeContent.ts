import { useQuery } from '@tanstack/react-query'

import { fetchData } from '@/lib/fetcher'
import { queryKeys } from '@/lib/queryKeys'
import type { HomeConfig } from '@/types'

/** Contenido editable de la portada. */
export function useHomeContent() {
  return useQuery({
    queryKey: queryKeys.home,
    queryFn: ({ signal }) => fetchData<HomeConfig>('home.json', signal),
    staleTime: 1000 * 60 * 30,
  })
}
