import { useState, useEffect } from 'react'
import { Plus, Pencil, Trash2, Save, X, Loader2, AlertCircle, Video } from 'lucide-react'
import { supabase } from '../../utils/supabase'
import useStore from '../../store/useStore'
import { sanitizeVideoEmbedUrl, sanitizeImageUrl } from '../../utils/urlSanitizer'
import { deleteStorageImageByUrl } from '../../utils/storageUpload'
import WebpImageField from './WebpImageField'
import AdminSectionGuide from './AdminSectionGuide'

const slugify = (str) =>
  String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

const EMPTY_MINISTRY = {
  title: '',
  slug: '',
  description: '',
  image: '',
  featured_video: '',
}

const EMPTY_VIDEO = {
  title: '',
  video_url: '',
  duration: '',
  thumbnail: '',
}

const inputClass =
  'w-full rounded-xl bg-canvas border border-ink/15 px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/60 focus:border-ink'

const MinistriesManager = () => {
  const { ministries, fetchMinistries, isLoadingMinistries } = useStore()
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(EMPTY_MINISTRY)
  const [videoMinistryId, setVideoMinistryId] = useState(null)
  const [videoForm, setVideoForm] = useState(EMPTY_VIDEO)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState(null)
  const [feedback, setFeedback] = useState(null)

  useEffect(() => {
    fetchMinistries({ force: true })
  }, [fetchMinistries])

  const openCreate = () => {
    setEditingId(null)
    setForm(EMPTY_MINISTRY)
    setError(null)
    setFeedback(null)
    setIsFormOpen(true)
  }

  const openEdit = (m) => {
    setEditingId(m.id)
    setForm({
      title: m.title || '',
      slug: m.slug || '',
      description: m.description || '',
      image: m.image || '',
      featured_video: m.featuredVideo || '',
    })
    setError(null)
    setFeedback(null)
    setIsFormOpen(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    setFeedback(null)

    const cleanSlug = slugify(form.slug || form.title)
    if (!form.title.trim() || !cleanSlug || !form.description.trim() || !form.image.trim()) {
      setError('Título, slug, descripción e imagen son obligatorios.')
      return
    }

    let safeFeaturedVideo = null
    if (form.featured_video.trim()) {
      safeFeaturedVideo = sanitizeVideoEmbedUrl(form.featured_video)
      if (!safeFeaturedVideo) {
        setError('El video destacado debe ser un enlace válido de YouTube o Vimeo.')
        return
      }
    }

    const safeImage = sanitizeImageUrl(form.image, '')
    if (!safeImage) {
      setError('La URL de imagen no es válida.')
      return
    }

    const payload = {
      title: form.title.trim(),
      slug: cleanSlug,
      description: form.description.trim(),
      image: safeImage,
      featured_video: safeFeaturedVideo,
    }

    setIsSaving(true)
    try {
      if (editingId) {
        const { error: updErr } = await supabase.from('ministries').update(payload).eq('id', editingId)
        if (updErr) throw updErr
        setFeedback('Ministerio actualizado.')
      } else {
        const { error: insErr } = await supabase.from('ministries').insert([payload])
        if (insErr) throw insErr
        setFeedback('Ministerio creado.')
      }
      await fetchMinistries({ force: true })
      setIsFormOpen(false)
      setEditingId(null)
    } catch (err) {
      setError(err.message || 'No se pudo guardar el ministerio.')
    } finally {
      setIsSaving(false)
    }
  }

  const handleDeleteMinistry = async (m) => {
    if (!window.confirm(`¿Eliminar el ministerio "${m.title}" y sus videos asociados?`)) return
    setError(null)
    try {
      const { error: delErr } = await supabase.from('ministries').delete().eq('id', m.id)
      if (delErr) throw delErr
      await deleteStorageImageByUrl(m.image)
      setFeedback(`Ministerio "${m.title}" eliminado.`)
      await fetchMinistries({ force: true })
    } catch (err) {
      setError(err.message || 'No se pudo eliminar el ministerio.')
    }
  }

  const handleAddGalleryVideo = async (e, ministryId) => {
    e.preventDefault()
    setError(null)
    setFeedback(null)

    const safeEmbed = sanitizeVideoEmbedUrl(videoForm.video_url)
    if (!safeEmbed) {
      setError('El enlace del video debe ser una URL válida de YouTube o Vimeo.')
      return
    }
    if (!videoForm.title.trim()) {
      setError('El título del video es obligatorio.')
      return
    }

    setIsSaving(true)
    try {
      const { error: insErr } = await supabase.from('ministry_gallery_videos').insert([
        {
          ministry_id: ministryId,
          title: videoForm.title.trim(),
          video_url: safeEmbed,
          duration: videoForm.duration.trim() || 'Video',
          thumbnail: sanitizeImageUrl(videoForm.thumbnail, '') || '/logo.webp',
        },
      ])
      if (insErr) throw insErr
      setVideoForm(EMPTY_VIDEO)
      setVideoMinistryId(null)
      setFeedback('Video agregado a la galería.')
      await fetchMinistries({ force: true })
    } catch (err) {
      setError(err.message || 'No se pudo agregar el video.')
    } finally {
      setIsSaving(false)
    }
  }

  const handleDeleteVideo = async (video) => {
    if (!window.confirm(`¿Eliminar el video "${video.title}"?`)) return
    try {
      const { error: delErr } = await supabase.from('ministry_gallery_videos').delete().eq('id', video.id)
      if (delErr) throw delErr
      setFeedback('Video eliminado.')
      await fetchMinistries({ force: true })
    } catch (err) {
      setError(err.message || 'No se pudo eliminar el video.')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink">
            Ministerios y Videos
          </h2>
          <p className="text-sm text-ink-muted mt-1">
            Gestioná cada ministerio, su portada WebP y su lista de videos de YouTube o Vimeo.
          </p>
        </div>
        <button type="button" onClick={openCreate} className="btn-primary w-fit">
          <Plus size={16} strokeWidth={2} /> Nuevo ministerio
        </button>
      </div>

      <AdminSectionGuide
        title="¿Para qué sirve Ministerios y Videos?"
        summary="Permite crear y editar las áreas de servicio de la iglesia, con su página propia (/ministerios/nombre) y su reproductor de videos."
        whereItAppears={['Página Ministerios', 'Detalle de cada Ministerio', 'Carrusel de Inicio']}
        tips={[
          'Podés pegar cualquier link normal de YouTube (watch?v=, youtu.be o Shorts) o Vimeo: se convierte automáticamente a un reproductor seguro.',
          'El "Slug URL" se genera solo a partir del nombre y define la dirección web (ej. /ministerios/jovenes).',
          'Tocá "+ Video" en cualquier ministerio para sumar predicaciones, testimonios o resúmenes a su galería.',
        ]}
      />

      {feedback && (
        <div
          role="status"
          className="p-4 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 dark:bg-emerald-950/60 dark:border-emerald-500/40 dark:text-emerald-200 text-sm font-semibold"
        >
          {feedback}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="p-4 rounded-xl bg-accent-soft border border-accent/30 text-accent text-sm font-semibold flex items-center gap-2"
        >
          <AlertCircle size={17} /> {error}
        </div>
      )}

      {isFormOpen && (
        <form
          onSubmit={handleSubmit}
          className="bg-surface rounded-2xl border border-ink/10 p-6 sm:p-8 shadow-sm space-y-5"
        >
          <div className="flex items-center justify-between border-b border-ink/10 pb-4">
            <h3 className="text-xl font-bold text-ink">
              {editingId ? 'Editar ministerio' : 'Nuevo ministerio'}
            </h3>
            <button
              type="button"
              onClick={() => setIsFormOpen(false)}
              className="p-2 rounded-full text-ink-muted hover:text-ink hover:bg-surface-muted"
              aria-label="Cerrar formulario"
            >
              <X size={20} />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="min-title" className="block text-sm font-semibold text-ink">
                Nombre del Ministerio *
              </label>
              <input
                id="min-title"
                type="text"
                required
                value={form.title}
                onChange={(e) =>
                  setForm({
                    ...form,
                    title: e.target.value,
                    slug: editingId ? form.slug : slugify(e.target.value),
                  })
                }
                className={inputClass}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="min-slug" className="block text-sm font-semibold text-ink">
                Slug URL *
              </label>
              <input
                id="min-slug"
                type="text"
                required
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: slugify(e.target.value) })}
                placeholder="reuniones-especiales"
                className={`${inputClass} font-mono`}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="min-desc" className="block text-sm font-semibold text-ink">
              Descripción *
            </label>
            <textarea
              id="min-desc"
              rows={3}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className={inputClass}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="min-video" className="block text-sm font-semibold text-ink">
              Video Destacado (URL de YouTube o Vimeo)
            </label>
            <input
              id="min-video"
              type="url"
              value={form.featured_video}
              onChange={(e) => setForm({ ...form, featured_video: e.target.value })}
              placeholder="https://www.youtube.com/watch?v=..."
              className={inputClass}
            />
          </div>

          <WebpImageField
            id="min-image"
            label="Portada del Ministerio *"
            value={form.image}
            onChange={(url) => setForm({ ...form, image: url })}
            folder="ministries"
            recommendedSize="Recomendado: 1200 × 750 px (horizontal 16:10)"
          />

          <div className="flex justify-end gap-3 pt-4 border-t border-ink/10">
            <button
              type="button"
              onClick={() => setIsFormOpen(false)}
              className="btn-outline-dark py-2.5 px-5 text-xs"
            >
              Cancelar
            </button>
            <button type="submit" disabled={isSaving} className="btn-primary py-2.5 px-6 text-xs disabled:opacity-50">
              {isSaving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
              Guardar
            </button>
          </div>
        </form>
      )}

      {isLoadingMinistries ? (
        <div className="space-y-4">
          {[0, 1].map((i) => (
            <div key={i} className="h-32 rounded-2xl bg-surface border border-ink/10 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {ministries.map((m) => (
            <div key={m.id} className="bg-surface rounded-2xl border border-ink/10 p-5 sm:p-6 space-y-4 shadow-sm">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <span className="text-xs font-mono text-ink-muted">/ministerios/{m.slug}</span>
                  <h3 className="text-lg font-bold text-ink">{m.title}</h3>
                  <p className="text-sm text-ink-muted mt-1 line-clamp-2">{m.description}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setVideoMinistryId(videoMinistryId === m.id ? null : m.id)
                      setVideoForm(EMPTY_VIDEO)
                    }}
                    className="px-3.5 py-2 rounded-full border border-ink/15 text-ink hover:bg-ink hover:text-surface text-xs font-semibold transition-colors inline-flex items-center gap-1.5"
                  >
                    <Video size={14} strokeWidth={1.75} /> + Video ({m.galleryVideos?.length || 0})
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(m)}
                    className="px-3.5 py-2 rounded-full border border-ink/15 text-ink hover:bg-ink hover:text-surface text-xs font-semibold transition-colors inline-flex items-center gap-1.5"
                  >
                    <Pencil size={13} strokeWidth={1.75} /> Editar
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteMinistry(m)}
                    className="px-3.5 py-2 rounded-full bg-accent-soft text-accent hover:bg-accent hover:text-white text-xs font-semibold transition-colors inline-flex items-center gap-1.5"
                  >
                    <Trash2 size={13} strokeWidth={1.75} /> Eliminar
                  </button>
                </div>
              </div>

              {videoMinistryId === m.id && (
                <form
                  onSubmit={(e) => handleAddGalleryVideo(e, m.id)}
                  className="p-5 rounded-xl bg-canvas border border-ink/10 space-y-4"
                >
                  <h4 className="text-sm font-bold text-accent">Agregar video a {m.title}</h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <input
                      type="text"
                      required
                      value={videoForm.title}
                      onChange={(e) => setVideoForm({ ...videoForm, title: e.target.value })}
                      placeholder="Título del video *"
                      className="rounded-xl bg-surface border border-ink/15 px-3.5 py-2 text-xs text-ink"
                    />
                    <input
                      type="url"
                      required
                      value={videoForm.video_url}
                      onChange={(e) => setVideoForm({ ...videoForm, video_url: e.target.value })}
                      placeholder="URL YouTube o Vimeo *"
                      className="rounded-xl bg-surface border border-ink/15 px-3.5 py-2 text-xs text-ink"
                    />
                    <input
                      type="text"
                      value={videoForm.duration}
                      onChange={(e) => setVideoForm({ ...videoForm, duration: e.target.value })}
                      placeholder="Duración (ej: 45 min)"
                      className="rounded-xl bg-surface border border-ink/15 px-3.5 py-2 text-xs text-ink"
                    />
                  </div>
                  <WebpImageField
                    id={`vid-thumb-${m.id}`}
                    label="Miniatura del video"
                    value={videoForm.thumbnail}
                    onChange={(url) => setVideoForm({ ...videoForm, thumbnail: url })}
                    folder="ministries"
                    maxWidth={800}
                    recommendedSize="Recomendado: 800 × 500 px (horizontal 16:10)"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setVideoMinistryId(null)}
                      className="btn-outline-dark py-2 px-4 text-xs"
                    >
                      Cancelar
                    </button>
                    <button type="submit" disabled={isSaving} className="btn-primary py-2 px-5 text-xs">
                      Guardar video
                    </button>
                  </div>
                </form>
              )}

              {m.galleryVideos && m.galleryVideos.length > 0 && (
                <div className="pt-4 border-t border-ink/10 space-y-2.5">
                  <span className="text-xs font-semibold text-ink-muted">Videos en galería</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {m.galleryVideos.map((v) => (
                      <div
                        key={v.id}
                        className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-canvas border border-ink/10 text-xs"
                      >
                        <span className="truncate font-semibold text-ink">{v.title}</span>
                        <button
                          type="button"
                          onClick={() => handleDeleteVideo(v)}
                          className="text-accent hover:opacity-75 flex-shrink-0 p-1"
                          aria-label={`Eliminar video ${v.title}`}
                        >
                          <Trash2 size={14} strokeWidth={1.75} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default MinistriesManager
