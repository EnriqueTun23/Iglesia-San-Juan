import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router'

import { Icon } from '@/components/ui/Icon'
import { useSite } from '@/features/site/useSite'
import { cn } from '@/lib/cn'
import { useUiStore } from '@/stores/uiStore'
import type { NavLink } from '@/types'

export function SiteHeader() {
  const { data: site, isPending } = useSite()
  const open = useUiStore((state) => state.mobileMenuOpen)
  const toggleMobileMenu = useUiStore((state) => state.toggleMobileMenu)
  const closeMobileMenu = useUiStore((state) => state.closeMobileMenu)
  const [scrolled, setScrolled] = useState(false)
  /** `to` del menu de escritorio desplegado, o null. */
  const [openMenu, setOpenMenu] = useState<string | null>(null)
  const location = useLocation()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  useEffect(() => {
    if (!openMenu) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpenMenu(null)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [openMenu])

  /** Cabecera opaca: al bajar la pagina o con el menu movil abierto. */
  const solid = scrolled || open

  const nav = site?.nav ?? []
  const wordmark = site?.logo.wordmark.split('\n') ?? ['PARROQUIA', 'SAN JUAN BAUTISTA']

  /** Un solo enlace activo a la vez: compara ruta y, si aplica, el ancla (#). */
  const isLinkActive = (to: string) => {
    const [path, hash] = to.split('#')
    const normalizedPath = path || '/'
    if (hash) return location.pathname === normalizedPath && location.hash === `#${hash}`
    if (normalizedPath === '/') return location.pathname === '/' && !location.hash
    return location.pathname === normalizedPath || location.pathname.startsWith(`${normalizedPath}/`)
  }

  /** Un padre tambien se enciende cuando lo esta alguno de sus hijos. */
  const isNavItemActive = (item: NavLink) =>
    isLinkActive(item.to) || (item.children?.some((child) => isLinkActive(child.to)) ?? false)

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color,box-shadow] duration-300',
        solid
          ? 'border-line bg-cream/92 shadow-soft backdrop-blur-lg'
          : 'border-white/10 bg-brand-950/75 backdrop-blur-md',
      )}
    >
      <div className="container-page flex h-18 items-center justify-between gap-6">
        <Link to="/" className="flex items-center gap-3" onClick={closeMobileMenu}>
          <img
            src={site?.logo.mark ?? '/img/logo-mark.svg'}
            alt=""
            className={cn('size-9 shrink-0 transition-[filter] duration-300', !solid && 'brightness-0 invert')}
            width={36}
            height={36}
          />
          <span className="flex flex-col leading-none">
            <span
              className={cn(
                'text-[0.6rem] font-semibold tracking-[0.32em] uppercase transition-colors duration-300',
                solid ? 'text-brand-600' : 'text-gold-400',
              )}
            >
              {wordmark[0]}
            </span>
            <span
              className={cn(
                'font-display text-[0.95rem] font-bold tracking-wide whitespace-nowrap transition-colors duration-300 sm:text-base md:text-lg',
                solid ? 'text-brand-900' : 'text-brand-50',
              )}
            >
              {wordmark[1] ?? 'SAN JUAN BAUTISTA'}
            </span>
            <span
              className={cn(
                'mt-1 hidden text-[0.6rem] font-medium tracking-[0.28em] uppercase transition-colors duration-300 sm:block',
                solid ? 'text-ink-muted' : 'text-brand-100/70',
              )}
            >
              {site?.location ?? 'Tekax, Yucatán'}
            </span>
          </span>
          <span className="sr-only">Ir al inicio</span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Navegación principal">
          {nav.map((item) => {
            const active = isNavItemActive(item)
            const hasChildren = Boolean(item.children?.length)
            const expanded = hasChildren && openMenu === item.to

            return (
              <div
                key={`${item.to}-${item.label}`}
                className="relative"
                onMouseEnter={() => hasChildren && setOpenMenu(item.to)}
                onMouseLeave={() => hasChildren && setOpenMenu(null)}
                onFocus={() => hasChildren && setOpenMenu(item.to)}
                onBlur={(event) => {
                  if (!event.currentTarget.contains(event.relatedTarget)) setOpenMenu(null)
                }}
              >
                <Link
                  to={item.to}
                  onClick={() => setOpenMenu(null)}
                  aria-current={active ? 'page' : undefined}
                  aria-haspopup={hasChildren ? 'true' : undefined}
                  aria-expanded={hasChildren ? expanded : undefined}
                  className={cn(
                    'group relative inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-medium whitespace-nowrap transition-colors xl:px-4',
                    solid
                      ? active
                        ? 'text-gold'
                        : 'text-ink-soft hover:bg-brand-50 hover:text-brand-900'
                      : active
                        ? 'text-gold-400'
                        : 'text-brand-100/85 hover:bg-white/10 hover:text-white',
                  )}
                >
                  {item.label}
                  {hasChildren ? (
                    <Icon
                      name="chevronDown"
                      className={cn('size-3.5 transition-transform duration-300', expanded && 'rotate-180')}
                    />
                  ) : null}
                  <span
                    aria-hidden="true"
                    className={cn(
                      'absolute inset-x-4 -bottom-0.5 h-px origin-center scale-x-0 transition-transform duration-300 ease-out',
                      solid ? 'bg-gold' : 'bg-gold-400',
                      active ? 'scale-x-100' : 'group-hover:scale-x-100',
                    )}
                  />
                </Link>

                {hasChildren ? (
                  <div
                    className={cn(
                      'absolute top-full left-0 w-80 pt-3 transition-[opacity,transform] duration-200',
                      expanded
                        ? 'pointer-events-auto translate-y-0 opacity-100'
                        : 'pointer-events-none -translate-y-1 opacity-0',
                    )}
                  >
                    <div className="surface-card overflow-hidden p-2 shadow-lift">
                      {item.children?.map((child) => (
                        <Link
                          key={`${child.to}-${child.label}`}
                          to={child.to}
                          onClick={() => setOpenMenu(null)}
                          tabIndex={expanded ? undefined : -1}
                          aria-current={isLinkActive(child.to) ? 'page' : undefined}
                          className={cn(
                            'flex items-start gap-3 rounded-xl px-3 py-2.5 transition-colors',
                            isLinkActive(child.to) ? 'bg-brand-50' : 'hover:bg-brand-50',
                          )}
                        >
                          {child.icon ? (
                            <span className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-gold-soft text-gold">
                              <Icon name={child.icon} className="size-4" />
                            </span>
                          ) : null}
                          <span className="min-w-0">
                            <span className="block font-display text-sm font-semibold text-ink">
                              {child.label}
                            </span>
                            {child.description ? (
                              <span className="mt-0.5 block text-xs leading-snug text-ink-muted">
                                {child.description}
                              </span>
                            ) : null}
                          </span>
                        </Link>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>
            )
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            to="/vida-parroquial/apoya-nuestra-mision"
            className="hidden items-center gap-2 rounded-full bg-gold-400 px-5 py-2.5 text-sm font-semibold whitespace-nowrap text-brand-950 transition-colors hover:bg-gold-300 md:inline-flex"
          >
            <Icon name="heart" className="size-4" />
            Apoya nuestra misión
          </Link>

          <button
            type="button"
            onClick={toggleMobileMenu}
            className={cn(
              'inline-flex size-11 items-center justify-center rounded-full transition-colors lg:hidden',
              solid
                ? 'bg-brand-100 text-brand-900 hover:bg-brand-200'
                : 'border border-white/20 bg-white/10 text-white hover:bg-white/20',
            )}
            aria-expanded={open}
            aria-controls="menu-movil"
            aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
          >
            <Icon name={open ? 'x' : 'menu'} className="size-5" />
          </button>
        </div>
      </div>

      {isPending ? (
        <div className={cn('h-px w-full', solid ? 'bg-cream-deep' : 'bg-white/10')} />
      ) : null}

      {/* Menu movil */}
      <div
        id="menu-movil"
        className={cn(
          'absolute inset-x-0 top-full z-40 max-h-[calc(100dvh-4.5rem)] overflow-y-auto',
          'border-b border-line bg-cream px-5 py-6 shadow-lift lg:hidden',
          open ? 'animate-fade-in' : 'pointer-events-none hidden',
        )}
      >
        <nav className="flex flex-col gap-1" aria-label="Navegación móvil">
          {nav.map((item) => (
            <div key={`m-${item.to}-${item.label}`}>
              <Link
                to={item.to}
                onClick={closeMobileMenu}
                aria-current={isNavItemActive(item) ? 'page' : undefined}
                className={cn(
                  'flex items-center justify-between rounded-xl px-4 py-3.5 font-display text-lg',
                  isNavItemActive(item) ? 'bg-brand-100 text-brand-900' : 'text-ink hover:bg-brand-50',
                )}
              >
                {item.label}
                <Icon name="arrowRight" className="size-4 text-gold" />
              </Link>

              {item.children?.length ? (
                <div className="mt-1 mb-2 ml-4 flex flex-col border-l border-line pl-3">
                  {item.children.map((child) => (
                    <Link
                      key={`m-${child.to}-${child.label}`}
                      to={child.to}
                      onClick={closeMobileMenu}
                      aria-current={isLinkActive(child.to) ? 'page' : undefined}
                      className={cn(
                        'flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm',
                        isLinkActive(child.to) ? 'text-brand-900' : 'text-ink-soft hover:bg-brand-50',
                      )}
                    >
                      {child.icon ? <Icon name={child.icon} className="size-4 text-gold" /> : null}
                      {child.label}
                    </Link>
                  ))}
                </div>
              ) : null}
            </div>
          ))}
        </nav>

        <Link
          to="/vida-parroquial/apoya-nuestra-mision"
          onClick={closeMobileMenu}
          className="mt-5 flex items-center justify-center gap-2 rounded-full bg-gold-400 px-5 py-3.5 font-semibold text-brand-950"
        >
          <Icon name="heart" className="size-4" />
          Apoya nuestra misión
        </Link>

        {site ? (
          <div className="mt-6 space-y-1 border-t border-line pt-5 text-sm text-ink-muted">
            <a
              href={`tel:${site.contact.phone}`}
              className="flex items-center gap-2 py-1 hover:text-brand-800"
            >
              <Icon name="phone" className="size-4 text-brand-500" />
              {site.contact.phoneDisplay ?? site.contact.phone}
            </a>
            <a
              href={`mailto:${site.contact.email}`}
              className="flex items-center gap-2 py-1 break-all hover:text-brand-800"
            >
              <Icon name="mail" className="size-4 text-brand-500" />
              {site.contact.email}
            </a>
          </div>
        ) : null}
      </div>
    </header>
  )
}
