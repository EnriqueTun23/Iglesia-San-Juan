import { useQuery } from '@tanstack/react-query'

import { fetchData } from '@/lib/fetcher'
import { queryKeys } from '@/lib/queryKeys'
import type { SiteConfig } from '@/types'

/** Configuracion global del sitio (nombre, contacto, navegacion, horarios). */
export function useSite() {
  return useQuery({
    queryKey: queryKeys.site,
    queryFn: ({ signal }) => fetchData<SiteConfig>('site.json', signal),
    staleTime: 1000 * 60 * 60,
  })
}
