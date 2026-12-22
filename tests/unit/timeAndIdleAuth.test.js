import { describe, it, expect } from 'vitest'
import { parseTimeToHHMM, shiftTime, formatTimeHs } from '../../src/utils/dateAndTime'
import { isIdleSessionExpired, ADMIN_IDLE_TIMEOUT_MS } from '../../src/store/useAuthStore'

describe('dateAndTime — helpers de horario estructurado (HH:MM)', () => {
  it('parsea strings con o sin "hs" y aplica fallback seguro ante texto inválido', () => {
    expect(parseTimeToHHMM('20:00 hs')).toBe('20:00')
    expect(parseTimeToHHMM('8:30')).toBe('08:30')
    expect(parseTimeToHHMM('19')).toBe('19:00')
    expect(parseTimeToHHMM('texto libre inválido', '11:00')).toBe('11:00')
  })

  it('suma y resta horas y minutos con wrap correcto de 24 horas', () => {
    expect(shiftTime('20:00', 60)).toBe('21:00')
    expect(shiftTime('20:00', -60)).toBe('19:00')
    expect(shiftTime('23:30', 60)).toBe('00:30')
    expect(shiftTime('00:15', -60)).toBe('23:15')
    expect(shiftTime('11:00', 15)).toBe('11:15')
    expect(shiftTime('11:00', -15)).toBe('10:45')
  })

  it('formatea al estándar del sitio con sufijo "hs"', () => {
    expect(formatTimeHs('20:00')).toBe('20:00 hs')
    expect(formatTimeHs('9:05')).toBe('09:05 hs')
  })
})

describe('useAuthStore — expiración de sesión admin por inactividad', () => {
  it('no expira antes del timeout y expira al alcanzar o superar 30 minutos', () => {
    const start = 1_700_000_000_000
    expect(ADMIN_IDLE_TIMEOUT_MS).toBe(30 * 60 * 1000)
    expect(isIdleSessionExpired(start, start + 29 * 60 * 1000)).toBe(false)
    expect(isIdleSessionExpired(start, start + 30 * 60 * 1000)).toBe(true)
    expect(isIdleSessionExpired(start, start + 45 * 60 * 1000)).toBe(true)
    expect(isIdleSessionExpired(null, start)).toBe(false)
  })
})
