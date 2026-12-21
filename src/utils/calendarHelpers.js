import { getEventsForDate } from './calendarEvents'
import { toLocalDateStr } from './dateAndTime'

export const MONTHS = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
]

export const DAYS_OF_WEEK = ['LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB', 'DOM']

export const CALENDAR_FILTER_OPTIONS = [
  { id: 'todos', label: 'Todos' },
  { id: 'servicio', label: 'Servicios' },
  { id: 'evangelismo', label: 'Evangelismo' },
  { id: 'campaña', label: 'Campañas y Retiros' },
  { id: 'especial', label: 'Especiales' },
]

/**
 * Normaliza categorías (ej. agrupa "retiro" con "campaña" y tolera typos legacy como "evangelizmo").
 */
export const matchesCategoryFilter = (event, activeFilter) => {
  if (!activeFilter || activeFilter === 'todos') return true
  const cat = String(event?.category || 'especial').toLowerCase()
  if (activeFilter === 'campaña') {
    return cat === 'campaña' || cat === 'retiro'
  }
  if (activeFilter === 'evangelismo') {
    return cat === 'evangelismo' || cat === 'evangelizmo'
  }
  return cat === activeFilter
}

const getDayDiff = (startStr, endStr) => {
  const s = new Date(`${startStr}T00:00:00`)
  const e = new Date(`${endStr}T00:00:00`)
  if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime())) return 0
  return Math.round((e - s) / (1000 * 60 * 60 * 24))
}

/**
 * Combina eventos especiales de BD con servicios regulares para un día específico.
 * Respeta el flag configurable `replaces_regular_services` por evento y `showRegularServices` global.
 */
export const getCombinedEvents = (
  y,
  m,
  d,
  dbEvents = [],
  regularServices = null,
  { showRegularServices = true, categoryFilter = 'todos' } = {}
) => {
  const recurrent = showRegularServices ? getEventsForDate(y, m, d, regularServices) : []
  const pad = (n) => String(n).padStart(2, '0')
  const dateStr = `${y}-${pad(m + 1)}-${pad(d)}`

  const dbEventsForDay = (dbEvents || [])
    .filter((e) => {
      if (!e?.start_date) return false
      if (e.end_date) {
        return dateStr >= e.start_date && dateStr <= e.end_date
      }
      return e.start_date === dateStr
    })
    .map((e) => {
      if (e.end_date && e.end_date !== e.start_date) {
        const totalDays = Math.max(1, getDayDiff(e.start_date, e.end_date) + 1)
        const dayIndex = Math.max(1, getDayDiff(e.start_date, dateStr) + 1)
        return {
          ...e,
          multiDayInfo: {
            dayIndex,
            totalDays,
            isStart: dayIndex === 1,
            isEnd: dayIndex === totalDays,
          },
        }
      }
      return e
    })

  let combined
  if (dbEventsForDay.length > 0) {
    const anyReplaces = dbEventsForDay.some((e) => e.replaces_regular_services !== false)
    combined = anyReplaces ? dbEventsForDay : [...dbEventsForDay, ...recurrent]
  } else {
    combined = recurrent
  }

  return combined.filter((ev) => matchesCategoryFilter(ev, categoryFilter))
}

/**
 * Genera la grilla de 42 celdas (6 semanas comenzando en lunes) para un mes dado.
 */
export const generateGridItems = (
  year,
  month,
  dbEvents = [],
  regularServices = null,
  options = {}
) => {
  const startDay = new Date(year, month, 1).getDay()
  const prevDaysOffset = startDay === 0 ? 6 : startDay - 1
  const totalDays = new Date(year, month + 1, 0).getDate()
  const prevTotalDays = new Date(year, month, 0).getDate()

  const gridItems = []

  for (let i = prevDaysOffset - 1; i >= 0; i--) {
    const day = prevTotalDays - i
    const prevMonthIndex = month === 0 ? 11 : month - 1
    const prevYear = month === 0 ? year - 1 : year
    gridItems.push({
      day,
      isCurrentMonth: false,
      date: new Date(prevYear, prevMonthIndex, day),
      events: getCombinedEvents(prevYear, prevMonthIndex, day, dbEvents, regularServices, options),
    })
  }

  for (let d = 1; d <= totalDays; d++) {
    gridItems.push({
      day: d,
      isCurrentMonth: true,
      date: new Date(year, month, d),
      events: getCombinedEvents(year, month, d, dbEvents, regularServices, options),
    })
  }

  const remainingCells = 42 - gridItems.length
  for (let n = 1; n <= remainingCells; n++) {
    const nextMonthIndex = month === 11 ? 0 : month + 1
    const nextYear = month === 11 ? year + 1 : year
    gridItems.push({
      day: n,
      isCurrentMonth: false,
      date: new Date(nextYear, nextMonthIndex, n),
      events: getCombinedEvents(nextYear, nextMonthIndex, n, dbEvents, regularServices, options),
    })
  }

  return gridItems
}

/**
 * Genera la lista cronológica de días con actividad dentro de un mes (para la vista Agenda).
 */
export const getMonthAgendaItems = (
  year,
  month,
  dbEvents = [],
  regularServices = null,
  options = {}
) => {
  const totalDays = new Date(year, month + 1, 0).getDate()
  const items = []

  for (let d = 1; d <= totalDays; d++) {
    const events = getCombinedEvents(year, month, d, dbEvents, regularServices, options)
    if (events.length > 0) {
      const date = new Date(year, month, d)
      items.push({
        day: d,
        date,
        dateStr: toLocalDateStr(date),
        weekday: date.toLocaleDateString('es-AR', { weekday: 'long' }),
        events,
      })
    }
  }

  return items
}

/**
 * Filtra y ordena los eventos especiales activos o próximos (desde hoy en hora local).
 */
export const getUpcomingSpecialEvents = (dbEvents = [], limit = 4, referenceDate = new Date()) => {
  if (!dbEvents || dbEvents.length === 0) return []

  const todayStr = toLocalDateStr(referenceDate)

  return dbEvents
    .filter((e) => {
      if (!e?.start_date) return false
      const effectiveEnd = e.end_date || e.start_date
      return effectiveEnd >= todayStr
    })
    .sort((a, b) => a.start_date.localeCompare(b.start_date))
    .slice(0, limit)
}

/**
 * Devuelve el primer evento especial activo o próximo (para el botón "Próximo evento especial").
 */
export const getNextSpecialEvent = (dbEvents = [], referenceDate = new Date()) => {
  const list = getUpcomingSpecialEvents(dbEvents, 1, referenceDate)
  return list[0] || null
}

/**
 * Formatea una fecha YYYY-MM-DD a "16 OCT" (mayúsculas, locale es-ES).
 */
export const formatEventDate = (dateStr) => {
  if (!dateStr) return ''
  const dateObj = new Date(`${dateStr}T00:00:00`)
  if (Number.isNaN(dateObj.getTime())) return ''
  const options = { day: 'numeric', month: 'short' }
  return dateObj.toLocaleDateString('es-ES', options).toUpperCase().replace('.', '')
}
