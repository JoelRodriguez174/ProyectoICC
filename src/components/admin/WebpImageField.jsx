import { useState, useRef } from 'react'
import { Upload, Loader2, CheckCircle2, AlertCircle, X, Image as ImageIcon } from 'lucide-react'
import { uploadWebpImage } from '../../utils/storageUpload'
import { formatBytes } from '../../utils/imageToWebp'
import { sanitizeImageUrl } from '../../utils/urlSanitizer'

/**
 * Campo reutilizable para imágenes en el panel Admin.
 * Acepta cualquier imagen (JPG, PNG, WebP, etc.) y la convierte automáticamente a WebP
 * en el navegador antes de subirla a Supabase Storage (`media/<folder>`).
 */
const WebpImageField = ({
  id,
  label,
  value = '',
  onChange,
  folder = 'general',
  maxWidth = 1600,
  recommendedSize = 'Recomendado: 1200 × 800 px',
  placeholder = 'https://... o subí cualquier foto (JPG, PNG, WebP)',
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
        `Optimizada automáticamente a WebP: ${formatBytes(result.originalSize)} → ${formatBytes(result.webpSize)} (-${savedPct}%)`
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
      <label htmlFor={id} className="block text-sm font-semibold text-ink">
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
          className="flex-1 rounded-xl bg-canvas border border-ink/15 px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/60 focus:border-ink"
        />

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
          aria-label={`Subir ${label}`}
        />

        <button
          type="button"
          disabled={isUploading}
          onClick={() => fileInputRef.current?.click()}
          className="btn-dark py-2.5 px-4 text-xs disabled:opacity-50"
        >
          {isUploading ? (
            <>
              <Loader2 size={14} className="animate-spin" /> Optimizando...
            </>
          ) : (
            <>
              <Upload size={14} strokeWidth={1.75} /> Subir imagen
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
            className="px-3 py-2.5 rounded-full border border-ink/15 text-ink-muted hover:text-ink hover:border-ink transition-colors flex items-center justify-center"
            aria-label="Quitar imagen"
          >
            <X size={16} />
          </button>
        )}
      </div>

      <p className="text-xs text-ink-muted flex flex-wrap items-center gap-x-2 gap-y-0.5 leading-relaxed">
        <span className="inline-flex items-center gap-1 font-medium text-ink/80">
          <ImageIcon size={12} strokeWidth={1.75} className="text-accent" />
          {recommendedSize}
        </span>
        <span>· Acepta JPG, PNG o WebP (se convierte y comprime automáticamente al subirla).</span>
      </p>

      {uploadInfo && (
        <p className="text-xs text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5 font-medium">
          <CheckCircle2 size={14} /> {uploadInfo}
        </p>
      )}

      {uploadError && (
        <p role="alert" className="text-xs text-accent flex items-center gap-1.5 font-medium">
          <AlertCircle size={14} /> {uploadError}
        </p>
      )}

      {safePreview && (
        <div className="relative w-36 h-22 rounded-xl border border-ink/15 overflow-hidden bg-surface-muted">
          <img src={safePreview} alt="Vista previa" className="w-full h-full object-cover" />
        </div>
      )}
    </div>
  )
}

export default WebpImageField
