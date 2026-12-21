import { supabase, isSupabaseConfigured } from './supabase'
import { convertImageToWebp } from './imageToWebp'

export const MEDIA_BUCKET = 'media'

const PUBLIC_BUCKET_MARKER = `/storage/v1/object/public/${MEDIA_BUCKET}/`

/**
 * Extrae el path interno dentro del bucket `media` si la URL pertenece a nuestro Storage.
 */
export const extractMediaStoragePath = (publicUrl) => {
  if (!publicUrl || typeof publicUrl !== 'string') return null
  const idx = publicUrl.indexOf(PUBLIC_BUCKET_MARKER)
  if (idx === -1) return null
  const rawPath = publicUrl.slice(idx + PUBLIC_BUCKET_MARKER.length).split('?')[0]
  try {
    return decodeURIComponent(rawPath)
  } catch {
    return rawPath
  }
}

/**
 * Convierte cualquier imagen seleccionada por el admin a formato WebP optimizado
 * y la sube al bucket público `media` en Supabase Storage.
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

/**
 * Elimina de Supabase Storage una imagen del bucket `media` para evitar archivos huérfanos.
 * No lanza error si la URL es externa (ej. Unsplash) o ya no existe.
 */
export const deleteStorageImageByUrl = async (publicUrl) => {
  if (!isSupabaseConfigured) return false
  const storagePath = extractMediaStoragePath(publicUrl)
  if (!storagePath) return false

  try {
    const { error } = await supabase.storage.from(MEDIA_BUCKET).remove([storagePath])
    return !error
  } catch {
    return false
  }
}
