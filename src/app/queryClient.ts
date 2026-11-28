import { QueryClient } from '@tanstack/react-query'

/**
 * Cliente de TanStack Query.
 * Los datos viven en archivos JSON estaticos, asi que basta con cachearlos
 * un rato largo y revalidar cuando el usuario vuelve a la pestana.
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 30,
      gcTime: 1000 * 60 * 60 * 24,
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
})
