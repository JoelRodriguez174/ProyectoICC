import { describe, it, expect } from 'vitest'
import { getSpontaneousEvent } from '../../src/utils/spontaneousEventHelpers'
import { getActiveAnnouncement } from '../../src/utils/headerHelpers'
import { formatTimeDisplay, normalizeEventTimes, toLocalDateStr } from '../../src/utils/dateAndTime'

describe('spontaneousEventHelpers & headerHelpers', () => {
  it('encuentra eventos destacados dentro de la ventana local y respeta is_featured=false', () => {
    const lateNight = new Date(2026, 11, 17, 23, 30, 0)
    const events = [
      { id: 'hidden', title: 'No destacado', start_date: '2026-12-19', category: 'especial', is_featured: false },
      { id: 'far', title: 'Muy lejano', start_date: '2027-02-15', category: 'campaña', is_featured: true },
      { id: 'near', title: 'Campaña Fin de Año', start_date: '2026-12-29', category: 'campaña', is_featured: true },
    ]

    const result = getSpontaneousEvent(events, 30, lateNight)
    expect(result).not.toBeNull()
    expect(result.id).toBe('near')
    expect(result.isToday).toBe(false)
    expect(result.badgeText).toBe('Próxima campaña')
  })

  it('marca isToday=true cuando un evento multi-día está activo hoy', () => {
    const refDate = new Date(2026, 11, 17, 22, 0, 0)
    const events = [
      {
        id: 'active',
        title: 'Conferencia Anual',
        start_date: '2026-12-16',
        end_date: '2026-12-18',
        location: 'Templo Central',
        time: [{ day: 'Jueves', time: '20:00 hs' }],
      },
    ]

    const spontaneous = getSpontaneousEvent(events, 30, refDate)
    expect(spontaneous.isToday).toBe(true)
    expect(spontaneous.badgeText).toBe('Hoy en vivo')

    const banner = getActiveAnnouncement(events, refDate, 30)
    expect(banner.type).toBe('today')
    expect(banner.text).toContain('En curso hoy: Conferencia Anual')
    expect(banner.text).toContain('Jueves: 20:00 hs')
  })

  it('normaliza y formatea horarios string, JSON string y arreglo JSONB', () => {
    expect(formatTimeDisplay('20:00 hs')).toBe('20:00 hs')
    expect(
      formatTimeDisplay([
        { day: 'Viernes', time: '20:00 hs' },
        { day: 'Sábado', time: '19:30 hs' },
      ])
    ).toBe('Viernes: 20:00 hs, Sábado: 19:30 hs')
    expect(normalizeEventTimes('[{"day":"Domingo","time":"11:00 hs"}]')).toEqual([
      { day: 'Domingo', time: '11:00 hs' },
    ])
    expect(toLocalDateStr(new Date(2026, 0, 5))).toBe('2026-01-05')
  })
})
