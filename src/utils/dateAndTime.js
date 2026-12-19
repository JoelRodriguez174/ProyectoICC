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
