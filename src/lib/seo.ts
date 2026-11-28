import { useEffect } from 'react'

const SITE_NAME = 'Parroquia San Juan Bautista'
const BASE_DESCRIPTION =
  'Sitio de la Parroquia San Juan Bautista en Tekax, Yucatán: calendario de actividades, noticias, sacramentos, grupos y vida parroquial.'

/**
 * Actualiza el titulo y la descripcion del documento segun la ruta.
 * Es una solucion ligera (sin dependencias de SEO) que cubre lo esencial
 * para buscadores y para compartir en redes sociales.
 */
export function usePageMeta(title: string, description?: string) {
  useEffect(() => {
    const clean = title.trim()
    document.title =
      !clean || clean.toLowerCase().includes(SITE_NAME.toLowerCase())
        ? `${SITE_NAME} · Tekax, Yucatán`
        : `${clean} · ${SITE_NAME}`

    setMeta('name', 'description', description ?? BASE_DESCRIPTION)
    setMeta('property', 'og:title', document.title)
    setMeta('property', 'og:description', description ?? BASE_DESCRIPTION)
    setMeta('property', 'og:type', 'website')
    setMeta('property', 'og:site_name', SITE_NAME)
  }, [title, description])
}

function setMeta(key: 'name' | 'property', attribute: string, content: string) {
  let tag = document.head.querySelector<HTMLMetaElement>(`meta[${key}="${attribute}"]`)

  if (!tag) {
    tag = document.createElement('meta')
    tag.setAttribute(key, attribute)
    document.head.appendChild(tag)
  }

  tag.setAttribute('content', content)
}
