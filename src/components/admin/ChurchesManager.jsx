import { useState, useEffect } from 'react'
import { Plus, Pencil, Trash2, Save, X, Loader2, AlertCircle, MapPin } from 'lucide-react'
import { supabase } from '../../utils/supabase'
import useStore from '../../store/useStore'
import { sanitizeImageUrl } from '../../utils/urlSanitizer'
import { deleteStorageImageByUrl } from '../../utils/storageUpload'
import WebpImageField from './WebpImageField'
import AdminSectionGuide from './AdminSectionGuide'

const EMPTY_CHURCH = {
  name: '',
  city: '',
  address: '',
  details: '',
  image: '',
}

const inputClass =
  'w-full rounded-xl bg-canvas border border-ink/15 px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/60 focus:border-ink'

const ChurchesManager = () => {
  const { churches, fetchChurches, isLoadingChurches } = useStore()
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(EMPTY_CHURCH)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState(null)
  const [feedback, setFeedback] = useState(null)

  useEffect(() => {
    fetchChurches({ force: true })
  }, [fetchChurches])

  const openCreate = () => {
    setEditingId(null)
    setForm(EMPTY_CHURCH)
    setError(null)
    setFeedback(null)
    setIsFormOpen(true)
  }

  const openEdit = (church) => {
    setEditingId(church.id)
    setForm({
      name: church.name || '',
      city: church.city || '',
      address: church.address || '',
      details: church.details || '',
      image: church.image || '',
    })
    setError(null)
    setFeedback(null)
    setIsFormOpen(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    setFeedback(null)

    if (!form.name.trim() || !form.city.trim()) {
      setError('El nombre y la ciudad son obligatorios.')
      return
    }

    const payload = {
      name: form.name.trim(),
      city: form.city.trim(),
      address: form.address.trim(),
      details: form.details.trim(),
      image: sanitizeImageUrl(form.image, '') || '/logo.webp',
    }

    setIsSaving(true)
    try {
      if (editingId) {
        const { error: updErr } = await supabase
          .from('church_locations')
          .update(payload)
          .eq('id', editingId)
        if (updErr) throw updErr
        setFeedback('Sede actualizada correctamente.')
      } else {
        const { error: insErr } = await supabase.from('church_locations').insert([payload])
        if (insErr) throw insErr
        setFeedback('Sede creada correctamente.')
      }
      await fetchChurches({ force: true })
      setIsFormOpen(false)
      setEditingId(null)
    } catch (err) {
      setError(err.message || 'No se pudo guardar la sede.')
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = async (church) => {
    if (!window.confirm(`¿Eliminar la sede "${church.name}"?`)) return
    setError(null)
    try {
      const { error: delErr } = await supabase.from('church_locations').delete().eq('id', church.id)
      if (delErr) throw delErr
      await deleteStorageImageByUrl(church.image)
      setFeedback(`Sede "${church.name}" eliminada.`)
      await fetchChurches({ force: true })
    } catch (err) {
      setError(err.message || 'No se pudo eliminar la sede.')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink">
            Iglesias y Sedes
          </h2>
          <p className="text-sm text-ink-muted mt-1">
            Administrá las congregaciones hermanas visibles en Sobre Nosotros.
          </p>
        </div>
        <button type="button" onClick={openCreate} className="btn-primary w-fit">
          <Plus size={16} strokeWidth={2} /> Nueva sede
        </button>
      </div>

      <AdminSectionGuide
        title="¿Para qué sirve Iglesias y Sedes?"
        summary="Mantiene actualizado el listado interactivo de ciudades e iglesias hermanas que forman parte de la familia Casa del Alfarero."
        whereItAppears={['Sobre Nosotros (Nuestras Iglesias)']}
        tips={[
          'El campo "Ciudad" es el texto que aparece en el botón selector de la columna izquierda.',
          'Podés subir fotos normales en JPG o PNG del templo o la congregación: la página las optimiza automáticamente a WebP al subirlas.',
          'Agregá en "Detalles" información útil como pastores locales o una breve reseña histórica.',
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
              {editingId ? 'Editar sede' : 'Agregar sede'}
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
              <label htmlFor="ch-name" className="block text-sm font-semibold text-ink">
                Nombre de la Iglesia *
              </label>
              <input
                id="ch-name"
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Iglesia Casa del Alfarero Villa Mercedes"
                className={inputClass}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="ch-city" className="block text-sm font-semibold text-ink">
                Ciudad *
              </label>
              <input
                id="ch-city"
                type="text"
                required
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                placeholder="Villa Mercedes, San Luis"
                className={inputClass}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="ch-address" className="block text-sm font-semibold text-ink">
              Dirección
            </label>
            <input
              id="ch-address"
              type="text"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              placeholder="3 de Febrero 660"
              className={inputClass}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="ch-details" className="block text-sm font-semibold text-ink">
              Detalles / Historia
            </label>
            <textarea
              id="ch-details"
              rows={3}
              value={form.details}
              onChange={(e) => setForm({ ...form, details: e.target.value })}
              className={inputClass}
            />
          </div>

          <WebpImageField
            id="ch-image"
            label="Fotografía de la Sede"
            value={form.image}
            onChange={(url) => setForm({ ...form, image: url })}
            folder="churches"
            recommendedSize="Recomendado: 1200 × 900 px (horizontal 4:3)"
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

      {isLoadingChurches ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[0, 1].map((i) => (
            <div key={i} className="h-24 rounded-2xl bg-surface border border-ink/10 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {churches.map((ch) => (
            <div
              key={ch.id}
              className="bg-surface rounded-2xl border border-ink/10 p-5 flex items-start justify-between gap-4 shadow-sm"
            >
              <div className="min-w-0">
                <span className="text-xs font-semibold text-accent">{ch.city}</span>
                <h3 className="text-base font-bold text-ink mt-0.5 truncate">{ch.name}</h3>
                {ch.address && (
                  <p className="text-xs text-ink-muted flex items-center gap-1 mt-1">
                    <MapPin size={12} strokeWidth={1.75} className="text-accent" /> {ch.address}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <button
                  type="button"
                  onClick={() => openEdit(ch)}
                  className="p-2.5 rounded-full border border-ink/15 text-ink hover:bg-ink hover:text-surface transition-colors"
                  aria-label={`Editar ${ch.name}`}
                >
                  <Pencil size={14} strokeWidth={1.75} />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(ch)}
                  className="p-2.5 rounded-full bg-accent-soft text-accent hover:bg-accent hover:text-white transition-colors"
                  aria-label={`Eliminar ${ch.name}`}
                >
                  <Trash2 size={14} strokeWidth={1.75} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default ChurchesManager
