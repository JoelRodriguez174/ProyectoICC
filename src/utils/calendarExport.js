import { formatTimeDisplay, toLocalDateStr } from './dateAndTime'

const pad2 = (n) => String(n).padStart(2, '0')

const toCompactDate = (dateStr) => String(dateStr || '').replace(/-/g, '')

const addOneDayStr = (dateStr) => {
  const d = new Date(`${dateStr}T00:00:00`)
  if (Number.isNaN(d.getTime())) return dateStr
  d.setDate(d.getDate() + 1)
  return toLocalDateStr(d)
}

/**
 * Extrae una hora HH:MM desde el campo time del evento (si existe).
 */
const extractFirstHourMinute = (timeVal) => {
  const formatted = formatTimeDisplay(timeVal)
  const match = formatted.match(/(\d{1,2}):(\d{2})/)
  if (!match) return null
  const hours = Math.min(23, Math.max(0, Number(match[1])))
  const minutes = Math.min(59, Math.max(0, Number(match[2])))
  return { hours, minutes }
}

/**
 * Genera el enlace directo para agregar un evento a Google Calendar (sin librerías externas).
 */
export const buildGoogleCalendarUrl = (event) => {
  if (!event?.title) return 'https://calendar.google.com/calendar/render?action=TEMPLATE'

  const baseDate = event.start_date || toLocalDateStr()
  const isMultiDay = Boolean(event.end_date && event.end_date !== baseDate)
  const firstTime = !isMultiDay ? extractFirstHourMinute(event.time) : null

  let datesParam
  if (firstTime) {
    const startCompact = `${toCompactDate(baseDate)}T${pad2(firstTime.hours)}${pad2(firstTime.minutes)}00`
    const endHour = (firstTime.hours + 2) % 24
    const endDateStr = firstTime.hours + 2 >= 24 ? addOneDayStr(baseDate) : baseDate
    const endCompact = `${toCompactDate(endDateStr)}T${pad2(endHour)}${pad2(firstTime.minutes)}00`
    datesParam = `${startCompact}/${endCompact}`
  } else {
    // Evento de día completo o multi-día (en Google Calendar / ICS el fin es exclusivo)
    const endExclusive = addOneDayStr(event.end_date || baseDate)
    datesParam = `${toCompactDate(baseDate)}/${toCompactDate(endExclusive)}`
  }

  const timeText = formatTimeDisplay(event.time)
  const detailsParts = [
    event.description || '',
    timeText ? `Horarios: ${timeText}` : '',
    event.speaker ? `Invitados: ${event.speaker}` : '',
    'Iglesia Casa del Alfarero, Villa Mercedes, San Luis.',
  ].filter(Boolean)

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: event.title,
    dates: datesParam,
    details: detailsParts.join('\n\n'),
    location: event.location || '3 de Febrero 660, Villa Mercedes, San Luis',
    ctz: 'America/Argentina/San_Luis',
  })

  return `https://calendar.google.com/calendar/render?${params.toString()}`
}

const escapeIcsText = (str) =>
  String(str || '')
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n')

/**
 * Genera el contenido RFC 5545 de un archivo .ics compatible con Apple Calendar y Outlook.
 */
