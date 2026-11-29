import { useEffect } from 'react'

import { fetchData } from '@/lib/fetcher'
import { queryKeys } from '@/lib/queryKeys'
import type { LiturgicalThemeConfig } from '@/types'
import { useQuery } from '@tanstack/react-query'

const themeScales = ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'] as const

/**
 * Carga el tema activo desde el JSON y actualiza las variables CSS globales.
 * El sitio conserva el verde predeterminado si el archivo no está disponible.
 */
export function useLiturgicalTheme() {
  const query = useQuery({
    queryKey: queryKeys.theme,
    queryFn: ({ signal }) => fetchData<LiturgicalThemeConfig>('theme.json', signal),
    staleTime: 1000 * 60 * 60,
  })

  useEffect(() => {
    const config = query.data
    if (!config) return

    const theme = config.themes[config.activeTheme]
    if (!theme) return

    const root = document.documentElement
    root.dataset.liturgicalTheme = config.activeTheme
    root.style.setProperty('--liturgical-theme-name', theme.label)

    for (const shade of themeScales) {
      root.style.setProperty(`--color-brand-${shade}`, theme.colors[shade])
    }
  }, [query.data])

  return query
}
