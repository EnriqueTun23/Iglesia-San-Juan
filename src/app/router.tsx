import { createBrowserRouter, type RouteObject } from 'react-router'

import { RootLayout } from '@/components/layout/RootLayout'
import { ApoyaPage } from '@/pages/ApoyaPage'
import { CalendarPage } from '@/pages/CalendarPage'
import { FormacionPage } from '@/pages/FormacionPage'
import { GaleriaPage } from '@/pages/GaleriaPage'
import { GruposPage } from '@/pages/GruposPage'
import { HomePage } from '@/pages/HomePage'
import { NotFoundPage, RouteErrorPage } from '@/pages/NotFoundPage'
import { NewsDetailPage } from '@/pages/NewsDetailPage'
import { NewsPage } from '@/pages/NewsPage'
import { SacramentosPage } from '@/pages/SacramentosPage'
import { VidaParroquialPage } from '@/pages/VidaParroquialPage'

const routes: RouteObject[] = [
  {
    path: '/',
    element: <RootLayout />,
    errorElement: <RouteErrorPage />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'noticias', element: <NewsPage /> },
      { path: 'noticias/:slug', element: <NewsDetailPage /> },
      { path: 'calendario', element: <CalendarPage /> },
      { path: 'vida-parroquial', element: <VidaParroquialPage /> },
      { path: 'vida-parroquial/sacramentos', element: <SacramentosPage /> },
      { path: 'vida-parroquial/grupos-y-pastorales', element: <GruposPage /> },
      { path: 'vida-parroquial/formacion-en-la-fe', element: <FormacionPage /> },
      { path: 'vida-parroquial/galeria-parroquial', element: <GaleriaPage /> },
      { path: 'vida-parroquial/apoya-nuestra-mision', element: <ApoyaPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]

export const router = createBrowserRouter(routes)
