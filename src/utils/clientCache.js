const CACHE_PREFIX = 'iccvm-cache-v1:'

/**
 * TTL escalonados según la frecuencia de cambio de cada colección:
 * - events: 15 minutos
 * - regularServices / calendarSettings: 1 hora
 * - ministries / churches: 2 horas
 */
export const CACHE_TTL = {
  events: 15 * 60 * 1000,
  regularServices: 60 * 60 * 1000,
  calendarSettings: 60 * 60 * 1000,
  ministries: 2 * 60 * 60 * 1000,
  churches: 2 * 60 * 60 * 1000,
}

/**
 * Lee una entrada cacheada en localStorage indicando si sigue fresca dentro de su TTL.
 * Permite patrón stale-while-revalidate: si expiró, devuelve `isFresh: false` junto al dato previo.
 */
export const readCache = (key, ttlMs, now = Date.now()) => {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(`${CACHE_PREFIX}${key}`)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed.ts !== 'number' || !('data' in parsed)) return null
    const age = now - parsed.ts
    return {
      data: parsed.data,
      isFresh: age >= 0 && age < ttlMs,
    }
  } catch {
    return null
  }
}

export const writeCache = (key, data, now = Date.now()) => {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(`${CACHE_PREFIX}${key}`, JSON.stringify({ ts: now, data }))
  } catch {
    // QuotaExceededError o navegación privada: fallar en silencio
  }
}

export const clearCache = (key) => {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.removeItem(`${CACHE_PREFIX}${key}`)
  } catch {
    // ignorar
  }
}
