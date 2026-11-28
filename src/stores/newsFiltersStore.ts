import { create } from 'zustand'

export type NewsCategoryFilter = 'all' | string

interface NewsFiltersState {
  category: NewsCategoryFilter
  query: string
  setCategory: (category: NewsCategoryFilter) => void
  setQuery: (query: string) => void
  reset: () => void
}

/**
 * Filtros de la lista de noticias. Se guardan en Zustand (no en la URL)
 * porque son un estado efimero de exploracion, no contenido compartible.
 */
export const useNewsFiltersStore = create<NewsFiltersState>()((set) => ({
  category: 'all',
  query: '',
  setCategory: (category) => set({ category }),
  setQuery: (query) => set({ query }),
  reset: () => set({ category: 'all', query: '' }),
}))
