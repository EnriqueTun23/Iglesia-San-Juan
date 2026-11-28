import { PageHeader } from '@/components/layout/PageHeader'
import { NewsList } from '@/components/news/NewsList'
import { Container } from '@/components/ui/Layout'
import { ErrorState, LoadingBlock } from '@/components/ui/States'
import { useNewsIndex } from '@/features/news/useNews'
import { usePageMeta } from '@/lib/seo'

export function NewsPage() {
  usePageMeta(
    'Noticias y avisos',
    'Anuncios, celebraciones, formación y momentos de fe de la Parroquia San Juan Bautista de Tekax.',
  )
  const { data, isPending, isError, refetch } = useNewsIndex()

  return (
    <>
      <PageHeader
        eyebrow="Noticias y avisos"
        title="Lo que vive nuestra parroquia"
        description="Anuncios, celebraciones, formación y momentos de fe que queremos compartir con tu familia."
        breadcrumbs={[{ label: 'Inicio', to: '/' }, { label: 'Noticias' }]}
      />

      <Container className="py-16 md:py-20">
        {isPending ? <LoadingBlock label="Cargando noticias…" /> : null}

        {isError ? (
          <ErrorState
            message="No pudimos leer el archivo de noticias. Revisa que /public/data/news.json exista."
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

        {data ? <NewsList items={data.items} categories={data.categories} /> : null}
      </Container>
    </>
  )
}
