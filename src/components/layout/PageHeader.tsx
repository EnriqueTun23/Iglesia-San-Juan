import { Link } from 'react-router'

import { Container } from '@/components/ui/Layout'
import { Icon } from '@/components/ui/Icon'
import { cn } from '@/lib/cn'

export interface PageHeaderProps {
  eyebrow?: string
  title: string
  description?: string
  /** Migas de pan: pares [etiqueta, ruta]. */
  breadcrumbs?: { label: string; to?: string }[]
  image?: string
  className?: string
}

/** Encabezado de las paginas interiores. */
export function PageHeader({
  eyebrow,
  title,
  description,
  breadcrumbs,
  image,
  className,
}: PageHeaderProps) {
  return (
    <header
      className={cn(
        'relative isolate overflow-hidden bg-brand-950 text-brand-50',
        className,
      )}
    >
      {image ? (
        <>
          <img
            src={image}
            alt=""
            className="page-header-image absolute inset-0 size-full object-cover opacity-30"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-brand-950 via-brand-950/80 to-brand-950/60" />
        </>
      ) : (
        <>
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(157,204,125,0.18),transparent_55%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_85%_10%,rgba(157,204,125,0.12),transparent_45%)]" />
        </>
      )}

      <div className="hero-grain absolute inset-0 opacity-25" aria-hidden="true" />
      <Container className="page-header-content relative pt-28 pb-16 md:pt-36 md:pb-24">
        {breadcrumbs?.length ? (
          <nav aria-label="Migas de pan" className="mb-6">
            <ol className="flex flex-wrap items-center gap-2 text-sm text-brand-200/70">
              {breadcrumbs.map((crumb, index) => (
                <li key={`${crumb.label}-${index}`} className="flex items-center gap-2">
                  {index > 0 ? (
                    <Icon name="chevronRight" className="size-3.5 opacity-50" />
                  ) : null}
                  {crumb.to ? (
                    <Link
                      to={crumb.to}
                      className="transition-colors hover:text-brand-100"
                    >
                      {crumb.label}
                    </Link>
                  ) : (
                    <span className="text-brand-100">{crumb.label}</span>
                  )}
                </li>
              ))}
            </ol>
          </nav>
        ) : null}

        {eyebrow ? (
          <span className="text-xs font-semibold tracking-[0.3em] text-gold-400 uppercase">
            {eyebrow}
          </span>
        ) : null}

        <h1 className="mt-4 max-w-4xl font-display text-4xl leading-[1.1] font-bold md:text-5xl lg:text-6xl">
          {title}
        </h1>

        {description ? (
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-brand-100/80 md:text-lg">
            {description}
          </p>
        ) : null}
      </Container>
    </header>
  )
}
