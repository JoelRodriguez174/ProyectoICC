import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, Play, Clock } from 'lucide-react'
import useStore from '../store/useStore'
import useScrollReveal from '../hooks/useScrollReveal'
import usePageMeta from '../hooks/usePageMeta'
import { sanitizeVideoEmbedUrl, sanitizeImageUrl } from '../utils/urlSanitizer'

const DEFAULT_THUMBNAIL =
  'https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&fm=webp&q=80&w=1000'

const MinistryDetail = () => {
  const { slug } = useParams()
  const { ministries, fetchMinistries, isLoadingMinistries, hasFetchedMinistries } = useStore()

  useEffect(() => {
    fetchMinistries()
  }, [fetchMinistries])

  const ministry = ministries.find((m) => m.slug === slug)
  usePageMeta(ministry?.title || 'Ministerio', ministry?.description)

  const [activeVideoUrl, setActiveVideoUrl] = useState('')
  const [activeVideoTitle, setActiveVideoTitle] = useState('')

  useScrollReveal([ministry?.id, activeVideoUrl])

  const allVideos = ministry
    ? [
        ...(ministry.featuredVideo
          ? [
              {
                id: 'featured',
                title: `Video Destacado - ${ministry.title}`,
                videoUrl: ministry.featuredVideo,
                duration: 'Principal',
                thumbnail: ministry.image,
                isFeatured: true,
              },
            ]
          : []),
        ...(ministry.galleryVideos || []),
      ]
    : []

  useEffect(() => {
    if (ministry) {
      const initialVideo = ministry.featuredVideo || ministry.galleryVideos?.[0]?.videoUrl || ''
      const initialTitle = ministry.featuredVideo
        ? `Video Destacado - ${ministry.title}`
        : ministry.galleryVideos?.[0]?.title || ministry.title
      setActiveVideoUrl(initialVideo)
      setActiveVideoTitle(initialTitle)
    }
  }, [ministry])

  if (isLoadingMinistries || !hasFetchedMinistries) {
    return (
      <div className="min-h-screen bg-canvas flex flex-col items-center justify-center text-ink p-6 pt-28">
        <div className="animate-pulse text-sm font-semibold text-ink-muted">
          Cargando ministerio...
        </div>
      </div>
    )
  }

  if (!ministry) {
    return (
      <div className="min-h-screen bg-canvas flex flex-col items-center justify-center text-ink p-6 pt-28 text-center">
        <h2 className="text-3xl font-bold tracking-tight mb-4">Ministerio no encontrado</h2>
        <Link to="/ministerios" className="btn-outline-dark">
          <ArrowLeft size={16} strokeWidth={1.75} /> Volver a Ministerios
        </Link>
      </div>
    )
  }

  const safeBgImage = sanitizeImageUrl(ministry.image, DEFAULT_THUMBNAIL)
  const safeIframeSrc = sanitizeVideoEmbedUrl(activeVideoUrl)

  return (
    <div className="min-h-screen bg-canvas text-ink pt-28 md:pt-32 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <Link
            to="/ministerios"
            className="inline-flex items-center gap-2 text-sm font-semibold text-ink-muted hover:text-accent transition-colors"
          >
            <ArrowLeft size={15} strokeWidth={2} /> Volver a Ministerios
          </Link>
        </div>

        <div className="max-w-3xl mb-10 reveal">
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-ink leading-[1.06] mb-4">
            {ministry.title}
          </h1>
          <p className="text-base sm:text-lg text-ink-muted leading-relaxed">
            {ministry.description}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start reveal">
          {/* Reproductor Principal */}
          <div className="lg:col-span-8">
            <div className="bg-surface rounded-2xl border border-ink/10 shadow-sm overflow-hidden">
              <div className="relative aspect-video w-full overflow-hidden bg-black flex items-center justify-center">
                {safeIframeSrc ? (
                  <iframe
                    src={safeIframeSrc}
                    title={activeVideoTitle}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allowFullScreen
                    className="absolute inset-0 w-full h-full"
                  />
                ) : (
                  <div className="p-6 text-center text-white/75 text-sm font-medium">
                    Video no disponible o enlace no admitido
                  </div>
                )}
              </div>

              <div className="p-5 flex flex-wrap justify-between items-center gap-4">
                <div className="min-w-0 flex-1">
                  <span className="text-xs font-semibold text-accent">
                    {activeVideoUrl === ministry.featuredVideo ? 'Video destacado' : 'Reproduciendo ahora'}
                  </span>
                  <h3 className="text-base sm:text-lg font-bold text-ink mt-0.5 truncate">
                    {activeVideoTitle}
                  </h3>
                </div>
                {ministry.featuredVideo && activeVideoUrl !== ministry.featuredVideo && (
                  <button
                    type="button"
                    onClick={() => {
                      setActiveVideoUrl(ministry.featuredVideo)
                      setActiveVideoTitle(`Video Destacado - ${ministry.title}`)
                    }}
                    className="btn-outline-dark py-2 px-4 text-xs"
                  >
                    Volver al destacado
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Lista de Videos */}
          <aside className="lg:col-span-4 bg-surface rounded-2xl border border-ink/10 p-5 shadow-sm">
            <h2 className="text-base font-bold text-ink mb-4 pb-3 border-b border-ink/10">
              Lista de Videos ({allVideos.length})
            </h2>
            <div className="flex flex-col gap-3 overflow-y-auto pr-1 max-h-[380px] lg:max-h-[440px]">
              {allVideos.map((video) => {
                const isActive = activeVideoUrl === video.videoUrl
                const safeThumb = sanitizeImageUrl(video.thumbnail, safeBgImage)
                return (
                  <button
                    type="button"
                    key={video.id}
                    onClick={() => {
                      setActiveVideoUrl(video.videoUrl)
                      setActiveVideoTitle(video.title)
                      if (window.innerWidth < 1024) {
                        window.scrollTo({ top: 220, behavior: 'smooth' })
                      }
                    }}
                    className={`group text-left w-full rounded-xl border p-2.5 flex gap-3 transition-all ${
                      isActive
                        ? 'border-accent bg-accent-soft/50'
                        : 'border-ink/10 bg-canvas hover:border-ink/30'
                    }`}
                  >
                    <div className="relative w-24 aspect-[16/10] rounded-lg overflow-hidden bg-black flex-shrink-0">
                      <img
                        src={safeThumb}
                        alt={video.title}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-black/25 flex items-center justify-center">
                        <span className="p-1.5 bg-white/90 rounded-full text-black">
                          <Play size={10} className="fill-black" />
                        </span>
                      </div>
                    </div>
                    <div className="flex flex-col justify-between flex-1 min-w-0 py-0.5">
                      <h3 className="text-xs font-bold text-ink leading-snug line-clamp-2">
                        {video.title}
                      </h3>
                      <div className="flex items-center gap-1 text-[11px] text-ink-muted font-medium">
                        <Clock size={11} strokeWidth={1.75} /> {video.duration}
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}

export default MinistryDetail
