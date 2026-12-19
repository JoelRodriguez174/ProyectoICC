import { supabase, isSupabaseConfigured } from './supabase'
import { convertImageToWebp } from './imageToWebp'

export const MEDIA_BUCKET = 'media'

/**
 * Convierte cualquier imagen seleccionada por el admin a formato WebP optimizado
 * y la sube al bucket público `media` en Supabase Storage.
 *
 * @param {File} file
 * @param {string} folder - Subcarpeta lógica (ej. 'events', 'ministries', 'churches')
 * @param {Object} [options]
 * @returns {Promise<{ publicUrl: string, path: string, originalSize: number, webpSize: number }>}
 */
export const uploadWebpImage = async (file, folder = 'general', options = {}) => {
  if (!isSupabaseConfigured) {
    throw new Error('Supabase no está configurado en este entorno.')
  }

  const { file: webpFile, originalSize, webpSize } = await convertImageToWebp(file, options)

  const safeFolder = folder.replace(/[^a-z0-9-_]/gi, '').toLowerCase() || 'general'
  const uniqueId =
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID().slice(0, 8)
      : String(Date.now())
  const filePath = `${safeFolder}/${Date.now()}-${uniqueId}-${webpFile.name}`

  const { error: uploadError } = await supabase.storage
    .from(MEDIA_BUCKET)
    .upload(filePath, webpFile, {
      contentType: 'image/webp',
      cacheControl: '31536000',
      upsert: false,
    })

  if (uploadError) {
    throw new Error(uploadError.message || 'No se pudo subir la imagen a Storage.')
  }

  const { data } = supabase.storage.from(MEDIA_BUCKET).getPublicUrl(filePath)

  return {
    publicUrl: data.publicUrl,
    path: filePath,
    originalSize,
    webpSize,
  }
}
