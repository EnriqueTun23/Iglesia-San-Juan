/**
 * Capa de acceso a los archivos JSON editables que viven en /public/data.
 *
 * Los archivos se editan a mano y se serviran estaticamente, asi que:
 *  - no hay backend ni claves de API
 *  - TanStack Query se encarga del cache, revalidacion y estados de carga
 */

export class HttpError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'HttpError'
    this.status = status
  }
}

/** Carpeta base donde viven los JSON. Respeta el `base` de Vite. */
export const DATA_BASE = `${import.meta.env.BASE_URL.replace(/\/$/, '')}/data`

export function dataUrl(file: string) {
  const clean = file.replace(/^\/+/, '')
  return `${DATA_BASE}/${clean}`
}

/**
 * Descarga y parsea un JSON de /public/data con soporte de AbortSignal
 * (lo usa TanStack Query para cancelar peticiones al cambiar de filtro).
 */
export async function fetchData<T>(file: string, signal?: AbortSignal): Promise<T> {
  const url = dataUrl(file)

  const response = await fetch(url, {
    signal,
    headers: { Accept: 'application/json' },
  })

  if (!response.ok) {
    throw new HttpError(
      response.status,
      `No se pudo cargar "${file}" (${response.status}). Revisa que el archivo exista en /public/data.`,
    )
  }

  return (await response.json()) as T
}
