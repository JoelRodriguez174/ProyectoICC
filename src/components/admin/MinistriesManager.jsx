import { useState, useEffect } from 'react'
import { Plus, Pencil, Trash2, Save, X, Loader2, AlertCircle, Video } from 'lucide-react'
import { supabase } from '../../utils/supabase'
import useStore from '../../store/useStore'
import { sanitizeVideoEmbedUrl, sanitizeImageUrl } from '../../utils/urlSanitizer'
import WebpImageField from './WebpImageField'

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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <h2 className="text-2xl font-black uppercase tracking-tight">Ministerios y Videos</h2>
          <p className="text-xs text-white/60 mt-1">
            Todos los enlaces de YouTube/Vimeo se convierten automáticamente a formato embed seguro (`youtube-nocookie.com`).
          </p>
        </div>
        <button type="button" onClick={openCreate} className="btn-primary-door">
          <Plus size={16} /> NUEVO MINISTERIO
        </button>
      </div>

      {feedback && (
        <div role="status" className="p-3.5 bg-green-950/60 border border-green-500 text-green-200 text-xs font-bold">
          {feedback}
        </div>
      )}

      {error && (
        <div role="alert" className="p-3.5 bg-red-950/60 border border-red-500 text-red-200 text-xs font-bold flex items-center gap-2">
          <AlertCircle size={16} /> {error}
        </div>
      )}

      {isFormOpen && (
        <form onSubmit={handleSubmit} className="bg-zinc-950 border-2 border-white/20 p-6 md:p-8 space-y-5">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <h3 className="text-lg font-black uppercase tracking-wider">
              {editingId ? 'Editar Ministerio' : 'Nuevo Ministerio'}
            </h3>
            <button type="button" onClick={() => setIsFormOpen(false)} className="p-2 text-white/60 hover:text-white">
              <X size={20} />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="min-title" className="block text-[11px] font-black uppercase tracking-widest mb-1.5">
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
                className="w-full bg-zinc-900 border border-white/20 px-3 py-2.5 text-sm text-white"
              />
            </div>

            <div>
              <label htmlFor="min-slug" className="block text-[11px] font-black uppercase tracking-widest mb-1.5">
                Slug URL *
              </label>
              <input
                id="min-slug"
                type="text"
                required
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: slugify(e.target.value) })}
                placeholder="reuniones-especiales"
                className="w-full bg-zinc-900 border border-white/20 px-3 py-2.5 text-sm text-white font-mono"
              />
            </div>
          </div>

          <div>
            <label htmlFor="min-desc" className="block text-[11px] font-black uppercase tracking-widest mb-1.5">
              Descripción *
            </label>
            <textarea
              id="min-desc"
              rows={3}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full bg-zinc-900 border border-white/20 px-3 py-2.5 text-sm text-white"
            />
          </div>

          <div>
            <label htmlFor="min-video" className="block text-[11px] font-black uppercase tracking-widest mb-1.5">
              Video Destacado (URL de YouTube o Vimeo)
            </label>
            <input
              id="min-video"
              type="url"
              value={form.featured_video}
              onChange={(e) => setForm({ ...form, featured_video: e.target.value })}
              placeholder="https://www.youtube.com/watch?v=..."
              className="w-full bg-zinc-900 border border-white/20 px-3 py-2.5 text-sm text-white"
            />
          </div>

          <WebpImageField
            id="min-image"
            label="Portada del Ministerio (WebP) *"
            value={form.image}
            onChange={(url) => setForm({ ...form, image: url })}
            folder="ministries"
          />

          <div className="flex justify-end gap-3 pt-4 border-t border-white/10">
            <button
              type="button"
              onClick={() => setIsFormOpen(false)}
              className="px-6 py-3 border border-white/20 text-xs font-black uppercase tracking-widest"
            >
              Cancelar
            </button>
            <button type="submit" disabled={isSaving} className="btn-primary-door disabled:opacity-50">
              {isSaving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
              GUARDAR
            </button>
          </div>
        </form>
      )}

      {isLoadingMinistries ? (
        <div className="py-12 text-center text-white/50 text-xs font-bold uppercase tracking-widest animate-pulse">
          Cargando ministerios...
        </div>
      ) : (
        <div className="space-y-4">
          {ministries.map((m) => (
            <div key={m.id} className="bg-zinc-950 border border-white/15 p-5 space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <span className="text-[10px] font-mono text-white/50">/ministerios/{m.slug}</span>
                  <h3 className="text-lg font-black uppercase">{m.title}</h3>
                  <p className="text-xs text-white/60 mt-1 line-clamp-2">{m.description}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setVideoMinistryId(videoMinistryId === m.id ? null : m.id)
                      setVideoForm(EMPTY_VIDEO)
                    }}
                    className="px-3 py-2 border border-white/20 hover:bg-white hover:text-black text-[11px] font-black uppercase tracking-widest flex items-center gap-1.5"
                  >
                    <Video size={14} /> + Video ({m.galleryVideos?.length || 0})
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(m)}
                    className="px-3 py-2 border border-white/20 hover:bg-white hover:text-black text-[11px] font-black uppercase tracking-widest flex items-center gap-1.5"
                  >
                    <Pencil size={14} /> Editar
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteMinistry(m)}
                    className="px-3 py-2 border border-red-500/40 text-red-400 hover:bg-red-600 hover:text-white text-[11px] font-black uppercase tracking-widest flex items-center gap-1.5"
                  >
                    <Trash2 size={14} /> Eliminar
                  </button>
                </div>
              </div>

              {videoMinistryId === m.id && (
                <form
                  onSubmit={(e) => handleAddGalleryVideo(e, m.id)}
                  className="p-4 bg-white/5 border border-white/10 space-y-3"
                >
                  <h4 className="text-xs font-black uppercase tracking-widest text-red-400">
                    Agregar video a {m.title}
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <input
                      type="text"
                      required
                      value={videoForm.title}
                      onChange={(e) => setVideoForm({ ...videoForm, title: e.target.value })}
                      placeholder="Título del video *"
                      className="bg-zinc-900 border border-white/20 px-3 py-2 text-xs text-white"
                    />
                    <input
                      type="url"
                      required
                      value={videoForm.video_url}
                      onChange={(e) => setVideoForm({ ...videoForm, video_url: e.target.value })}
                      placeholder="URL YouTube o Vimeo *"
                      className="bg-zinc-900 border border-white/20 px-3 py-2 text-xs text-white"
                    />
                    <input
                      type="text"
                      value={videoForm.duration}
                      onChange={(e) => setVideoForm({ ...videoForm, duration: e.target.value })}
                      placeholder="Duración (ej: 45 min)"
                      className="bg-zinc-900 border border-white/20 px-3 py-2 text-xs text-white"
                    />
                  </div>
                  <WebpImageField
                    id={`vid-thumb-${m.id}`}
                    label="Miniatura (WebP)"
                    value={videoForm.thumbnail}
                    onChange={(url) => setVideoForm({ ...videoForm, thumbnail: url })}
                    folder="ministries"
                    maxWidth={800}
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setVideoMinistryId(null)}
                      className="px-4 py-2 text-xs font-bold uppercase border border-white/20"
                    >
                      Cancelar
                    </button>
                    <button type="submit" disabled={isSaving} className="btn-primary-door py-2 px-4">
                      GUARDAR VIDEO
                    </button>
                  </div>
                </form>
              )}

              {m.galleryVideos && m.galleryVideos.length > 0 && (
                <div className="pt-3 border-t border-white/10 space-y-2">
                  <span className="text-[10px] font-black uppercase tracking-widest text-white/50">
                    Videos en galería
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {m.galleryVideos.map((v) => (
                      <div
                        key={v.id}
                        className="flex items-center justify-between gap-2 p-2.5 bg-white/5 border border-white/10 text-xs"
                      >
                        <span className="truncate font-bold">{v.title}</span>
                        <button
                          type="button"
                          onClick={() => handleDeleteVideo(v)}
                          className="text-red-400 hover:text-red-300 flex-shrink-0"
                          aria-label={`Eliminar video ${v.title}`}
                        >
                          <Trash2 size={14} />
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
