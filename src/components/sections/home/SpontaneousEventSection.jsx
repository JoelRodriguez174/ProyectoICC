import { useState, useEffect } from 'react'
import { Calendar, ArrowRight, MapPin } from 'lucide-react'
import useStore from '../../../store/useStore'
import { getSpontaneousEvent } from '../../../utils/spontaneousEventHelpers'
import { sanitizeImageUrl } from '../../../utils/urlSanitizer'
import EventDetailModal from '../../molecules/EventDetailModal'

const DEFAULT_EVENT_PHOTO =
  'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&fm=webp&q=80&w=1400'

/**
 * Tarjeta editorial destacada del próximo evento especial / campaña en Home.
 */
const SpontaneousEventSection = ({ customBgImage, customPastorImage }) => {
  const { events, fetchEvents, calendarSettings, fetchCalendarSettings } = useStore()
  const [isModalOpen, setIsModalOpen] = useState(false)

  useEffect(() => {
    fetchEvents()
    fetchCalendarSettings()
  }, [fetchEvents, fetchCalendarSettings])

  const windowDays = calendarSettings?.highlight_window_days ?? 30
  const spontaneousEvent = getSpontaneousEvent(events, windowDays)

  if (!spontaneousEvent) {
    return null
  }

  const {
    title,
    description,
    start_date,
    end_date,
    location,
    badgeText,
    speaker,
    speaker_title,
    image,
    bg_image,
    pastor_image,
  } = spontaneousEvent

  const featurePhoto = sanitizeImageUrl(
    customPastorImage || pastor_image || customBgImage || image || bg_image,
    DEFAULT_EVENT_PHOTO
  )

  const formatDates = () => {
    if (!start_date) return ''
    const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']
    const [y, m, d] = start_date.split('-')
    const monthName = months[parseInt(m, 10) - 1] || ''

    if (end_date && end_date !== start_date) {
      const [, mEnd, dEnd] = end_date.split('-')
      const monthEndName = months[parseInt(mEnd, 10) - 1] || ''
      if (m === mEnd) {
        return `${parseInt(d, 10)} al ${parseInt(dEnd, 10)} de ${monthName}`
      }
      return `${parseInt(d, 10)} ${monthName} al ${parseInt(dEnd, 10)} ${monthEndName}`
    }
    return `${parseInt(d, 10)} de ${monthName} ${y}`
  }

  return (
    <>
      <section
        data-testid="spontaneous-event-section"
        className="py-16 md:py-20 bg-canvas reveal"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-surface rounded-2xl border border-ink/10 shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12">
            {/* Contenido */}
            <div className="lg:col-span-7 p-8 sm:p-10 lg:p-12 flex flex-col justify-center space-y-5">
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center rounded-full bg-accent text-white px-3.5 py-1 text-xs font-semibold">
                  {badgeText}
                </span>
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink">
                  <Calendar size={15} strokeWidth={1.75} className="text-accent" />
                  {formatDates()}
                </span>
              </div>

              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-ink leading-[1.08]">
                {title}
              </h2>

              {description && (
                <p className="text-base text-ink-muted leading-relaxed max-w-xl">
                  {description}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-5 text-sm text-ink-muted">
                {location && (
                  <span className="inline-flex items-center gap-1.5 font-medium text-ink">
                    <MapPin size={15} strokeWidth={1.75} className="text-accent" />
                    {location}
                  </span>
                )}
                {speaker && (
                  <span className="font-medium text-ink">
                    <span className="text-ink-muted">{speaker_title || 'Invitados'}: </span>
                    {speaker}
                  </span>
                )}
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(true)}
                  className="btn-primary"
                >
                  Ver más detalles <ArrowRight size={16} strokeWidth={2} />
                </button>
              </div>
            </div>

            {/* Fotografía a color */}
            <div className="lg:col-span-5 relative min-h-[280px] lg:min-h-full bg-surface-muted overflow-hidden">
              <img
                src={featurePhoto}
                alt={speaker || title}
                loading="lazy"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <EventDetailModal
        event={spontaneousEvent}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </>
  )
}

export default SpontaneousEventSection
