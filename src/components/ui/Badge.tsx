import type { ReactNode } from 'react'

import { cn } from '@/lib/cn'

export interface BadgeProps {
  children: ReactNode
  tone?: 'brand' | 'gold' | 'muted' | 'outline' | 'light'
  className?: string
}

const TONES = {
  brand: 'bg-brand-100 text-brand-800',
  gold: 'bg-gold-soft text-gold',
  muted: 'bg-cream-deep text-ink-muted',
  outline: 'border border-line-strong text-ink-soft',
  light: 'bg-white/15 text-brand-50 backdrop-blur-sm',
} as const

/** Etiqueta pequena para categorias y estados. */
export function Badge({ children, tone = 'brand', className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold tracking-wide uppercase',
        TONES[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}
