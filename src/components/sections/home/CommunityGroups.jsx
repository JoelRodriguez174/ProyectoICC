import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ChevronLeft, ChevronRight, Calendar } from 'lucide-react'
import useStore from '../../../store/useStore'
import { getUpcomingSpecialEvents, formatEventDate } from '../../../utils/calendarHelpers'
import { sanitizeImageUrl } from '../../../utils/urlSanitizer'
import EventDetailModal from '../../molecules/EventDetailModal'

const DEFAULT_EVENT_IMG =
  'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&fm=webp&q=80&w=1200'

const BASE_COMMUNITY_SLIDES = [
  {
    id: 'base-grupos',
    kind: 'link',
    badge: 'Comunidad',
    title: 'Grupos Pequeños',
    description:
      'La vida se vive mejor juntos. Encontrá un grupo donde puedas conocer personas, estudiar la Biblia y compartir tu camino.',
    image:
      'https://images.unsplash.com/photo-1543807535-eceef0bc6599?auto=format&fit=crop&fm=webp&q=80&w=1200',
    ctaLabel: 'Explorar ministerios',
    to: '/ministerios',
  },
  {
    id: 'base-jovenes',
    kind: 'link',
    badge: 'Jóvenes',
    title: 'Reuniones de Jóvenes',
    description:
      'Encuentros dinámicos para jóvenes con música, comida, juegos y amistades reales cada semana.',
    image:
      'https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&fm=webp&q=80&w=1200',
    ctaLabel: 'Ver próximas fechas',
    to: '/calendario',
  },
]

