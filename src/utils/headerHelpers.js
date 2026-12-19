import { getSpontaneousEvent } from './spontaneousEventHelpers'
import { formatTimeDisplay, toLocalDateStr } from './dateAndTime'

/**
 * Determina si hay un anuncio activo para eventos importantes (hoy o próximos).
 *
 * @param {Array} events
 * @param {Date} [referenceDate=new Date()]
 * @returns {{ type: 'today'|'upcoming', text: string, event: Object } | null}
 */
export const getActiveAnnouncement = (events = [], referenceDate = new Date()) => {
  const todayStr = toLocalDateStr(referenceDate)

  if (events && events.length > 0) {
    const eventToday = events.find((e) => {
      if (!e?.start_date) return false
      if (e.end_date) {
        return todayStr >= e.start_date && todayStr <= e.end_date
      }
      return e.start_date === todayStr
    })

    if (eventToday) {
      const isMultiDay = Boolean(eventToday.end_date && eventToday.start_date !== eventToday.end_date)
      const timeText = formatTimeDisplay(eventToday.time, ' | ')
      const locationText = eventToday.location || 'Templo Central'
      return {
        type: 'today',
        text: isMultiDay
          ? `¡ACTIVO HOY! ${eventToday.title}${timeText ? ` - ${timeText}` : ''} en ${locationText}`
          : `¡HOY! ${eventToday.title}${timeText ? ` - ${timeText}` : ''} en ${locationText}`,
        event: eventToday,
      }
    }
  }

  const spontaneousEvent = getSpontaneousEvent(events, 30, referenceDate)
  if (spontaneousEvent) {
    const dateParts = spontaneousEvent.start_date.split('-')
    const formattedDate = dateParts.length === 3 ? `${dateParts[2]}/${dateParts[1]}` : spontaneousEvent.start_date
    return {
      type: spontaneousEvent.isToday ? 'today' : 'upcoming',
      text: spontaneousEvent.isToday
        ? `¡HOY! ${spontaneousEvent.title} • MÁS INFORMACIÓN`
        : `¡PRÓXIMAMENTE! ${spontaneousEvent.title} (${formattedDate}) • MÁS INFORMACIÓN`,
      event: spontaneousEvent,
    }
  }

  return null
}
