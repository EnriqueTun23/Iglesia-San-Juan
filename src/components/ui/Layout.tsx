import type { ElementType, ReactNode } from 'react'

import { cn } from '@/lib/cn'

export interface ContainerProps {
  as?: ElementType
  className?: string
  children: ReactNode
}

/** Contenedor con el ancho maximo del sitio. */
export function Container({ as: Tag = 'div', className, children }: ContainerProps) {
  return <Tag className={cn('container-page', className)}>{children}</Tag>
}

export interface SectionProps {
  id?: string
  as?: ElementType
  className?: string
  tone?: 'cream' | 'white' | 'soft' | 'deep'
  children: ReactNode
}

const TONES = {
  cream: 'section-cream',
  white: 'section-white',
  soft: 'section-soft',
  deep: 'section-deep text-brand-50',
} as const

/** Bloque de seccion con fondo configurable. */
export function Section({
  id,
  as: Tag = 'section',
  className,
  tone = 'cream',
  children,
}: SectionProps) {
  return (
    <Tag id={id} className={cn('relative isolate overflow-hidden py-16 md:py-24', TONES[tone], className)}>
      {children}
    </Tag>
  )
}

export interface SectionHeadingProps {
  eyebrow?: string
  title: string
  description?: string
  align?: 'left' | 'center'
  className?: string
  invert?: boolean
}

/** Encabezado de seccion con antetitulo y titulo. */
export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
  className,
  invert = false,
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        'flex flex-col gap-4',
        align === 'center' && 'items-center text-center',
        className,
      )}
    >
      {eyebrow ? (
        <span className={cn('eyebrow', invert && 'text-brand-300')}>{eyebrow}</span>
      ) : null}
      <h2
        className={cn(
          'max-w-3xl text-3xl leading-[1.15] font-semibold md:text-4xl lg:text-[2.75rem]',
          invert ? 'text-brand-50' : 'text-ink',
        )}
      >
        {title}
      </h2>
      {description ? (
        <p
          className={cn(
            'max-w-2xl text-base leading-relaxed md:text-lg',
            invert ? 'text-brand-100/80' : 'text-ink-muted',
          )}
        >
          {description}
        </p>
      ) : null}
    </div>
  )
}
