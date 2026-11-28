import type { ReactNode } from 'react'

import { AlertCircle, Loader2 } from 'lucide-react'

import { cn } from '@/lib/cn'

/** Estados de carga, error y vacio reutilizables. */
export function Spinner({ className }: { className?: string }) {
  return <Loader2 className={cn('size-5 animate-spin', className)} aria-hidden="true" />
}

export function LoadingBlock({ label = 'Cargando…' }: { label?: string }) {
  return (
    <div
      className="flex flex-col items-center justify-center gap-3 py-20 text-ink-muted"
      role="status"
      aria-live="polite"
    >
      <Spinner className="size-6 text-brand-600" />
      <span className="text-sm">{label}</span>
    </div>
  )
}

export function ErrorState({
  title = 'No pudimos cargar el contenido',
  message,
  action,
}: {
  title?: string
  message?: string
  action?: ReactNode
}) {
  return (
    <div
      className="flex flex-col items-center gap-4 rounded-2xl border border-terracotta/25 bg-terracotta-soft/50 px-6 py-14 text-center"
      role="alert"
    >
      <AlertCircle className="size-7 text-terracotta" aria-hidden="true" />
      <div className="space-y-1">
        <h3 className="font-display text-xl text-ink">{title}</h3>
        {message ? <p className="max-w-md text-sm text-ink-muted">{message}</p> : null}
      </div>
      {action}
    </div>
  )
}

export function EmptyState({
  title = 'Nada por aquí',
  message,
}: {
  title?: string
  message?: string
}) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-line-strong bg-surface/60 px-6 py-16 text-center">
      <h3 className="font-display text-xl text-ink">{title}</h3>
      {message ? <p className="max-w-md text-sm text-ink-muted">{message}</p> : null}
    </div>
  )
}

/** Bloques de esqueleto para mientras llegan los datos. */
export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('animate-pulse rounded-xl bg-cream-deep', className)} />
}
