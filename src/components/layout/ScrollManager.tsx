import { useEffect } from 'react'
import { useLocation } from 'react-router'

/**
 * Restaura el scroll al navegar y desplaza al ancla (#seccion) cuando la URL
 * trae un hash. React Router no lo hace de forma nativa en SPA.
 */
export function ScrollManager() {
  const { pathname, hash, key } = useLocation()

  useEffect(() => {
    if (hash) {
      const target = document.querySelector(hash)
      if (target) {
        // Espera un frame para que el contenido ya este pintado.
        requestAnimationFrame(() => {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' })
        })
        return
      }
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior })
  }, [pathname, hash, key])

  return null
}
