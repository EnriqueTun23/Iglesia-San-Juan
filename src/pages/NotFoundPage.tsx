import { Link } from 'react-router'

import { Container } from '@/components/ui/Layout'
import { Icon } from '@/components/ui/Icon'

/** 404 */
export function NotFoundPage() {
  return (
    <Container className="flex min-h-[70vh] flex-col items-center justify-center pt-32 pb-20 text-center">
      <span className="font-display text-7xl font-bold text-brand-200">404</span>
      <h1 className="mt-4 font-display text-3xl font-bold text-ink md:text-4xl">
        Esta página no existe
      </h1>
      <p className="mt-4 max-w-md text-ink-muted">
        Puede que el enlace haya cambiado. Vuelve al inicio o explora el calendario de
        actividades.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
        <Link
          to="/"
          className="inline-flex h-12 items-center gap-2 rounded-full bg-brand-900 px-6 text-sm font-semibold text-brand-50 transition-colors hover:bg-brand-800"
        >
          <Icon name="arrowLeft" className="size-4" />
          Ir al inicio
        </Link>
        <Link
          to="/calendario"
          className="inline-flex h-12 items-center gap-2 rounded-full border border-line-strong px-6 text-sm font-semibold text-brand-900 transition-colors hover:bg-brand-50"
        >
          Ver calendario
        </Link>
      </div>
    </Container>
  )
}

/** Error generico de ruta. */
export function RouteErrorPage({
  error,
  reset,
}: {
  error?: unknown
  reset?: () => void
}) {
  const message =
    error instanceof Error ? error.message : 'Ocurrió un error inesperado al cargar la página.'

  return (
    <Container className="flex min-h-[70vh] flex-col items-center justify-center pt-32 pb-20 text-center">
      <span className="inline-flex size-16 items-center justify-center rounded-2xl bg-terracotta-soft text-terracotta">
        <Icon name="x" className="size-7" />
      </span>
      <h1 className="mt-6 font-display text-3xl font-bold text-ink md:text-4xl">
        Algo salió mal
      </h1>
      <p className="mt-4 max-w-md text-ink-muted">{message}</p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
        {reset ? (
          <button
            type="button"
            onClick={reset}
            className="inline-flex h-12 items-center gap-2 rounded-full bg-brand-900 px-6 text-sm font-semibold text-brand-50"
          >
            Intentar de nuevo
          </button>
        ) : null}
        <Link
          to="/"
          className="inline-flex h-12 items-center gap-2 rounded-full border border-line-strong px-6 text-sm font-semibold text-brand-900"
        >
          Ir al inicio
        </Link>
      </div>
    </Container>
  )
}
