import { useState, useEffect } from 'react'
import { Plus, Pencil, Trash2, Save, X, Loader2, AlertCircle, Clock } from 'lucide-react'
import { supabase } from '../../utils/supabase'
import useStore from '../../store/useStore'
import { parseTimeToHHMM, formatTimeHs } from '../../utils/dateAndTime'
import AdminSectionGuide from './AdminSectionGuide'
import TimePickerField from './TimePickerField'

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
  time: '20:00',
  category: 'servicio',
  location: '3 de Febrero 660, Villa Mercedes',
  sort_order: 1,
  is_active: true,
}

const inputClass =
  'w-full rounded-xl bg-canvas border border-ink/15 px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/60 focus:border-ink'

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
      time: parseTimeToHHMM(svc.time, '20:00'),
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
      time: formatTimeHs(form.time),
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink">
            Horarios Regulares de Servicios
          </h2>
          <p className="text-sm text-ink-muted mt-1">
            Administrá los cultos semanales fijos desde un único lugar.
          </p>
        </div>
        <button type="button" onClick={openCreate} className="btn-primary w-fit">
          <Plus size={16} strokeWidth={2} /> Nuevo horario
        </button>
      </div>

      <AdminSectionGuide
        title="¿Para qué sirve Horarios Regulares?"
        summary="Define las reuniones semanales fijas (como Miércoles, Sábado y Domingo). Es la fuente única de verdad de horarios en toda la web."
        whereItAppears={['Inicio (Unite a nuestras reuniones)', 'Ubicación', 'Calendario semanal']}
        tips={[
          'Cualquier cambio de horario se actualiza al instante en las 3 páginas sin tocar código.',
          'Podés pausar temporalmente una reunión destildando "Activo en el sitio público" sin necesidad de borrarla.',
          'El campo "Orden de visualización" controla qué día/reunión aparece primero.',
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

      {error && !isFormOpen && (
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
              {editingId ? 'Editar horario regular' : 'Agregar horario regular'}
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

          {error && (
            <div role="alert" className="p-3.5 rounded-xl bg-accent-soft border border-accent/30 text-accent text-xs font-semibold">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="svc-day" className="block text-sm font-semibold text-ink">
                Día de la Semana
              </label>
              <select
                id="svc-day"
                value={form.day_of_week}
                onChange={(e) => setForm({ ...form, day_of_week: Number(e.target.value) })}
                className={inputClass}
              >
                {DAYS.map((d) => (
                  <option key={d.value} value={d.value}>
                    {d.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5 md:col-span-2">
              <label htmlFor="svc-time" className="block text-sm font-semibold text-ink">
                Horario (24 hs) *
              </label>
              <TimePickerField
                id="svc-time"
                ariaLabel="Horario de la reunión"
                value={form.time}
                onChange={(nextHHMM) => setForm({ ...form, time: nextHHMM })}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="svc-title" className="block text-sm font-semibold text-ink">
                Nombre de la Reunión *
              </label>
              <input
                id="svc-title"
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Servicio General"
                className={inputClass}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="svc-cat" className="block text-sm font-semibold text-ink">
                Categoría
              </label>
              <select
                id="svc-cat"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className={inputClass}
              >
                <option value="servicio">Servicio</option>
                <option value="evangelismo">Evangelismo</option>
                <option value="jovenes">Jóvenes</option>
                <option value="oracion">Oración</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="svc-order" className="block text-sm font-semibold text-ink">
                Orden de visualización
              </label>
              <input
                id="svc-order"
                type="number"
                value={form.sort_order}
                onChange={(e) => setForm({ ...form, sort_order: Number(e.target.value) })}
                className={inputClass}
              />
            </div>

            <div className="flex items-end pb-2">
              <label className="flex items-center gap-2.5 text-sm font-semibold text-ink cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                  className="w-4 h-4 accent-accent"
                />
                Activo en el sitio público
              </label>
            </div>
          </div>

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

      {isLoadingRegularServices ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[0, 1].map((i) => (
            <div key={i} className="h-24 rounded-2xl bg-surface border border-ink/10 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {regularServices.map((svc) => (
            <div
              key={svc.id}
              className="bg-surface rounded-2xl border border-ink/10 p-5 flex items-center justify-between gap-4 shadow-sm"
            >
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-semibold text-accent">{svc.day_label}</span>
                  {svc.is_active === false && (
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-surface-muted text-ink-muted">
                      Oculto
                    </span>
                  )}
                </div>
                <h3 className="text-base font-bold text-ink">{svc.title}</h3>
                <p className="text-xs text-ink-muted flex items-center gap-1.5 mt-1 capitalize">
                  <Clock size={12} strokeWidth={1.75} className="text-accent" /> {svc.time} · {svc.category}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => openEdit(svc)}
                  className="p-2.5 rounded-full border border-ink/15 text-ink hover:bg-ink hover:text-surface transition-colors"
                  aria-label={`Editar ${svc.title}`}
                >
                  <Pencil size={14} strokeWidth={1.75} />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(svc)}
                  className="p-2.5 rounded-full bg-accent-soft text-accent hover:bg-accent hover:text-white transition-colors"
                  aria-label={`Eliminar ${svc.title}`}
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

export default ServicesManager
