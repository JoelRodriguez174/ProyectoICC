import { useState, useRef } from 'react'
import { Upload, Loader2, CheckCircle2, AlertCircle, X } from 'lucide-react'
import { uploadWebpImage } from '../../utils/storageUpload'
import { formatBytes } from '../../utils/imageToWebp'
import { sanitizeImageUrl } from '../../utils/urlSanitizer'

/**
 * Campo reutilizable para imágenes en el panel Admin.
 * Permite subir cualquier imagen convirtiéndola automáticamente a WebP en cliente
 * antes de subirla a Supabase Storage (`media/<folder>`), o ingresar una URL validada.
 */
const WebpImageField = ({
  id,
  label,
  value = '',
  onChange,
  folder = 'general',
  maxWidth = 1600,
  placeholder = 'https://... o subí una imagen (se convertirá a WebP)',
}) => {
  const [isUploading, setIsUploading] = useState(false)
  const [uploadInfo, setUploadInfo] = useState(null)
  const [uploadError, setUploadError] = useState(null)
  const fileInputRef = useRef(null)

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    setIsUploading(true)
    setUploadError(null)
    setUploadInfo(null)

    try {
      const result = await uploadWebpImage(file, folder, { maxWidth, maxHeight: maxWidth, quality: 0.82 })
      onChange(result.publicUrl)
      const savedPct =
        result.originalSize > 0
          ? Math.max(0, Math.round((1 - result.webpSize / result.originalSize) * 100))
          : 0
      setUploadInfo(
        `WebP optimizado: ${formatBytes(result.originalSize)} → ${formatBytes(result.webpSize)} (-${savedPct}%)`
      )
    } catch (err) {
      setUploadError(err.message || 'No se pudo procesar o subir la imagen.')
    } finally {
      setIsUploading(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  const safePreview = sanitizeImageUrl(value, '')

  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block text-[11px] font-black uppercase tracking-widest text-white/80">
        {label}
      </label>

      <div className="flex flex-col sm:flex-row gap-2">
        <input
          id={id}
          type="url"
          value={value || ''}
          onChange={(e) => {
            setUploadInfo(null)
            setUploadError(null)
            onChange(e.target.value)
          }}
          placeholder={placeholder}
          className="flex-1 bg-zinc-900 border border-white/20 px-3 py-2.5 text-sm text-white placeholder:text-white/30 focus:border-white"
        />

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
          aria-label={`Subir ${label} en WebP`}
        />

        <button
          type="button"
          disabled={isUploading}
          onClick={() => fileInputRef.current?.click()}
          className="px-4 py-2.5 bg-white text-black text-xs font-black uppercase tracking-widest hover:bg-neutral-200 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {isUploading ? (
            <>
              <Loader2 size={14} className="animate-spin" /> Convirtiendo...
            </>
          ) : (
            <>
              <Upload size={14} /> Subir WebP
            </>
          )}
        </button>

        {value && (
          <button
            type="button"
            onClick={() => {
              onChange('')
              setUploadInfo(null)
              setUploadError(null)
            }}
            className="px-3 py-2.5 border border-white/20 text-white/70 hover:text-white hover:border-white transition-colors flex items-center justify-center"
            aria-label="Quitar imagen"
          >
            <X size={16} />
          </button>
        )}
      </div>

      {uploadInfo && (
        <p className="text-xs text-green-400 flex items-center gap-1.5 font-medium">
          <CheckCircle2 size={14} /> {uploadInfo}
        </p>
      )}

      {uploadError && (
        <p role="alert" className="text-xs text-red-400 flex items-center gap-1.5 font-medium">
          <AlertCircle size={14} /> {uploadError}
        </p>
      )}

      {safePreview && (
        <div className="relative w-32 h-20 border border-white/20 overflow-hidden bg-black">
          <img src={safePreview} alt="Vista previa" className="w-full h-full object-cover" />
        </div>
      )}
    </div>
  )
}

export default WebpImageField
