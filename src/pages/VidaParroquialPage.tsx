import { Link } from 'react-router'

import { PageHeader } from '@/components/layout/PageHeader'
import { Container, Section, SectionHeading } from '@/components/ui/Layout'
import { Icon } from '@/components/ui/Icon'
import { Reveal } from '@/components/ui/Reveal'
import { usePageMeta } from '@/lib/seo'

const AREAS = [
  {
    id: 'sacramentos',
    title: 'Sacramentos',
    description: 'Bautismo, Confirmación, Eucaristía, Matrimonio y Unción de los enfermos.',
    to: '/vida-parroquial/sacramentos',
    icon: 'sparkles',
  },
  {
    id: 'grupos',
    title: 'Grupos y pastorales',
    description: 'Comunidades donde orar, formarse y servir dentro de la parroquia.',
    to: '/vida-parroquial/grupos-y-pastorales',
    icon: 'users',
  },
  {
    id: 'formacion',
    title: 'Formación en la fe',
    description: 'Materiales, catequesis y recursos para seguir creciendo.',
    to: '/vida-parroquial/formacion-en-la-fe',
    icon: 'book',
  },
  {
    id: 'galeria',
    title: 'Galería parroquial',
    description: 'Fotos y momentos de la vida de nuestra comunidad.',
    to: '/vida-parroquial/galeria-parroquial',
    icon: 'image',
  },
  {
    id: 'apoyo',
    title: 'Apoya nuestra misión',
    description: 'Formas concretas de ayudar con tiempo, víveres o recursos.',
    to: '/vida-parroquial/apoya-nuestra-mision',
    icon: 'heart',
  },
]

export function VidaParroquialPage() {
  usePageMeta(
    'Vida parroquial',
    'Sacramentos, grupos, formación, galería y formas de apoyar la misión de la parroquia.',
  )
  return (
    <>
      <PageHeader
        eyebrow="Vida parroquial"
        title="Una comunidad que ora, sirve y acompaña"
        description="Cada ministerio y cada grupo existen para que cada persona encuentre su manera de servir. Explora las opciones y únete a la que mejor vaya contigo."
        breadcrumbs={[{ label: 'Inicio', to: '/' }, { label: 'Vida parroquial' }]}
      />

      <Section>
        <Container>
          <SectionHeading
            eyebrow="Explora"
            title="¿En qué te puedes Involucrar?"
            description="Todo empieza por conocer lo que la parroquia ofrece y elegir dónde quieres servir."
            className="mb-12"
          />

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {AREAS.map((area, index) => (
              <Reveal key={area.id} delay={index * 70}>
                <Link
                  to={area.to}
                  className="group flex h-full flex-col gap-4 rounded-2xl border border-line bg-surface p-7 transition-all duration-300 hover:-translate-y-1 hover:border-brand-300 hover:shadow-lift"
                >
                  <span className="inline-flex size-13 items-center justify-center rounded-2xl bg-brand-100 text-brand-700 transition-colors group-hover:bg-brand-900 group-hover:text-brand-50">
                    <Icon name={area.icon} className="size-6" />
                  </span>
                  <h3 className="font-display text-xl font-semibold text-ink">{area.title}</h3>
                  <p className="flex-1 text-sm leading-relaxed text-ink-muted">
                    {area.description}
                  </p>
                  <span className="inline-flex items-center gap-2 text-sm font-semibold text-brand-700">
                    Conocer más
                    <Icon
                      name="arrowRight"
                      className="size-4 transition-transform duration-300 group-hover:translate-x-1"
                    />
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        </Container>
      </Section>
    </>
  )
}
