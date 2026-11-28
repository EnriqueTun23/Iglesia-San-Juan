import { useQuery } from '@tanstack/react-query'

import { fetchData } from '@/lib/fetcher'
import { queryKeys } from '@/lib/queryKeys'
import type { NewsIndex } from '@/types'

/** Indice de noticias con sus categorias. */
export function useNewsIndex() {
  return useQuery({
    queryKey: queryKeys.news.index(),
    queryFn: ({ signal }) => fetchData<NewsIndex>('news.json', signal),
    staleTime: 1000 * 60 * 30,
  })
}

/** Detalle de una noticia por slug. */
export function useNewsDetail(slug: string | undefined) {
  return useQuery({
    queryKey: queryKeys.news.detail(slug ?? ''),
    queryFn: async ({ signal }) => {
      const index = await fetchData<NewsIndex>('news.json', signal)
      const item = index.items.find((entry) => entry.slug === slug)
      if (!item) throw new Error(`No encontramos la noticia "${slug}".`)
      return item
    },
    enabled: Boolean(slug),
    staleTime: 1000 * 60 * 30,
  })
}
