/**
 * Utilidades de seguridad para validar y sanitizar URLs externas (videos embebidos e imágenes).
 * Evita inyección de esquemas peligrosos (`javascript:`, `data:` en iframes) o hosts no confiables.
 */

const ALLOWED_VIDEO_HOSTS = new Set([
  'www.youtube.com',
  'youtube.com',
  'youtu.be',
  'www.youtube-nocookie.com',
  'youtube-nocookie.com',
  'player.vimeo.com',
  'vimeo.com',
])

const ALLOWED_IMAGE_PROTOCOLS = new Set(['https:', 'http:'])

/**
 * Convierte un enlace de YouTube o Vimeo (watch, share, shorts o embed) en una URL embed segura.
 * Retorna null si la URL no es válida o no pertenece a un proveedor permitido.
 *
 * @param {string} rawUrl
 * @returns {string|null}
 */
export const sanitizeVideoEmbedUrl = (rawUrl) => {
  if (!rawUrl || typeof rawUrl !== 'string') return null
  const trimmed = rawUrl.trim()
  if (!trimmed) return null

  let parsed
  try {
    parsed = new URL(trimmed)
  } catch {
    return null
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return null
  }

  const host = parsed.hostname.toLowerCase()
  if (!ALLOWED_VIDEO_HOSTS.has(host)) {
    return null
  }

  // YouTube short link: https://youtu.be/<id>
  if (host === 'youtu.be') {
    const id = parsed.pathname.split('/').filter(Boolean)[0]
    if (!id || !/^[a-zA-Z0-9_-]{6,20}$/.test(id)) return null
    return `https://www.youtube-nocookie.com/embed/${id}`
  }

  // YouTube estándar / nocookie
  if (host.includes('youtube')) {
    if (parsed.pathname.startsWith('/embed/')) {
      const id = parsed.pathname.split('/')[2]
      if (!id || !/^[a-zA-Z0-9_-]{6,20}$/.test(id)) return null
      return `https://www.youtube-nocookie.com/embed/${id}`
    }
    if (parsed.pathname === '/watch') {
      const id = parsed.searchParams.get('v')
      if (!id || !/^[a-zA-Z0-9_-]{6,20}$/.test(id)) return null
      return `https://www.youtube-nocookie.com/embed/${id}`
    }
    if (parsed.pathname.startsWith('/shorts/')) {
      const id = parsed.pathname.split('/')[2]
      if (!id || !/^[a-zA-Z0-9_-]{6,20}$/.test(id)) return null
      return `https://www.youtube-nocookie.com/embed/${id}`
    }
    return null
  }

  // Vimeo
  if (host === 'player.vimeo.com' && parsed.pathname.startsWith('/video/')) {
    const id = parsed.pathname.split('/')[2]
    if (!id || !/^\d+$/.test(id)) return null
    return `https://player.vimeo.com/video/${id}`
  }

  if (host === 'vimeo.com') {
    const id = parsed.pathname.split('/').filter(Boolean)[0]
    if (!id || !/^\d+$/.test(id)) return null
    return `https://player.vimeo.com/video/${id}`
  }

  return null
}

/**
 * Valida una URL de imagen (permite rutas locales `/` o URLs http/https válidas).
 * Bloquea `javascript:`, `data:text/html`, etc.
 *
 * @param {string} rawUrl
 * @param {string} [fallback='']
 * @returns {string}
 */
export const sanitizeImageUrl = (rawUrl, fallback = '') => {
  if (!rawUrl || typeof rawUrl !== 'string') return fallback
  const trimmed = rawUrl.trim()
  if (!trimmed) return fallback

  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed
  }

  try {
    const parsed = new URL(trimmed)
    if (ALLOWED_IMAGE_PROTOCOLS.has(parsed.protocol)) {
      return parsed.toString()
    }
  } catch {
    return fallback
  }

  return fallback
}
