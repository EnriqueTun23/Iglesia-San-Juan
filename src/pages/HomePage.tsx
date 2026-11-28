import { CalendarPreview } from '@/components/home/CalendarPreview'
import { CommunitySection } from '@/components/home/CommunitySection'
import { CtaSection, ReflectionSection } from '@/components/home/ReflectionSection'
import { FeatureGrid } from '@/components/home/FeatureGrid'
import { Hero } from '@/components/home/Hero'
import { NewsPreview } from '@/components/home/NewsPreview'
import { OfficeHoursSection } from '@/components/home/OfficeHoursSection'
import { QuickAccess } from '@/components/home/QuickAccess'
import { Container, Section, SectionHeading } from '@/components/ui/Layout'
import { Icon } from '@/components/ui/Icon'
import { LoadingBlock } from '@/components/ui/States'
import { useHomeContent } from '@/features/home/useHomeContent'
import { useSite } from '@/features/site/useSite'
import { usePageMeta } from '@/lib/seo'

export function HomePage() {
  usePageMeta(
    'Parroquia San Juan Bautista · Tekax',
    'Caminemos juntos en la vida de la Iglesia: calendario, noticias, sacramentos y vida parroquial de San Juan Bautista, Tekax.',
  )
  const { data: home, isPending, isError } = useHomeContent()
  const { data: site } = useSite()

  if (isPending) {
    return (
      <div className="min-h-[60vh]">
        <LoadingBlock label="Cargando la portada…" />
      </div>
    )
  }

  if (isError || !home) {
    return (
      <Container className="py-24">
        <p className="text-center text-ink-muted">
          No pudimos cargar el contenido de la portada. Recarga la página para intentarlo de nuevo.
        </p>
      </Container>
    )
  }

  return (
    <>
      <Hero slides={home.hero} />
      <QuickAccess items={home.quickAccess} />

      <CommunitySection data={home.community} />

      <OfficeHoursSection hours={site?.officeHours ?? []} magazine={home.magazine} />

      <FeatureGrid
        items={home.highlights}
        eyebrow="Vida parroquial"
        title="Encuentra tu lugar en la comunidad"
      />

      <CalendarPreview />

      <Section tone="white">
        <Container>
          <SectionHeading
            eyebrow={home.parishLife.eyebrow}
            title={home.parishLife.title}
            description={home.parishLife.body}
            className="mb-12"
          />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {home.parishLife.items.map((item, index) => (
              <div
                key={item.id}
                className="group flex flex-col gap-4 rounded-2xl border border-line bg-cream/60 p-7 transition-colors hover:border-brand-300 hover:bg-brand-50/50"
                style={{ transitionDelay: `${index * 60}ms` }}
              >
                <span className="inline-flex size-12 items-center justify-center rounded-xl bg-brand-900 text-brand-50">
                  <Icon name={item.icon} className="size-5" />
                </span>
                <h3 className="font-display text-lg font-semibold text-ink">{item.title}</h3>
                <p className="flex-1 text-sm leading-relaxed text-ink-muted">{item.description}</p>
              </div>
            ))}
          </div>
        </Container>
      </Section>

      <NewsPreview />

      <ReflectionSection data={home.reflection} />

      <CtaSection data={home.cta} />
    </>
  )
}
