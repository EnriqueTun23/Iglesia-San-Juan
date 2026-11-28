import { Link } from 'react-router'

import { Container } from '@/components/ui/Layout'
import { Icon } from '@/components/ui/Icon'
import { useSite } from '@/features/site/useSite'

export function SiteFooter() {
  const { data: site } = useSite()

  if (!site) return null

  const year = new Date().getFullYear()

  return (
    <footer className="bg-brand-950 text-brand-100">
      <Container className="py-16 md:py-20">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          {/* Identidad */}
          <div className="space-y-5">
            <Link to="/" className="flex items-center gap-3">
              <img src={site.logo.mark} alt="" className="size-10 invert" width={40} height={40} />
              <span className="flex flex-col leading-none">
                <span className="text-[0.6rem] font-semibold tracking-[0.32em] text-brand-300 uppercase">
                  {site.logo.wordmark.split('\n')[0]}
                </span>
                <span className="font-display text-lg font-bold text-brand-50">
                  {site.logo.wordmark.split('\n')[1] ?? 'SAN JUAN BAUTISTA'}
                </span>
              </span>
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-brand-100/70">
              {site.tagline}
            </p>
            <div className="flex items-center gap-2">
              {site.social.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label={social.label}
                  className="inline-flex size-10 items-center justify-center rounded-full border border-brand-100/15 text-brand-100/80 transition-colors hover:border-brand-300/50 hover:bg-brand-100/10 hover:text-brand-100"
                >
                  <Icon name={social.icon} className="size-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Enlaces */}
          {site.footerNav.map((group) => (
            <nav key={group.title} aria-label={group.title}>
              <h2 className="text-xs font-semibold tracking-[0.22em] text-brand-300 uppercase">
                {group.title}
              </h2>
              <ul className="mt-5 space-y-3">
                {group.links.map((link) => (
                  <li key={`${link.to}-${link.label}`}>
                    <Link
                      to={link.to}
                      className="text-sm text-brand-100/75 transition-colors hover:text-brand-100"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          {/* Contacto */}
          <div>
            <h2 className="text-xs font-semibold tracking-[0.22em] text-brand-300 uppercase">
              Visítanos
            </h2>
            <address className="mt-5 space-y-4 text-sm text-brand-100/75 not-italic">
              <p className="flex gap-3">
                <Icon name="mapPin" className="mt-0.5 size-4 shrink-0 text-brand-400" />
                <span>
                  {site.contact.address.street}
                  <br />
                  {site.contact.address.city}, {site.contact.address.state}
                  <br />
                  {site.contact.address.postalCode}
                </span>
              </p>
              <p className="flex gap-3">
                <Icon name="phone" className="mt-0.5 size-4 shrink-0 text-brand-400" />
                <a
                  href={`tel:${site.contact.phone}`}
                  className="transition-colors hover:text-brand-100"
                >
                  {site.contact.phoneDisplay ?? site.contact.phone}
                </a>
              </p>
              <p className="flex gap-3">
                <Icon name="mail" className="mt-0.5 size-4 shrink-0 text-brand-400" />
                <a
                  href={`mailto:${site.contact.email}`}
                  className="break-all transition-colors hover:text-brand-100"
                >
                  {site.contact.email}
                </a>
              </p>
            </address>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-brand-100/10 pt-8 text-sm text-brand-100/55 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {site.copyright}. {site.footerNote}
          </p>
          <p>{site.emergencyNote}</p>
        </div>
      </Container>
    </footer>
  )
}
