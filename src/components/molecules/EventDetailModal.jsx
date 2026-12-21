import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  X,
  Calendar,
  Clock,
  MapPin,
  Ticket,
  CalendarDays,
  CalendarPlus,
  Download,
  Share2,
  Check,
  Copy,
} from 'lucide-react'
import { normalizeEventTimes } from '../../utils/dateAndTime'
import { sanitizeImageUrl } from '../../utils/urlSanitizer'
import {
  buildGoogleCalendarUrl,
  downloadEventIcs,
  buildWhatsAppShareUrl,
} from '../../utils/calendarExport'

const DEFAULT_EVENT_COVER =
  'https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?auto=format&fit=crop&fm=webp&q=80&w=1200'

/**
 * Modal accesible de detalles de eventos y reuniones con acciones rápidas:
 * Google Calendar, descarga .ics, compartir por WhatsApp y copiar enlace.
 */
const EventDetailModal = ({ event, isOpen, onClose }) => {
  const closeButtonRef = useRef(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!isOpen) return undefined
    setCopied(false)
    const previousActive = document.activeElement
    closeButtonRef.current?.focus()

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      if (previousActive && typeof previousActive.focus === 'function') {
        previousActive.focus()
      }
    }
  }, [isOpen, onClose])

  if (!isOpen || !event) return null

  const {
    title,
    description,
    start_date,
    end_date,
    time,
    location,
    category,
    speaker,
    image,
    price,
    schedule,
    badgeText,
  } = event

  const timeList = normalizeEventTimes(time)
  const safeCover = sanitizeImageUrl(image, DEFAULT_EVENT_COVER)

  const formatDates = () => {
    if (!start_date) return 'Reunión semanal'
    const [y, m, d] = start_date.split('-')
    if (end_date && end_date !== start_date) {
      const [yEnd, mEnd, dEnd] = end_date.split('-')
      return yEnd && yEnd !== y
        ? `${d}/${m}/${y} al ${dEnd}/${mEnd}/${yEnd}`
        : `${d}/${m} al ${dEnd}/${mEnd}/${y}`
    }
    return `${d}/${m}/${y}`
  }

  const timeSummary =
    timeList.length === 1
      ? timeList[0].time
      : timeList.length > 1
        ? `${timeList[0].day}: ${timeList[0].time} (+${timeList.length - 1} más)`
        : null

  const shareUrl =
    typeof window !== 'undefined' ? `${window.location.origin}/calendario` : ''
  const googleCalUrl = buildGoogleCalendarUrl(event)
  const whatsappUrl = buildWhatsAppShareUrl(event, shareUrl)

  const handleCopyShare = async () => {
    const text = `${title} (${formatDates()}${timeSummary ? `, ${timeSummary}` : ''}) en ${
      location || '3 de Febrero 660, Villa Mercedes'
    }. ${shareUrl}`
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="event-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
    >
      {/* Backdrop */}
      <div
        data-testid="event-modal-backdrop"
        className="fixed inset-0 bg-black/75 backdrop-blur-sm transition-opacity duration-200"
        onClick={onClose}
      />

      {/* Modal Card */}
      <div className="relative w-full max-w-2xl bg-surface text-ink rounded-2xl border border-ink/10 shadow-2xl overflow-hidden my-auto z-10">
        {/* Header Cover Photo (color vivo) */}
        <div className="relative h-56 sm:h-64 w-full overflow-hidden bg-[#09090B]">
          <img
            src={safeCover}
            alt={title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-black/15" />

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 z-20 p-2.5 min-h-11 min-w-11 flex items-center justify-center bg-surface/90 hover:bg-surface text-ink transition-colors rounded-full shadow-md"
            aria-label="Cerrar modal"
          >
            <X size={18} strokeWidth={2} />
          </button>

          <div className="absolute bottom-5 left-6 right-6 z-10">
            <div className="flex flex-wrap items-center gap-2 mb-2.5">
              <span className="text-[11px] font-semibold capitalize bg-accent text-white px-3 py-1 rounded-full">
                {category || 'Evento especial'}
              </span>
              {badgeText && (
                <span className="text-[11px] font-semibold bg-white/90 text-ink px-3 py-1 rounded-full">
                  {badgeText}
                </span>
              )}
            </div>

            <h2
              id="event-modal-title"
              className="text-2xl sm:text-3xl font-bold tracking-tight text-white leading-tight"
            >
              {title}
            </h2>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 sm:p-7 max-h-[62vh] overflow-y-auto space-y-6">
          {/* Metadatos */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 p-4 rounded-xl bg-canvas border border-ink/10">
            <div className="flex items-start gap-3">
              <Calendar size={18} strokeWidth={1.75} className="text-accent mt-0.5 flex-shrink-0" />
              <div>
                <span className="block text-xs font-medium text-ink-muted">Fecha</span>
                <span className="text-sm font-semibold text-ink">{formatDates()}</span>
              </div>
            </div>

            {timeSummary && (
              <div className="flex items-start gap-3">
                <Clock size={18} strokeWidth={1.75} className="text-accent mt-0.5 flex-shrink-0" />
                <div>
                  <span className="block text-xs font-medium text-ink-muted">Horario</span>
                  <span className="text-sm font-semibold text-ink">{timeSummary}</span>
                </div>
              </div>
            )}

            {location && (
              <div className="flex items-start gap-3">
                <MapPin size={18} strokeWidth={1.75} className="text-accent mt-0.5 flex-shrink-0" />
                <div>
                  <span className="block text-xs font-medium text-ink-muted">Lugar</span>
                  <span className="text-sm font-semibold text-ink">{location}</span>
                </div>
              </div>
            )}

            {price && (
              <div className="flex items-start gap-3">
                <Ticket size={18} strokeWidth={1.75} className="text-accent mt-0.5 flex-shrink-0" />
                <div>
                  <span className="block text-xs font-medium text-ink-muted">Entrada</span>
                  <span className="text-sm font-semibold text-ink">{price}</span>
                </div>
              </div>
            )}
          </div>

          {/* Invitados */}
          {speaker && (
            <div className="border-l-4 border-accent pl-4 py-1">
              <span className="block text-xs font-semibold text-accent mb-0.5">
                Invitados especiales
              </span>
              <p className="text-base font-bold text-ink">{speaker}</p>
            </div>
          )}

          {/* Descripción */}
          {description && (
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-muted mb-2">
                Sobre este encuentro
              </h3>
              <p className="text-sm sm:text-base text-ink/85 leading-relaxed">{description}</p>
            </div>
          )}

          {/* Horarios por día */}
          {timeList.length > 0 && (
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-muted mb-2.5">
                Horarios por día
              </h3>
              <div className="space-y-2">
                {timeList.map((item, index) => (
                  <div
                    key={`${item.day}-${index}`}
                    className="px-4 py-2.5 rounded-xl bg-canvas border border-ink/10 flex flex-col sm:flex-row sm:items-center justify-between gap-1"
                  >
                    <span className="text-xs font-semibold text-accent">
                      {item.day || `Día ${index + 1}`}
                    </span>
                    <span className="text-sm font-semibold text-ink">{item.time}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Cronograma adicional */}
          {Array.isArray(schedule) && schedule.length > 0 && (
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-muted mb-2.5">
                Cronograma de actividades
              </h3>
              <div className="space-y-2">
                {schedule.map((item, index) =>
                  typeof item === 'string' ? (
                    <div
                      key={index}
                      className="px-4 py-2.5 rounded-xl bg-canvas border border-ink/10 text-sm text-ink"
                    >
                      {item}
                    </div>
                  ) : (
                    <div
                      key={index}
                      className="px-4 py-2.5 rounded-xl bg-canvas border border-ink/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <span className="text-xs font-semibold text-accent">{item.day || item.date}</span>
                      {item.time && <span className="text-xs font-semibold text-ink">{item.time}</span>}
                      <span className="text-sm text-ink-muted flex-1">{item.activity || item.title || ''}</span>
                    </div>
                  )
                )}
              </div>
            </div>
          )}

          {/* Acciones rápidas para la congregación */}
          <div className="pt-4 border-t border-ink/10 space-y-3">
            <span className="block text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Agendar o compartir
            </span>
            <div className="flex flex-wrap gap-2">
              <a
                href={googleCalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-surface-muted hover:bg-ink hover:text-surface text-ink px-4 py-2 text-xs font-semibold transition-colors"
              >
                <CalendarPlus size={14} strokeWidth={1.75} /> Google Calendar
              </a>

              <button
                type="button"
                onClick={() => downloadEventIcs(event)}
                className="inline-flex items-center gap-2 rounded-full bg-surface-muted hover:bg-ink hover:text-surface text-ink px-4 py-2 text-xs font-semibold transition-colors"
              >
                <Download size={14} strokeWidth={1.75} /> Descargar .ics
              </button>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-accent-soft text-accent hover:bg-accent hover:text-white px-4 py-2 text-xs font-semibold transition-colors"
              >
                <Share2 size={14} strokeWidth={1.75} /> Compartir por WhatsApp
              </a>

              <button
                type="button"
                onClick={handleCopyShare}
                className="inline-flex items-center gap-2 rounded-full border border-ink/15 hover:border-ink text-ink px-4 py-2 text-xs font-semibold transition-colors"
              >
                {copied ? (
                  <>
                    <Check size={14} strokeWidth={2} className="text-green-600" /> Copiado
                  </>
                ) : (
                  <>
                    <Copy size={14} strokeWidth={1.75} /> Copiar datos
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Footer */}
          <div className="pt-4 border-t border-ink/10 flex flex-col sm:flex-row items-center justify-between gap-3">
            <Link
              to="/calendario"
              onClick={onClose}
              className="text-xs font-semibold text-ink-muted hover:text-accent inline-flex items-center gap-1.5 transition-colors"
            >
              <CalendarDays size={15} strokeWidth={1.75} />
              Ver calendario completo
            </Link>

            <button
              type="button"
              onClick={onClose}
              className="btn-dark w-full sm:w-auto py-2.5 px-6 text-xs"
            >
              Entendido
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default EventDetailModal
