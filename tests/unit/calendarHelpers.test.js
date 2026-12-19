import { describe, it, expect } from 'vitest'
import {
  getCombinedEvents,
  generateGridItems,
  getUpcomingSpecialEvents,
  formatEventDate,
} from '../../src/utils/calendarHelpers'
import { DEFAULT_REGULAR_SERVICES, groupRegularServicesByDay } from '../../src/utils/calendarEvents'

describe('calendarHelpers', () => {
  it('devuelve servicios regulares para un domingo sin eventos especiales', () => {
    // 2026-12-20 es Domingo
    const events = getCombinedEvents(2026, 11, 20, [], DEFAULT_REGULAR_SERVICES)
    expect(events).toHaveLength(2)
    expect(events.map((e) => e.time)).toEqual(['11:00 hs', '19:00 hs'])
  })

  it('suplanta los servicios regulares cuando existe un evento especial en esa fecha', () => {
    const dbEvents = [
      {
        id: 'ev-1',
        title: 'Campaña Especial',
        start_date: '2026-12-20',
        end_date: null,
        category: 'campaña',
        time: [{ day: 'Domingo', time: '18:00 hs' }],
      },
    ]

    const events = getCombinedEvents(2026, 11, 20, dbEvents, DEFAULT_REGULAR_SERVICES)
    expect(events).toHaveLength(1)
    expect(events[0].title).toBe('Campaña Especial')
  })

  it('incluye eventos multi-día en todos los días del rango [start_date, end_date]', () => {
    const dbEvents = [
      {
        id: 'ev-multi',
        title: 'Retiro Juvenil',
        start_date: '2026-12-18',
        end_date: '2026-12-20',
        category: 'retiro',
      },
    ]

    expect(getCombinedEvents(2026, 11, 18, dbEvents)).toHaveLength(1)
    expect(getCombinedEvents(2026, 11, 19, dbEvents)).toHaveLength(1)
    expect(getCombinedEvents(2026, 11, 20, dbEvents)).toHaveLength(1)
    // Día 21 (lunes) no tiene ni evento especial ni servicio regular
    expect(getCombinedEvents(2026, 11, 21, dbEvents)).toHaveLength(0)
  })

  it('genera siempre una grilla de 42 celdas (6 semanas)', () => {
    const grid = generateGridItems(2026, 11, [])
    expect(grid).toHaveLength(42)
    expect(grid.filter((c) => c.isCurrentMonth)).toHaveLength(31)
  })

  it('filtra y ordena eventos próximos incluyendo eventos multi-día aún en curso', () => {
    const refDate = new Date(2026, 11, 17) // 2026-12-17
    const dbEvents = [
      { id: 'past', title: 'Pasado', start_date: '2026-12-10', end_date: '2026-12-12' },
      { id: 'ongoing', title: 'En Curso', start_date: '2026-12-16', end_date: '2026-12-19' },
      { id: 'future-2', title: 'Futuro B', start_date: '2026-12-28', end_date: null },
      { id: 'future-1', title: 'Futuro A', start_date: '2026-12-20', end_date: null },
    ]

    const upcoming = getUpcomingSpecialEvents(dbEvents, 4, refDate)
    expect(upcoming.map((e) => e.id)).toEqual(['ongoing', 'future-1', 'future-2'])
  })

  it('formatea fechas YYYY-MM-DD sin errores para entradas vacías o inválidas', () => {
    expect(formatEventDate('')).toBe('')
    expect(formatEventDate('invalid')).toBe('')
    expect(formatEventDate('2026-10-16')).toMatch(/16\s+OCT/)
  })

  it('agrupa horarios regulares por día respetando el orden', () => {
    const grouped = groupRegularServicesByDay(DEFAULT_REGULAR_SERVICES)
    expect(grouped.map((g) => g.day_label)).toEqual(['Miércoles', 'Sábado', 'Domingo'])
    expect(grouped[2].items).toHaveLength(2)
  })
})
