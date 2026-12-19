import { describe, it, expect } from 'vitest'
import { sanitizeVideoEmbedUrl, sanitizeImageUrl } from '../../src/utils/urlSanitizer'

describe('urlSanitizer (Seguridad XSS / iframes)', () => {
  it('convierte enlaces válidos de YouTube y Vimeo a URLs embed seguras', () => {
    expect(sanitizeVideoEmbedUrl('https://www.youtube.com/watch?v=dQw4w9WgXcQ')).toBe(
      'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ'
    )
    expect(sanitizeVideoEmbedUrl('https://youtu.be/dQw4w9WgXcQ')).toBe(
      'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ'
    )
    expect(sanitizeVideoEmbedUrl('https://www.youtube.com/shorts/dQw4w9WgXcQ')).toBe(
      'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ'
    )
    expect(sanitizeVideoEmbedUrl('https://vimeo.com/123456789')).toBe(
      'https://player.vimeo.com/video/123456789'
    )
  })

  it('rechaza esquemas peligrosos y hosts no autorizados en iframes de video', () => {
    expect(sanitizeVideoEmbedUrl('javascript:alert(1)')).toBeNull()
    expect(sanitizeVideoEmbedUrl('data:text/html,<script>alert(1)</script>')).toBeNull()
    expect(sanitizeVideoEmbedUrl('https://evil.example/embed/123')).toBeNull()
    expect(sanitizeVideoEmbedUrl('https://youtube.com.evil.com/watch?v=dQw4w9WgXcQ')).toBeNull()
    expect(sanitizeVideoEmbedUrl('')).toBeNull()
  })

  it('valida URLs de imágenes y bloquea protocolos inseguros o protocol-relative', () => {
    expect(sanitizeImageUrl('/logo.webp')).toBe('/logo.webp')
    expect(sanitizeImageUrl('https://images.unsplash.com/photo-1?fm=webp')).toBe(
      'https://images.unsplash.com/photo-1?fm=webp'
    )
    expect(sanitizeImageUrl('javascript:alert(1)', '/fallback.webp')).toBe('/fallback.webp')
    expect(sanitizeImageUrl('//evil.com/x.png', '/fallback.webp')).toBe('/fallback.webp')
  })
})
