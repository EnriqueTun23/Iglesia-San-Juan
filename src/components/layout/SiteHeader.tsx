import { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router'

import { Icon } from '@/components/ui/Icon'
import { useSite } from '@/features/site/useSite'
import { cn } from '@/lib/cn'
import { useUiStore } from '@/stores/uiStore'

export function SiteHeader() {
  const { data: site, isPending } = useSite()
  const open = useUiStore((state) => state.mobileMenuOpen)
  const toggleMobileMenu = useUiStore((state) => state.toggleMobileMenu)
  const closeMobileMenu = useUiStore((state) => state.closeMobileMenu)
  const [scrolled, setScrolled] = useState(false)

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

  const nav = site?.nav ?? []
  const wordmark = site?.logo.wordmark.split('\n') ?? ['PARROQUIA', 'SAN JUAN BAUTISTA']

  return (
    <header
      className={cn(
        'sticky top-0 z-50 border-b transition-all duration-300',
        scrolled
          ? 'border-line bg-cream/92 shadow-[0_1px_0_0_var(--color-line)] backdrop-blur-lg'
          : 'border-transparent bg-cream',
      )}
    >      <div className="container-page flex h-18 items-center justify-between gap-6">
        <Link to="/" className="flex items-center gap-3">
          <img
            src={site?.logo.mark ?? '/img/logo-mark.svg'}
            alt=""
            className="size-9 shrink-0"
            width={36}
            height={36}
          />
          <span className="flex flex-col leading-none">
            <span className="text-[0.6rem] font-semibold tracking-[0.32em] text-brand-600 uppercase">
              {wordmark[0]}
            </span>
            <span className="font-display text-[0.95rem] font-bold tracking-wide whitespace-nowrap text-brand-900 sm:text-base md:text-lg">
              {wordmark[1] ?? 'SAN JUAN BAUTISTA'}
            </span>
            <span className="mt-1 hidden text-[0.6rem] font-medium tracking-[0.28em] text-ink-muted uppercase sm:block">
              {site?.location ?? 'Tekax, Yucatán'}
            </span>
          </span>
          <span className="sr-only">Ir al inicio</span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Navegación principal">
          {nav.map((item) => (
            <NavLink
              key={`${item.to}-${item.label}`}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                cn(
                  'relative rounded-full px-4 py-2 text-sm font-medium transition-colors',
                  isActive
                    ? 'text-brand-800'
                    : 'text-ink-soft hover:bg-brand-50 hover:text-brand-900',
                )
              }
            >
              {({ isActive }) => (
                <>
                  {item.label}
                  {isActive ? (
                    <span className="absolute inset-x-4 -bottom-0.5 h-px bg-brand-500" />
                  ) : null}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            to="/vida-parroquial/apoya-nuestra-mision"
            className="hidden rounded-full bg-brand-900 px-5 py-2.5 text-sm font-semibold text-brand-50 transition-colors hover:bg-brand-800 md:inline-flex"
          >
            Apoya nuestra misión
          </Link>

          <button
            type="button"
            onClick={toggleMobileMenu}
            className="inline-flex size-11 items-center justify-center rounded-full bg-brand-100 text-brand-900 transition-colors hover:bg-brand-200 lg:hidden"
            aria-expanded={open}
            aria-controls="menu-movil"
            aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
          >
            <Icon name={open ? 'x' : 'menu'} className="size-5" />
          </button>
        </div>
      </div>

      {isPending ? <div className="h-px w-full bg-cream-deep" /> : null}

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
            <NavLink
              key={`m-${item.to}-${item.label}`}
              to={item.to}
              end={item.to === '/'}
              onClick={closeMobileMenu}
              className={({ isActive }) =>
                cn(
                  'flex items-center justify-between rounded-xl px-4 py-3.5 font-display text-lg',
                  isActive ? 'bg-brand-100 text-brand-900' : 'text-ink hover:bg-brand-50',
                )
              }
            >
              {item.label}
              <Icon name="arrowRight" className="size-4 text-brand-500" />
            </NavLink>
          ))}
        </nav>

        <Link
          to="/vida-parroquial/apoya-nuestra-mision"
          onClick={closeMobileMenu}
          className="mt-5 flex items-center justify-center rounded-full bg-brand-900 px-5 py-3.5 font-semibold text-brand-50"
        >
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
