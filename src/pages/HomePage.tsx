import { CalendarPreview } from '@/components/home/CalendarPreview'
import { CommunitySection } from '@/components/home/CommunitySection'
import { ContactSection } from '@/components/home/ContactSection'
import { CtaSection, ReflectionSection } from '@/components/home/ReflectionSection'
import { FeatureGrid } from '@/components/home/FeatureGrid'
import { GalleryPreview } from '@/components/home/GalleryPreview'
import { Hero } from '@/components/home/Hero'
import { MassTimes } from '@/components/home/MassTimes'
import { NewsPreview } from '@/components/home/NewsPreview'
import { OfficeHoursSection } from '@/components/home/OfficeHoursSection'
import { QuickAccess } from '@/components/home/QuickAccess'
import { SupportCta } from '@/components/home/SupportCta'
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
      {/* <QuickAccess items={home.quickAccess} /> */}

      <MassTimes masses={site?.masses ?? []} />

      <CommunitySection data={home.community} />

      <OfficeHoursSection hours={site?.officeHours ?? []} magazine={home.magazine} />

      <FeatureGrid
        items={home.highlights}
        eyebrow="Explora"
        title="Encuentra tu lugar en la comunidad"
      />

      <CalendarPreview />

      <ReflectionSection data={home.reflection} />

      <GalleryPreview />

      <Section tone="soft">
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
                className="card-premium group flex flex-col gap-4 p-7"
                style={{ transitionDelay: `${index * 60}ms` }}
              >
                <span className="card-icon inline-flex size-12 items-center justify-center rounded-xl bg-brand-900 text-brand-50">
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

      <SupportCta />

      <CtaSection data={home.cta} />

      {site ? <ContactSection site={site} /> : null}
    </>
  )
}
