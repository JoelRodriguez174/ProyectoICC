import { useEffect } from 'react'
import MinistryCard from '../components/molecules/MinistryCard'
import useStore from '../store/useStore'
import usePageMeta from '../hooks/usePageMeta'

const MinistrySkeleton = () => (
  <div className="bg-surface rounded-2xl border border-ink/10 overflow-hidden p-5 space-y-4">
    <div className="aspect-[16/10] bg-surface-muted animate-pulse rounded-xl" />
    <div className="h-6 bg-surface-muted animate-pulse rounded w-3/4" />
    <div className="space-y-2">
      <div className="h-4 bg-surface-muted animate-pulse rounded w-full" />
      <div className="h-4 bg-surface-muted animate-pulse rounded w-5/6" />
    </div>
  </div>
)

const Ministerios = () => {
  usePageMeta(
    'Ministerios',
    'Descubrí los ministerios de Iglesia Casa del Alfarero donde podés conectar, servir y crecer.'
  )

  const { ministries, fetchMinistries, isLoadingMinistries } = useStore()

  useEffect(() => {
    fetchMinistries()
  }, [fetchMinistries])

  const getGridClasses = () => {
    if (isLoadingMinistries) {
      return 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8'
    }
    if (ministries.length === 1) {
      return 'grid grid-cols-1 max-w-xl gap-8'
    }
    if (ministries.length === 2) {
      return 'grid grid-cols-1 md:grid-cols-2 gap-8'
    }
    return 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8'
  }

  return (
    <div className="min-h-screen bg-canvas text-ink pt-28 md:pt-32 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-14">
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-ink mb-4">
            Nuestros Ministerios
          </h1>
          <p className="text-base sm:text-lg text-ink-muted leading-relaxed">
            Descubrí las áreas donde podés participar, conocer gente nueva y compartir tus talentos con la iglesia.
          </p>
        </div>

        <div className={getGridClasses()}>
          {isLoadingMinistries ? (
            Array.from({ length: 3 }).map((_, i) => <MinistrySkeleton key={i} />)
          ) : ministries.length === 0 ? (
            <div className="col-span-full text-center py-14 bg-surface rounded-2xl border border-ink/10 p-8 max-w-xl mx-auto">
              <p className="font-bold text-lg text-ink mb-2">No se encontraron ministerios</p>
              <p className="text-ink-muted text-sm">
                Volvé a intentarlo más tarde o escribinos desde la página de contacto.
              </p>
            </div>
          ) : (
            ministries.map((m) => (
              <MinistryCard
                key={m.id}
                slug={m.slug}
                title={m.title}
                description={m.description}
                image={m.image}
              />
            ))
          )}
        </div>
      </div>
    </div>
  )
}

export default Ministerios