export const buildIcsContent = (event) => {
  const baseDate = event?.start_date || toLocalDateStr()
  const isMultiDay = Boolean(event?.end_date && event.end_date !== baseDate)
  const firstTime = !isMultiDay ? extractFirstHourMinute(event?.time) : null

  let dtStartLine
  let dtEndLine
  if (firstTime) {
    const startCompact = `${toCompactDate(baseDate)}T${pad2(firstTime.hours)}${pad2(firstTime.minutes)}00`
    const endHour = (firstTime.hours + 2) % 24
    const endDateStr = firstTime.hours + 2 >= 24 ? addOneDayStr(baseDate) : baseDate
    const endCompact = `${toCompactDate(endDateStr)}T${pad2(endHour)}${pad2(firstTime.minutes)}00`
    dtStartLine = `DTSTART;TZID=America/Argentina/San_Luis:${startCompact}`
    dtEndLine = `DTEND;TZID=America/Argentina/San_Luis:${endCompact}`
  } else {
    const endExclusive = addOneDayStr(event?.end_date || baseDate)
    dtStartLine = `DTSTART;VALUE=DATE:${toCompactDate(baseDate)}`
    dtEndLine = `DTEND;VALUE=DATE:${toCompactDate(endExclusive)}`
  }

  const now = new Date()
  const dtStamp = `${now.getUTCFullYear()}${pad2(now.getUTCMonth() + 1)}${pad2(now.getUTCDate())}T${pad2(now.getUTCHours())}${pad2(now.getUTCMinutes())}${pad2(now.getUTCSeconds())}Z`
  const uid = `${event?.id || Date.now()}@casadelalfarero.vm`
  const timeText = formatTimeDisplay(event?.time)
  const description = [
    event?.description || '',
    timeText ? `Horarios: ${timeText}` : '',
    event?.speaker ? `Invitados: ${event.speaker}` : '',
  ]
    .filter(Boolean)
    .join('\n')

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Iglesia Casa del Alfarero//Calendario//ES',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${dtStamp}`,
    dtStartLine,
    dtEndLine,
    `SUMMARY:${escapeIcsText(event?.title || 'Evento Iglesia Casa del Alfarero')}`,
    `DESCRIPTION:${escapeIcsText(description)}`,
    `LOCATION:${escapeIcsText(event?.location || '3 de Febrero 660, Villa Mercedes, San Luis')}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n')
}

/**
 * Descarga el archivo .ics en el navegador.
 */
export const downloadEventIcs = (event) => {
  const ics = buildIcsContent(event)
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const slug = String(event?.title || 'evento')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'evento'

  const link = document.createElement('a')
  link.href = url
  link.download = `${slug}.ics`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

/**
 * Genera el enlace para compartir el evento por WhatsApp con todos los datos legibles.
 */
export const buildWhatsAppShareUrl = (event, shareUrl = '') => {
  const timeText = formatTimeDisplay(event?.time)
  const datePart = event?.start_date
    ? event.end_date && event.end_date !== event.start_date
      ? `${event.start_date.split('-').reverse().join('/')} al ${event.end_date.split('-').reverse().join('/')}`
      : event.start_date.split('-').reverse().join('/')
    : 'Reunión semanal'

  const lines = [
    `*${event?.title || 'Evento en Casa del Alfarero'}*`,
    `Fecha: ${datePart}`,
    timeText ? `Horario: ${timeText}` : null,
    `Lugar: ${event?.location || '3 de Febrero 660, Villa Mercedes'}`,
    shareUrl ? `Más info: ${shareUrl}` : null,
  ].filter(Boolean)

  return `https://wa.me/?text=${encodeURIComponent(lines.join('\n'))}`
}

/**
 * Calcula una etiqueta relativa legible para tarjetas de eventos próximos ("Hoy", "Mañana", "En 4 días").
 */
export const getRelativeEventBadge = (startDate, endDate, referenceDate = new Date()) => {
  if (!startDate) return null
  const todayStr = toLocalDateStr(referenceDate)
  const effectiveEnd = endDate || startDate

  if (startDate <= todayStr && effectiveEnd >= todayStr) {
    return startDate === effectiveEnd ? 'Hoy' : 'En curso hoy'
  }

  const todayMid = new Date(`${todayStr}T00:00:00`)
  const startMid = new Date(`${startDate}T00:00:00`)
  if (Number.isNaN(startMid.getTime())) return null

  const diffDays = Math.round((startMid - todayMid) / (1000 * 60 * 60 * 24))
  if (diffDays === 1) return 'Mañana'
  if (diffDays > 1 && diffDays <= 30) return `En ${diffDays} días`
  return null
}
