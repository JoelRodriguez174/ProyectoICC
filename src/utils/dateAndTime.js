/**
 * Utilidades puras de fecha y horario en hora local (evita desfasajes UTC-3 en Argentina).
 */

/**
 * Formatea un objeto Date en YYYY-MM-DD usando hora LOCAL (nunca toISOString/UTC).
 * @param {Date} date
 * @returns {string}
 */
export const toLocalDateStr = (date = new Date()) => {
  const pad = (n) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

/**
 * Normaliza el campo `time` (string, JSON string o arreglo JSONB `[{ day, time }]`) a arreglo de objetos.
 * @param {string|Array|Object|null|undefined} timeVal
 * @returns {Array<{ day: string, time: string }>}
 */
export const normalizeEventTimes = (timeVal) => {
  if (!timeVal) return []
  if (Array.isArray(timeVal)) {
    return timeVal
      .filter(Boolean)
      .map((item) =>
        typeof item === 'string'
          ? { day: 'Horario', time: item }
          : { day: item.day || 'Horario', time: item.time || '' }
      )
      .filter((item) => item.time)
  }
  if (typeof timeVal === 'object') {
    return timeVal.time ? [{ day: timeVal.day || 'Horario', time: timeVal.time }] : []
  }
  if (typeof timeVal === 'string') {
    const trimmed = timeVal.trim()
    if (!trimmed) return []
    try {
      const parsed = JSON.parse(trimmed)
      if (Array.isArray(parsed) || (parsed && typeof parsed === 'object')) {
        return normalizeEventTimes(parsed)
      }
    } catch {
      // No es JSON, se trata como texto simple
    }
    return [{ day: 'Horario', time: trimmed }]
  }
  return [{ day: 'Horario', time: String(timeVal) }]
}

/**
 * Convierte cualquier valor del campo `time` a una cadena legible de una línea.
 * @param {string|Array|Object|null|undefined} timeVal
 * @param {string} [separator=', ']
 * @returns {string}
 */
export const formatTimeDisplay = (timeVal, separator = ', ') => {
  const list = normalizeEventTimes(timeVal)
  if (list.length === 0) return ''
  return list
    .map((item) =>
      item.day && item.day !== 'Horario' ? `${item.day}: ${item.time}` : item.time
    )
    .join(separator)
}

const pad2 = (n) => String(n).padStart(2, '0')

/**
 * Extrae un horario estructurado `HH:MM` (24h) desde strings como "20:00 hs", "8:30", "20:00".
 * Nunca devuelve texto libre inválido.
 * @param {string|null|undefined} raw
 * @param {string} [fallback='20:00']
 * @returns {string}
 */
export const parseTimeToHHMM = (raw, fallback = '20:00') => {
  if (!raw || typeof raw !== 'string') return fallback
  const match = raw.trim().match(/(\d{1,2})\s*[:.]\s*(\d{2})/)
  if (match) {
    const h = Math.min(23, Math.max(0, Number(match[1])))
    const m = Math.min(59, Math.max(0, Number(match[2])))
    return `${pad2(h)}:${pad2(m)}`
  }
  const hourOnly = raw.trim().match(/^(\d{1,2})(?:\s*hs?)?$/i)
  if (hourOnly) {
    const h = Math.min(23, Math.max(0, Number(hourOnly[1])))
    return `${pad2(h)}:00`
  }
  return fallback
}

/**
 * Suma o resta minutos (positivos o negativos) a un horario `HH:MM` con wrap de 24 horas.
 * @param {string} hhmm
 * @param {number} deltaMinutes
 * @returns {string}
 */
export const shiftTime = (hhmm, deltaMinutes) => {
  const clean = parseTimeToHHMM(hhmm, '20:00')
  const [h, m] = clean.split(':').map(Number)
  const total = (((h * 60 + m + deltaMinutes) % 1440) + 1440) % 1440
  const nextH = Math.floor(total / 60)
  const nextM = total % 60
  return `${pad2(nextH)}:${pad2(nextM)}`
}

/**
 * Formatea un horario `HH:MM` al formato estándar guardado y mostrado en el sitio (`"20:00 hs"`).
 * @param {string} hhmm
 * @returns {string}
 */
export const formatTimeHs = (hhmm) => `${parseTimeToHHMM(hhmm, '20:00')} hs`
