import { useState, useEffect } from 'react'
import { Plus, Pencil, Trash2, Save, X, Loader2, AlertCircle, MapPin } from 'lucide-react'
import { supabase } from '../../utils/supabase'
import useStore from '../../store/useStore'
import { sanitizeImageUrl } from '../../utils/urlSanitizer'
import WebpImageField from './WebpImageField'

const EMPTY_CHURCH = {
  name: '',
  city: '',
  address: '',
  details: '',
  image: '',
}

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
      setFeedback(`Sede "${church.name}" eliminada.`)
      await fetchChurches({ force: true })
    } catch (err) {
      setError(err.message || 'No se pudo eliminar la sede.')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <h2 className="text-2xl font-black uppercase tracking-tight">Iglesias y Sedes</h2>
          <p className="text-xs text-white/60 mt-1">
            Gestioná las sedes visibles en la sección &ldquo;Nuestras Iglesias&rdquo; de Sobre Nosotros.
          </p>
        </div>
        <button type="button" onClick={openCreate} className="btn-primary-door">
          <Plus size={16} /> NUEVA SEDE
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
              {editingId ? 'Editar Sede' : 'Agregar Sede'}
            </h3>
            <button type="button" onClick={() => setIsFormOpen(false)} className="p-2 text-white/60 hover:text-white">
              <X size={20} />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="ch-name" className="block text-[11px] font-black uppercase tracking-widest mb-1.5">
                Nombre de la Iglesia *
              </label>
              <input
                id="ch-name"
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Iglesia Casa del Alfarero Villa Mercedes"
                className="w-full bg-zinc-900 border border-white/20 px-3 py-2.5 text-sm text-white"
              />
            </div>

            <div>
              <label htmlFor="ch-city" className="block text-[11px] font-black uppercase tracking-widest mb-1.5">
                Ciudad *
              </label>
              <input
                id="ch-city"
                type="text"
                required
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                placeholder="Villa Mercedes, San Luis"
                className="w-full bg-zinc-900 border border-white/20 px-3 py-2.5 text-sm text-white"
              />
            </div>
          </div>

          <div>
            <label htmlFor="ch-address" className="block text-[11px] font-black uppercase tracking-widest mb-1.5">
              Dirección
            </label>
            <input
              id="ch-address"
              type="text"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              placeholder="3 de Febrero 660"
              className="w-full bg-zinc-900 border border-white/20 px-3 py-2.5 text-sm text-white"
            />
          </div>

          <div>
            <label htmlFor="ch-details" className="block text-[11px] font-black uppercase tracking-widest mb-1.5">
              Detalles / Historia
            </label>
            <textarea
              id="ch-details"
              rows={3}
              value={form.details}
              onChange={(e) => setForm({ ...form, details: e.target.value })}
              className="w-full bg-zinc-900 border border-white/20 px-3 py-2.5 text-sm text-white"
            />
          </div>

          <WebpImageField
            id="ch-image"
            label="Fotografía de la Sede (WebP)"
            value={form.image}
            onChange={(url) => setForm({ ...form, image: url })}
            folder="churches"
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

      {isLoadingChurches ? (
        <div className="py-12 text-center text-white/50 text-xs font-bold uppercase tracking-widest animate-pulse">
          Cargando sedes...
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {churches.map((ch) => (
            <div key={ch.id} className="bg-zinc-950 border border-white/15 p-5 flex items-start justify-between gap-4">
              <div className="min-w-0">
                <span className="text-[10px] font-black uppercase tracking-widest text-red-400">{ch.city}</span>
                <h3 className="text-base font-black uppercase mt-0.5 truncate">{ch.name}</h3>
                {ch.address && (
                  <p className="text-xs text-white/60 flex items-center gap-1 mt-1">
                    <MapPin size={12} /> {ch.address}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <button
                  type="button"
                  onClick={() => openEdit(ch)}
                  className="p-2.5 border border-white/20 hover:bg-white hover:text-black transition-colors"
                  aria-label={`Editar ${ch.name}`}
                >
                  <Pencil size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(ch)}
                  className="p-2.5 border border-red-500/40 text-red-400 hover:bg-red-600 hover:text-white transition-colors"
                  aria-label={`Eliminar ${ch.name}`}
                >
                  <Trash2 size={14} />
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