const CommunityGroups = () => {
  const { events, fetchEvents, ministries, fetchMinistries } = useStore()
  const trackRef = useRef(null)
  const [activeIndex, setActiveIndex] = useState(0)
  const [selectedEvent, setSelectedEvent] = useState(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  useEffect(() => {
    fetchEvents()
    fetchMinistries()
  }, [fetchEvents, fetchMinistries])

  const slides = useMemo(() => {
    const upcoming = getUpcomingSpecialEvents(events, 6)

    const eventSlides = upcoming.map((ev) => {
      const startLabel = formatEventDate(ev.start_date)
      const endLabel =
        ev.end_date && ev.end_date !== ev.start_date ? ` al ${formatEventDate(ev.end_date)}` : ''
      return {
        id: `event-${ev.id}`,
        kind: 'event',
        badge: ev.category ? ev.category : 'Evento especial',
        dateLabel: `${startLabel}${endLabel}`,
        title: ev.title,
        description:
          ev.description ||
          `Te esperamos en ${ev.location || '3 de Febrero 660, Villa Mercedes'} para compartir este encuentro especial.`,
        image: sanitizeImageUrl(ev.image || ev.bg_image, DEFAULT_EVENT_IMG),
        ctaLabel: 'Ver detalles del evento',
        event: ev,
      }
    })

    const ministrySlides = (ministries || []).slice(0, 4).map((m) => ({
      id: `ministry-${m.id}`,
      kind: 'link',
      badge: 'Ministerio',
      title: m.title,
      description: m.description,
      image: sanitizeImageUrl(m.image, DEFAULT_EVENT_IMG),
      ctaLabel: 'Conocer ministerio',
      to: `/ministerios/${m.slug}`,
    }))

    return [...BASE_COMMUNITY_SLIDES, ...eventSlides, ...ministrySlides]
  }, [events, ministries])

  const scrollToSlide = (targetIndex) => {
    const track = trackRef.current
    if (!track || slides.length === 0) return

    const wrapped = (targetIndex + slides.length) % slides.length
    const cards = track.querySelectorAll('[data-carousel-card]')
    const card = cards[wrapped]
    if (card) {
      track.scrollTo({
        left: card.offsetLeft,
        behavior: 'smooth',
      })
      setActiveIndex(wrapped)
    }
  }

  const handlePrev = () => scrollToSlide(activeIndex - 1)
  const handleNext = () => scrollToSlide(activeIndex + 1)

  const handleTrackScroll = () => {
    const track = trackRef.current
    if (!track) return
    const width = track.clientWidth
    if (!width) return
    const nextIdx = Math.round(track.scrollLeft / width)
    const clamped = Math.max(0, Math.min(slides.length - 1, nextIdx))
    setActiveIndex((prev) => (prev === clamped ? prev : clamped))
  }

  return (
    <>
      <section className="py-20 md:py-28 bg-canvas">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-10 reveal">
            <div className="max-w-xl">
              <h2 className="text-3xl sm:text-4xl font-bold text-ink tracking-tight mb-3">
                Comunidad y reuniones especiales
              </h2>
              <p className="text-base text-ink-muted leading-relaxed">
                Usá las flechas para recorrer nuestros grupos, ministerios y próximos encuentros especiales.
              </p>
            </div>

            {/* Controles en móvil/tablet y contador de slide */}
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold tabular-nums text-ink-muted">
                {activeIndex + 1} / {slides.length}
              </span>
              <div className="flex md:hidden items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Anterior reunión o ministerio"
                  className="w-11 h-11 rounded-full bg-surface border border-ink/15 text-ink hover:bg-ink hover:text-surface transition-colors flex items-center justify-center shadow-sm"
                >
                  <ChevronLeft size={20} strokeWidth={2} />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Siguiente reunión o ministerio"
                  className="w-11 h-11 rounded-full bg-surface border border-ink/15 text-ink hover:bg-ink hover:text-surface transition-colors flex items-center justify-center shadow-sm"
                >
                  <ChevronRight size={20} strokeWidth={2} />
                </button>
              </div>
            </div>
          </div>

          {/* Slider de 1 tarjeta a la vez con flechas laterales */}
          <div className="relative reveal">
            {/* Flecha Izquierda */}
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Deslizar hacia la izquierda"
              className="hidden md:flex absolute -left-5 lg:-left-6 top-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full bg-surface text-ink border border-ink/15 shadow-lg hover:bg-ink hover:text-surface active:scale-95 transition-all items-center justify-center"
            >
              <ChevronLeft size={22} strokeWidth={2} />
            </button>

            {/* Track horizontal: 1 slide = 100% del ancho */}
            <div
              ref={trackRef}
              onScroll={handleTrackScroll}
              role="region"
              aria-roledescription="carrusel"
              aria-label="Reuniones especiales y ministerios"
              className="flex overflow-x-auto snap-x snap-mandatory scroll-smooth rounded-2xl [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {slides.map((slide) => (
                <article
                  key={slide.id}
                  data-carousel-card
                  className="snap-start flex-shrink-0 w-full bg-surface rounded-2xl border border-ink/10 overflow-hidden shadow-sm grid grid-cols-1 lg:grid-cols-12"
                >
                  {/* Fotografía a color */}
                  <div className="lg:col-span-6 aspect-[16/10] lg:aspect-auto lg:min-h-[380px] overflow-hidden bg-surface-muted">
                    <img
                      src={slide.image}
                      alt={slide.title}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Contenido editorial */}
                  <div className="lg:col-span-6 p-7 sm:p-10 lg:p-12 flex flex-col justify-center space-y-5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span
                        className={`inline-flex items-center rounded-full px-3.5 py-1 text-xs font-semibold capitalize ${
                          slide.kind === 'event'
                            ? 'bg-accent text-white'
                            : 'bg-surface-muted text-ink'
                        }`}
                      >
                        {slide.badge}
                      </span>
                      {slide.dateLabel && (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent">
                          <Calendar size={14} strokeWidth={1.75} />
                          {slide.dateLabel}
                        </span>
                      )}
                    </div>

                    <h3 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-ink leading-tight">
                      {slide.title}
                    </h3>

                    <p className="text-sm sm:text-base text-ink-muted leading-relaxed max-w-lg">
                      {slide.description}
                    </p>

                    <div className="pt-2">
                      {slide.kind === 'event' ? (
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedEvent(slide.event)
                            setIsModalOpen(true)
                          }}
                          className="btn-primary w-fit"
                        >
                          {slide.ctaLabel} <ArrowRight size={15} strokeWidth={2} />
                        </button>
                      ) : (
                        <Link to={slide.to} className="btn-outline-dark w-fit">
                          {slide.ctaLabel} <ArrowRight size={15} strokeWidth={2} />
                        </Link>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {/* Flecha Derecha */}
            <button
              type="button"
              onClick={handleNext}
              aria-label="Deslizar hacia la derecha"
              className="hidden md:flex absolute -right-5 lg:-right-6 top-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full bg-surface text-ink border border-ink/15 shadow-lg hover:bg-ink hover:text-surface active:scale-95 transition-all items-center justify-center"
            >
              <ChevronRight size={22} strokeWidth={2} />
            </button>
          </div>

          {/* Indicadores de posición */}
          {slides.length > 1 && (
            <div className="flex items-center justify-center gap-2 mt-6">
              {slides.map((slide, idx) => {
                const isCurrent = idx === activeIndex
                return (
                  <button
                    key={`dot-${slide.id}`}
                    type="button"
                    onClick={() => scrollToSlide(idx)}
                    aria-label={`Ir a la tarjeta ${idx + 1}: ${slide.title}`}
                    aria-current={isCurrent ? 'true' : undefined}
                    className={`h-2 rounded-full transition-all duration-300 ${
                      isCurrent ? 'w-8 bg-accent' : 'w-2 bg-ink/20 hover:bg-ink/40'
                    }`}
                  />
                )
              })}
            </div>
          )}
        </div>
      </section>

      <EventDetailModal
        event={selectedEvent}
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false)
          setSelectedEvent(null)
        }}
      />
    </>
  )
}

export default CommunityGroups
