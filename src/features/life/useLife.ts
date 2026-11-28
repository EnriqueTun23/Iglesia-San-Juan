import { useQuery } from '@tanstack/react-query'

import { fetchData } from '@/lib/fetcher'
import { queryKeys } from '@/lib/queryKeys'
import type { GalleryItem, Group, Resource, Sacramento, SupportPage } from '@/types'

export function useSacramentos() {
  return useQuery({
    queryKey: queryKeys.life.sacramentos(),
    queryFn: ({ signal }) => fetchData<Sacramento[]>('sacramentos.json', signal),
    staleTime: 1000 * 60 * 60,
  })
}

export function useGrupos() {
  return useQuery({
    queryKey: queryKeys.life.grupos(),
    queryFn: ({ signal }) => fetchData<Group[]>('grupos.json', signal),
    staleTime: 1000 * 60 * 60,
  })
}

export function useFormacion() {
  return useQuery({
    queryKey: queryKeys.life.formacion(),
    queryFn: ({ signal }) => fetchData<Resource[]>('formacion.json', signal),
    staleTime: 1000 * 60 * 60,
  })
}

export function useGaleria() {
  return useQuery({
    queryKey: queryKeys.life.galeria(),
    queryFn: ({ signal }) => fetchData<GalleryItem[]>('galeria.json', signal),
    staleTime: 1000 * 60 * 60,
  })
}

export function useSupport() {
  return useQuery({
    queryKey: queryKeys.life.apoyo(),
    queryFn: ({ signal }) => fetchData<SupportPage>('apoyo.json', signal),
    staleTime: 1000 * 60 * 60,
  })
}
