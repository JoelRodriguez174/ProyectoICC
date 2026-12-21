import { describe, it, expect } from 'vitest'
import {
  buildGoogleCalendarUrl,
  buildIcsContent,
  buildWhatsAppShareUrl,
  getRelativeEventBadge,
} from '../../src/utils/calendarExport'

describe('calendarExport (Google Calendar, .ics, WhatsApp y badges relativos)', () => {
  const sampleEvent = {
    id: 'evt-1',
    title: 'Campaña de Fe',
    start_date: '2026-12-24',
    end_date: null,
    time: '20:00 hs',
    location: '3 de Febrero 660, Villa Mercedes',
    description: 'Noche especial de adoración.',
  }

  it('genera URL válida de Google Calendar con fechas y zona horaria', () => {
    const url = buildGoogleCalendarUrl(sampleEvent)
    expect(url).toContain('https://calendar.google.com/calendar/render?')
    expect(url).toContain('text=Campa%C3%B1a+de+Fe')
    expect(url).toContain('dates=20261224T200000%2F20261224T220000')
    expect(url).toContain('ctz=America%2FArgentina%2FSan_Luis')
  })

  it('genera contenido RFC 5545 .ics válido para eventos de 1 día y multi-día', () => {
    const icsSingle = buildIcsContent(sampleEvent)
    expect(icsSingle).toContain('BEGIN:VCALENDAR')
    expect(icsSingle).toContain('SUMMARY:Campaña de Fe')
    expect(icsSingle).toContain('DTSTART;TZID=America/Argentina/San_Luis:20261224T200000')

    const icsMulti = buildIcsContent({ ...sampleEvent, end_date: '2026-12-26' })
    expect(icsMulti).toContain('DTSTART;VALUE=DATE:20261224')
    expect(icsMulti).toContain('DTEND;VALUE=DATE:20261227')
  })

  it('genera enlace de WhatsApp y badges relativos legibles', () => {
    const wa = buildWhatsAppShareUrl(sampleEvent, 'https://ejemplo.com/calendario')
    expect(wa.startsWith('https://wa.me/?text=')).toBe(true)
    expect(decodeURIComponent(wa)).toContain('*Campaña de Fe*')
    expect(decodeURIComponent(wa)).toContain('24/12/2026')

    const ref = new Date(2026, 11, 21)
    expect(getRelativeEventBadge('2026-12-21', null, ref)).toBe('Hoy')
    expect(getRelativeEventBadge('2026-12-22', null, ref)).toBe('Mañana')
    expect(getRelativeEventBadge('2026-12-25', null, ref)).toBe('En 4 días')
  })
})
