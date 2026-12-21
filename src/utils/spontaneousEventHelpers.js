import { toLocalDateStr } from './dateAndTime'

/**
 * Filtra el evento especial destacado más próximo dentro de una ventana local configurable.
 * Respeta el flag `is_featured` (si es false, no se destaca en Home/Banner).
 *
 * @param {Array} events
 * @param {number} [windowDays=30]
 * @param {Date} [referenceDate=new Date()]
 * @returns {Object|null}
 */
export const getSpontaneousEvent = (events = [], windowDays = 30, referenceDate = new Date()) => {
  if (!events || events.length === 0) return null

  const todayStr = toLocalDateStr(referenceDate)
  const maxLimit = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate() + windowDays
  )
  const maxLimitStr = toLocalDateStr(maxLimit)

  const activeEvents = events.filter((e) => {
    if (!e?.start_date) return false
    if (e.is_featured === false) return false
    const endDate = e.end_date || e.start_date
    return endDate >= todayStr && e.start_date <= maxLimitStr
  })

  if (activeEvents.length === 0) return null

  activeEvents.sort((a, b) => a.start_date.localeCompare(b.start_date))

  const event = activeEvents[0]
  const effectiveEnd = event.end_date || event.start_date
  const isToday = event.start_date <= todayStr && effectiveEnd >= todayStr

  let badgeText = 'Evento especial'
  if (isToday) {
    badgeText = 'Hoy en vivo'
  } else if (event.category) {
    badgeText = `Próxima ${event.category}`
  }

  return {
    ...event,
    isToday,
    badgeText,
  }
}
