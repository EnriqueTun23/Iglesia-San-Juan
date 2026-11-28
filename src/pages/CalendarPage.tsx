import { PageHeader } from '@/components/layout/PageHeader'
import { ParishCalendar } from '@/components/calendar/ParishCalendar'
import { Container, Section, SectionHeading } from '@/components/ui/Layout'
import { Icon } from '@/components/ui/Icon'
import { ErrorState, LoadingBlock } from '@/components/ui/States'
import { useCalendarIndex } from '@/features/calendar/useCalendar'
import { useSite } from '@/features/site/useSite'
import { usePageMeta } from '@/lib/seo'

export function CalendarPage() {
  usePageMeta(
    'Calendario de actividades',
    'Misas, pláticas, celebraciones y encuentros de la comunidad parroquial de San Juan Bautista.',
  )
  const { data: calendar, isPending, isError, refetch } = useCalendarIndex()
  const { data: site } = useSite()

  return (
    <>
      <PageHeader
        eyebrow="Agenda parroquial"
        title="Calendario de actividades"
        description="Misas, pláticas, celebraciones y encuentros de la comunidad. Selecciona un día para ver el detalle."
        breadcrumbs={[{ label: 'Inicio', to: '/' }, { label: 'Calendario' }]}
      />

      <Container className="py-14 md:py-20">
        {isPending ? <LoadingBlock label="Cargando el calendario…" /> : null}

        {isError ? (
          <ErrorState
            message="No pudimos leer el archivo de eventos. Revisa que /public/data/events.json exista."
            action={
              <button
                type="button"
                onClick={() => void refetch()}
                className="rounded-full bg-brand-900 px-5 py-2.5 text-sm font-semibold text-brand-50"
              >
                Reintentar
              </button>
            }
          />
        ) : null}

        {calendar ? (
          <ParishCalendar events={calendar.events} categories={calendar.categories} />
        ) : null}
      </Container>

      {site?.masses.length ? (
        <Section tone="deep">
          <Container>
            <SectionHeading
              eyebrow="Horarios de misa"
              title="Celebraciones fijas"
              description="Estos horarios se mantienen durante todo el año litúrgico."
              invert
              className="mb-10"
            />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {site.masses.map((mass) => (
                <div
                  key={mass.id}
                  className="rounded-2xl border border-brand-100/15 bg-brand-100/5 p-6"
                >
                  <p className="text-xs font-semibold tracking-[0.18em] text-brand-300 uppercase">
                    {mass.label}
                  </p>
                  <p className="mt-3 font-display text-2xl font-bold text-brand-50">
                    {mass.time}
                  </p>
                  <p className="mt-1 text-sm text-brand-100/70">{mass.days}</p>
                  {mass.note ? (
                    <p className="mt-3 flex items-start gap-2 text-xs text-brand-200/70">
                      <Icon name="sparkles" className="mt-0.5 size-3.5 shrink-0" />
                      {mass.note}
                    </p>
                  ) : null}
                </div>
              ))}
            </div>
          </Container>
        </Section>
      ) : null}
    </>
  )
}
