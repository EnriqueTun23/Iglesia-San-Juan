import { Outlet } from 'react-router'

import { ScrollManager } from '@/components/layout/ScrollManager'
import { SiteFooter } from '@/components/layout/SiteFooter'
import { SiteHeader } from '@/components/layout/SiteHeader'
import { useLiturgicalTheme } from '@/features/site/useLiturgicalTheme'

/** Estructura general: cabecera, contenido y pie. */
export function RootLayout() {
  useLiturgicalTheme()

  return (
    <div className="flex min-h-dvh flex-col bg-cream">
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:rounded-full focus:bg-brand-900 focus:px-5 focus:py-3 focus:text-sm focus:font-semibold focus:text-brand-50"
      >
        Saltar al contenido
      </a>
      <ScrollManager />
      <SiteHeader />
      <main id="contenido" className="flex-1">
        <Outlet />
      </main>
      <SiteFooter />
    </div>
  )
}
