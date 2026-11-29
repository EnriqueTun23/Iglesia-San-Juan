import { Container, Section, SectionHeading } from '@/components/ui/Layout'
import { Icon } from '@/components/ui/Icon'
import { Reveal } from '@/components/ui/Reveal'
import type { SiteConfig } from '@/types'

/** Bloque de contacto y ubicación, antes del pie de página. */
export function ContactSection({ site }: { site: SiteConfig }) {
  const { contact, officeHours, emergencyNote } = site

  return (
    <Section id="contacto" tone="soft" className="scroll-mt-24">
      <Container>
        <div className="grid gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
          <Reveal>
            <SectionHeading
              eyebrow="Contacto"
              title="Visítanos o escríbenos"
              description="Con gusto te atendemos en la oficina parroquial o por nuestros canales de contacto."
            />

            <ul className="mt-8 space-y-5">
              <li className="flex gap-4">
                <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-100 text-brand-700">
                  <Icon name="mapPin" className="size-5" />
                </span>
                <div>
                  <p className="font-semibold text-ink">
                    {contact.address.street}, {contact.address.city}, {contact.address.state}
                  </p>
                  {contact.address.mapUrl ? (
                    <a
                      href={contact.address.mapUrl}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="link-underline text-sm font-semibold text-brand-800"
                    >
                      Ver en el mapa
                    </a>
                  ) : null}
                </div>
              </li>
              <li className="flex gap-4">
                <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-100 text-brand-700">
                  <Icon name="phone" className="size-5" />
                </span>
                <div>
                  <a
                    href={`tel:${contact.phone}`}
                    className="font-semibold text-ink hover:text-brand-800"
                  >
                    {contact.phoneDisplay ?? contact.phone}
                  </a>
                  {contact.whatsapp ? (
                    <p className="mt-0.5 text-sm text-ink-muted">
                      También por{' '}
                      <a
                        href={`https://wa.me/${contact.whatsapp}`}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="link-underline font-semibold text-brand-800"
                      >
                        WhatsApp
                      </a>
                    </p>
                  ) : null}
                </div>
              </li>
              <li className="flex gap-4">
                <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-100 text-brand-700">
                  <Icon name="mail" className="size-5" />
                </span>
                <a
                  href={`mailto:${contact.email}`}
                  className="self-center font-semibold break-all text-ink hover:text-brand-800"
                >
                  {contact.email}
                </a>
              </li>
            </ul>

            {emergencyNote ? (
              <p className="mt-8 text-sm text-ink-faint italic">{emergencyNote}</p>
            ) : null}
          </Reveal>

          <Reveal delay={120}>
            <div className="surface-card h-full p-7 md:p-9">
              <div className="flex items-center gap-3">
                <span className="inline-flex size-11 items-center justify-center rounded-xl bg-brand-100 text-brand-700">
                  <Icon name="clock" className="size-5" />
                </span>
                <h3 className="font-display text-xl font-semibold text-ink">
                  Horario de la oficina parroquial
                </h3>
              </div>

              <dl className="mt-6 divide-y divide-line">
                {officeHours.map((entry) => (
                  <div key={entry.label} className="py-3.5 first:pt-0 last:pb-0">
                    <dt className="text-sm font-semibold tracking-wide text-brand-800">
                      {entry.label}
                    </dt>
                    <dd className="mt-1 space-y-0.5">
                      {entry.hours.map((line) => (
                        <p key={line} className="text-sm text-ink-muted">
                          {line}
                        </p>
                      ))}
                      {entry.note ? (
                        <p className="text-xs text-ink-faint italic">{entry.note}</p>
                      ) : null}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </Reveal>
        </div>
      </Container>
    </Section>
  )
}
