import { getEventsForDate } from './calendarEvents'
import { toLocalDateStr } from './dateAndTime'

export const MONTHS = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
]

export const DAYS_OF_WEEK = ['LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB', 'DOM']

export const getCombinedEvents = (y, m, d, dbEvents = [], regularServices = null) => {
  const recurrent = getEventsForDate(y, m, d, regularServices)
  const pad = (n) => String(n).padStart(2, '0')
  const dateStr = `${y}-${pad(m + 1)}-${pad(d)}`

  const dbEventsFiltered = (dbEvents || []).filter((e) => {
    if (!e?.start_date) return false
    if (e.end_date) {
      return dateStr >= e.start_date && dateStr <= e.end_date
    }
    return e.start_date === dateStr
  })

  // Si hay eventos especiales programados en la BD para hoy,
  // suplantan a los servicios recurrentes estándar de ese día
  if (dbEventsFiltered.length > 0) {
    return dbEventsFiltered
  }

  return recurrent
}

/**
 * Genera la grilla de 42 celdas (6 semanas comenzando en lunes) para un mes dado.
 */
export const generateGridItems = (year, month, dbEvents = [], regularServices = null) => {
  const startDay = new Date(year, month, 1).getDay()
  const prevDaysOffset = startDay === 0 ? 6 : startDay - 1
  const totalDays = new Date(year, month + 1, 0).getDate()
  const prevTotalDays = new Date(year, month, 0).getDate()

  const gridItems = []

  // Días del mes anterior
  for (let i = prevDaysOffset - 1; i >= 0; i--) {
    const day = prevTotalDays - i
    const prevMonthIndex = month === 0 ? 11 : month - 1
    const prevYear = month === 0 ? year - 1 : year
    gridItems.push({
      day,
      isCurrentMonth: false,
      date: new Date(prevYear, prevMonthIndex, day),
      events: getCombinedEvents(prevYear, prevMonthIndex, day, dbEvents, regularServices),
    })
  }

  // Días del mes actual
  for (let d = 1; d <= totalDays; d++) {
    gridItems.push({
      day: d,
      isCurrentMonth: true,
      date: new Date(year, month, d),
      events: getCombinedEvents(year, month, d, dbEvents, regularServices),
    })
  }

  // Días del próximo mes para completar 42 celdas
  const remainingCells = 42 - gridItems.length
  for (let n = 1; n <= remainingCells; n++) {
    const nextMonthIndex = month === 11 ? 0 : month + 1
    const nextYear = month === 11 ? year + 1 : year
    gridItems.push({
      day: n,
      isCurrentMonth: false,
      date: new Date(nextYear, nextMonthIndex, n),
      events: getCombinedEvents(nextYear, nextMonthIndex, n, dbEvents, regularServices),
    })
  }

  return gridItems
}

/**
 * Filtra y ordena los eventos especiales activos o próximos (desde hoy en hora local).
 * Incluye eventos multi-día que ya comenzaron pero todavía no finalizaron.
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
 * Formatea una fecha YYYY-MM-DD a "16 OCT" (mayúsculas, locale es-ES).
 */
export const formatEventDate = (dateStr) => {
  if (!dateStr) return ''
  const dateObj = new Date(`${dateStr}T00:00:00`)
  if (Number.isNaN(dateObj.getTime())) return ''
  const options = { day: 'numeric', month: 'short' }
  return dateObj.toLocaleDateString('es-ES', options).toUpperCase().replace('.', '')
}
