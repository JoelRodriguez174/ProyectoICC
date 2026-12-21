import { describe, it, expect } from 'vitest'
import {
  getCombinedEvents,
  generateGridItems,
  getMonthAgendaItems,
  getUpcomingSpecialEvents,
  formatEventDate,
} from '../../src/utils/calendarHelpers'
import { DEFAULT_REGULAR_SERVICES, groupRegularServicesByDay } from '../../src/utils/calendarEvents'

describe('calendarHelpers', () => {
  it('devuelve servicios regulares para un domingo sin eventos especiales', () => {
    const events = getCombinedEvents(2026, 11, 20, [], DEFAULT_REGULAR_SERVICES)
    expect(events).toHaveLength(2)
    expect(events.map((e) => e.time)).toEqual(['11:00 hs', '19:00 hs'])
  })

  it('suplanta los servicios regulares cuando replaces_regular_services es true (por defecto)', () => {
    const dbEvents = [
      {
        id: 'ev-1',
        title: 'Campaña Especial',
        start_date: '2026-12-20',
        end_date: null,
        category: 'campaña',
        replaces_regular_services: true,
        time: [{ day: 'Domingo', time: '18:00 hs' }],
      },
    ]

    const events = getCombinedEvents(2026, 11, 20, dbEvents, DEFAULT_REGULAR_SERVICES)
    expect(events).toHaveLength(1)
    expect(events[0].title).toBe('Campaña Especial')
  })

  it('convive con servicios regulares cuando replaces_regular_services es false', () => {
    const dbEvents = [
      {
        id: 'ev-coexist',
        title: 'Encuentro de Jóvenes',
        start_date: '2026-12-20',
        end_date: null,
        category: 'especial',
        replaces_regular_services: false,
      },
    ]

    const events = getCombinedEvents(2026, 11, 20, dbEvents, DEFAULT_REGULAR_SERVICES)
    expect(events).toHaveLength(3)
    expect(events[0].title).toBe('Encuentro de Jóvenes')
  })

  it('incluye eventos multi-día con metadatos de día (dayIndex/totalDays) y filtra por categoría', () => {
    const dbEvents = [
      {
        id: 'ev-multi',
        title: 'Retiro Juvenil',
        start_date: '2026-12-18',
        end_date: '2026-12-20',
        category: 'retiro',
      },
    ]

    const day1 = getCombinedEvents(2026, 11, 18, dbEvents)
    const day3 = getCombinedEvents(2026, 11, 20, dbEvents)
    expect(day1[0].multiDayInfo).toEqual({ dayIndex: 1, totalDays: 3, isStart: true, isEnd: false })
    expect(day3[0].multiDayInfo).toEqual({ dayIndex: 3, totalDays: 3, isStart: false, isEnd: true })

    // Filtro "campaña" incluye "retiro", filtro "servicio" lo excluye
    expect(getCombinedEvents(2026, 11, 18, dbEvents, null, { categoryFilter: 'campaña' })).toHaveLength(1)
    expect(getCombinedEvents(2026, 11, 18, dbEvents, null, { categoryFilter: 'servicio' })).toHaveLength(0)
  })

  it('genera siempre una grilla de 42 celdas y lista de agenda mensual', () => {
    const grid = generateGridItems(2026, 11, [])
    expect(grid).toHaveLength(42)
    expect(grid.filter((c) => c.isCurrentMonth)).toHaveLength(31)

    const agenda = getMonthAgendaItems(2026, 11, [], DEFAULT_REGULAR_SERVICES)
    expect(agenda.length).toBeGreaterThan(10)
    expect(agenda[0].events.length).toBeGreaterThan(0)
  })

  it('filtra y ordena eventos próximos incluyendo eventos multi-día aún en curso', () => {
    const refDate = new Date(2026, 11, 17)
    const dbEvents = [
      { id: 'past', title: 'Pasado', start_date: '2026-12-10', end_date: '2026-12-12' },
      { id: 'ongoing', title: 'En Curso', start_date: '2026-12-16', end_date: '2026-12-19' },
      { id: 'future-2', title: 'Futuro B', start_date: '2026-12-28', end_date: null },
      { id: 'future-1', title: 'Futuro A', start_date: '2026-12-20', end_date: null },
    ]

    const upcoming = getUpcomingSpecialEvents(dbEvents, 4, refDate)
    expect(upcoming.map((e) => e.id)).toEqual(['ongoing', 'future-1', 'future-2'])
  })

  it('formatea fechas YYYY-MM-DD sin errores y agrupa horarios regulares por día', () => {
    expect(formatEventDate('')).toBe('')
    expect(formatEventDate('invalid')).toBe('')
    expect(formatEventDate('2026-10-16')).toMatch(/16\s+OCT/)

    const grouped = groupRegularServicesByDay(DEFAULT_REGULAR_SERVICES)
    expect(grouped.map((g) => g.day_label)).toEqual(['Miércoles', 'Sábado', 'Domingo'])
    expect(grouped[2].items).toHaveLength(2)
  })
})
