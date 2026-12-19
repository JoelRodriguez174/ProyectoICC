/**
 * Convierte cualquier imagen (File / Blob) a formato WebP en el navegador
 * redimensionando opcionalmente al máximo indicado para reducir peso.
 *
 * @param {File|Blob} file - Archivo de imagen original
 * @param {Object} [options]
 * @param {number} [options.maxWidth=1600] - Ancho máximo en píxeles
 * @param {number} [options.maxHeight=1600] - Alto máximo en píxeles
 * @param {number} [options.quality=0.82] - Calidad WebP (0 a 1)
 * @returns {Promise<{ blob: Blob, file: File, width: number, height: number, originalSize: number, webpSize: number }>}
 */
export const convertImageToWebp = async (
  file,
  { maxWidth = 1600, maxHeight = 1600, quality = 0.82 } = {}
) => {
  if (!file) {
    throw new Error('No se seleccionó ningún archivo de imagen.')
  }

  if (file.type && !file.type.startsWith('image/')) {
    throw new Error('El archivo seleccionado no es una imagen válida.')
  }

  const MAX_INPUT_BYTES = 15 * 1024 * 1024 // 15 MB límite de seguridad antes de decodificar
  if (file.size > MAX_INPUT_BYTES) {
    throw new Error('La imagen supera el límite máximo permitido de 15 MB.')
  }

  const objectUrl = URL.createObjectURL(file)

  try {
    const img = await new Promise((resolve, reject) => {
      const image = new Image()
      image.onload = () => resolve(image)
      image.onerror = () => reject(new Error('No se pudo leer la imagen seleccionada.'))
      image.src = objectUrl
    })

    let { width, height } = img
    const ratio = Math.min(maxWidth / width, maxHeight / height, 1)
    width = Math.max(1, Math.round(width * ratio))
    height = Math.max(1, Math.round(height * ratio))

    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height

    const ctx = canvas.getContext('2d')
    if (!ctx) {
      throw new Error('El navegador no soporta conversión de imágenes con Canvas.')
    }

    ctx.drawImage(img, 0, 0, width, height)

    const blob = await new Promise((resolve, reject) => {
      canvas.toBlob(
        (result) => {
          if (!result) {
            reject(new Error('Error al codificar la imagen a formato WebP.'))
            return
          }
          resolve(result)
        },
        'image/webp',
        quality
      )
    })

    const baseName = (file.name || 'imagen')
      .replace(/\.[^/.]+$/, '')
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'imagen'

    const webpFile = new File([blob], `${baseName}.webp`, { type: 'image/webp' })

    return {
      blob,
      file: webpFile,
      width,
      height,
      originalSize: file.size,
      webpSize: blob.size,
    }
  } finally {
    URL.revokeObjectURL(objectUrl)
  }
}

/**
 * Formatea bytes a texto legible (KB / MB).
 */
export const formatBytes = (bytes) => {
  if (!Number.isFinite(bytes) || bytes < 0) return '0 B'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}
