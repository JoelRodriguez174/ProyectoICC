import { useState, useEffect } from 'react'
import { Plus, Pencil, Trash2, Save, X, Loader2, AlertCircle, Clock } from 'lucide-react'
import { supabase } from '../../utils/supabase'
import useStore from '../../store/useStore'

const DAYS = [
  { value: 0, label: 'Domingo' },
  { value: 1, label: 'Lunes' },
  { value: 2, label: 'Martes' },
  { value: 3, label: 'Miércoles' },
  { value: 4, label: 'Jueves' },
  { value: 5, label: 'Viernes' },
  { value: 6, label: 'Sábado' },
]

const EMPTY_SERVICE = {
  day_of_week: 3,
  title: 'Servicio General',
  time: '20:00 hs',
  category: 'servicio',
  location: '3 de Febrero 660, Villa Mercedes',
  sort_order: 1,
  is_active: true,
}

const ServicesManager = () => {
  const { regularServices, fetchRegularServices, isLoadingRegularServices } = useStore()
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(EMPTY_SERVICE)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState(null)
  const [feedback, setFeedback] = useState(null)

  useEffect(() => {
    fetchRegularServices({ force: true })
  }, [fetchRegularServices])

  const openCreate = () => {
    setEditingId(null)
    setForm({ ...EMPTY_SERVICE, sort_order: regularServices.length + 1 })
    setError(null)
    setFeedback(null)
    setIsFormOpen(true)
  }

  const openEdit = (svc) => {
    setEditingId(svc.id)
    setForm({
      day_of_week: Number(svc.day_of_week),
      title: svc.title || '',
      time: svc.time || '',
      category: svc.category || 'servicio',
      location: svc.location || '3 de Febrero 660, Villa Mercedes',
      sort_order: svc.sort_order ?? 0,
      is_active: svc.is_active !== false,
    })
    setError(null)
    setFeedback(null)
    setIsFormOpen(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    setFeedback(null)

    const dayMeta = DAYS.find((d) => d.value === Number(form.day_of_week)) || DAYS[0]
    const payload = {
      day_of_week: dayMeta.value,
      day_label: dayMeta.label,
      title: form.title.trim(),
      time: form.time.trim(),
      category: form.category,
      location: form.location.trim() || null,
      sort_order: Number(form.sort_order) || 0,
      is_active: Boolean(form.is_active),
    }

    if (!payload.title || !payload.time) {
      setError('El título y el horario son obligatorios.')
      return
    }

    setIsSaving(true)
    try {
      if (editingId) {
        const { error: updateErr } = await supabase
          .from('regular_services')
          .update(payload)
          .eq('id', editingId)
        if (updateErr) throw updateErr
        setFeedback('Horario regular actualizado.')
      } else {
        const { error: insertErr } = await supabase.from('regular_services').insert([payload])
        if (insertErr) throw insertErr
        setFeedback('Horario regular agregado.')
      }

      await fetchRegularServices({ force: true })
      setIsFormOpen(false)
      setEditingId(null)
    } catch (err) {
      setError(err.message || 'No se pudo guardar el horario.')
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = async (svc) => {
    if (!window.confirm(`¿Eliminar "${svc.day_label} - ${svc.time} (${svc.title})"?`)) return
    setError(null)
    setFeedback(null)
    try {
      const { error: delErr } = await supabase.from('regular_services').delete().eq('id', svc.id)
      if (delErr) throw delErr
      setFeedback('Horario eliminado.')
      await fetchRegularServices({ force: true })
    } catch (err) {
      setError(err.message || 'No se pudo eliminar el horario.')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <h2 className="text-2xl font-black uppercase tracking-tight">Horarios Regulares de Servicios</h2>
          <p className="text-xs text-white/60 mt-1">
            Fuente única de verdad: cualquier cambio se refleja automáticamente en Inicio, Ubicación y el Calendario semanal.
          </p>
        </div>
        <button type="button" onClick={openCreate} className="btn-primary-door">
          <Plus size={16} /> NUEVO HORARIO
        </button>
      </div>

      {feedback && (
        <div role="status" className="p-3.5 bg-green-950/60 border border-green-500 text-green-200 text-xs font-bold">
          {feedback}
        </div>
      )}

      {error && !isFormOpen && (
        <div role="alert" className="p-3.5 bg-red-950/60 border border-red-500 text-red-200 text-xs font-bold flex items-center gap-2">
          <AlertCircle size={16} /> {error}
        </div>
      )}

      {isFormOpen && (
        <form onSubmit={handleSubmit} className="bg-zinc-950 border-2 border-white/20 p-6 md:p-8 space-y-5">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <h3 className="text-lg font-black uppercase tracking-wider">
              {editingId ? 'Editar Horario Regular' : 'Agregar Horario Regular'}
            </h3>
            <button type="button" onClick={() => setIsFormOpen(false)} className="p-2 text-white/60 hover:text-white">
              <X size={20} />
            </button>
          </div>

          {error && (
            <div role="alert" className="p-3 bg-red-950/60 border border-red-500 text-red-200 text-xs font-bold">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label htmlFor="svc-day" className="block text-[11px] font-black uppercase tracking-widest mb-1.5">
                Día de la Semana
              </label>
              <select
                id="svc-day"
                value={form.day_of_week}
                onChange={(e) => setForm({ ...form, day_of_week: Number(e.target.value) })}
                className="w-full bg-zinc-900 border border-white/20 px-3 py-2.5 text-sm text-white"
              >
                {DAYS.map((d) => (
                  <option key={d.value} value={d.value}>
                    {d.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="svc-time" className="block text-[11px] font-black uppercase tracking-widest mb-1.5">
                Horario *
              </label>
              <input
                id="svc-time"
                type="text"
                required
                value={form.time}
                onChange={(e) => setForm({ ...form, time: e.target.value })}
                placeholder="Ej: 20:00 hs"
                className="w-full bg-zinc-900 border border-white/20 px-3 py-2.5 text-sm text-white"
              />
            </div>

            <div>
              <label htmlFor="svc-title" className="block text-[11px] font-black uppercase tracking-widest mb-1.5">
                Nombre de la Reunión *
              </label>
              <input
                id="svc-title"
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Servicio General"
                className="w-full bg-zinc-900 border border-white/20 px-3 py-2.5 text-sm text-white"
              />
            </div>

            <div>
              <label htmlFor="svc-cat" className="block text-[11px] font-black uppercase tracking-widest mb-1.5">
                Categoría
              </label>
              <select
                id="svc-cat"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full bg-zinc-900 border border-white/20 px-3 py-2.5 text-sm text-white"
              >
                <option value="servicio">Servicio</option>
                <option value="evangelismo">Evangelismo</option>
                <option value="jovenes">Jóvenes</option>
                <option value="oracion">Oración</option>
              </select>
            </div>

            <div>
              <label htmlFor="svc-order" className="block text-[11px] font-black uppercase tracking-widest mb-1.5">
                Orden de visualización
              </label>
              <input
                id="svc-order"
                type="number"
                value={form.sort_order}
                onChange={(e) => setForm({ ...form, sort_order: Number(e.target.value) })}
                className="w-full bg-zinc-900 border border-white/20 px-3 py-2.5 text-sm text-white"
              />
            </div>

            <div className="flex items-end pb-2">
              <label className="flex items-center gap-2.5 text-xs font-black uppercase tracking-widest cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                  className="w-4 h-4 accent-red-600"
                />
                Activo en el sitio público
              </label>
            </div>
          </div>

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

      {isLoadingRegularServices ? (
        <div className="py-12 text-center text-white/50 text-xs font-bold uppercase tracking-widest animate-pulse">
          Cargando horarios...
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {regularServices.map((svc) => (
            <div
              key={svc.id}
              className="bg-zinc-950 border border-white/15 p-5 flex items-center justify-between gap-4"
            >
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-black uppercase tracking-widest text-red-400">{svc.day_label}</span>
                  {svc.is_active === false && (
                    <span className="text-[9px] font-black uppercase px-2 py-0.5 bg-white/10 text-white/50">
                      Oculto
                    </span>
                  )}
                </div>
                <h3 className="text-base font-black uppercase">{svc.title}</h3>
                <p className="text-xs text-white/60 flex items-center gap-1.5 mt-1">
                  <Clock size={12} /> {svc.time} • {svc.category}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => openEdit(svc)}
                  className="p-2.5 border border-white/20 hover:bg-white hover:text-black transition-colors"
                  aria-label={`Editar ${svc.title}`}
                >
                  <Pencil size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(svc)}
                  className="p-2.5 border border-red-500/40 text-red-400 hover:bg-red-600 hover:text-white transition-colors"
                  aria-label={`Eliminar ${svc.title}`}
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

export default ServicesManager
