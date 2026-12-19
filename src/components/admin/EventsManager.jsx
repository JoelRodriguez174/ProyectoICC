import { useState, useEffect } from 'react'
import { Plus, Pencil, Trash2, Calendar, Clock, MapPin, Save, X, Loader2, AlertCircle } from 'lucide-react'
import { supabase } from '../../utils/supabase'
import useStore from '../../store/useStore'
import { normalizeEventTimes, formatTimeDisplay, toLocalDateStr } from '../../utils/dateAndTime'
import { sanitizeImageUrl } from '../../utils/urlSanitizer'
import WebpImageField from './WebpImageField'

const EMPTY_FORM = {
  title: '',
  category: 'especial',
  start_date: '',
  end_date: '',
  location: '3 de Febrero 660, Villa Mercedes',
  speaker: '',
  speaker_title: '',
  price: '',
  description: '',
  image: '',
  pastor_image: '',
  times: [{ day: '', time: '20:00 hs' }],
}

const CATEGORIES = [
  { value: 'especial', label: 'Evento Especial' },
  { value: 'campaña', label: 'Campaña' },
  { value: 'retiro', label: 'Retiro / Conferencia' },
  { value: 'servicio', label: 'Servicio Especial' },
]

const EventsManager = () => {
  const { events, fetchEvents, isLoadingEvents } = useStore()
  const [editingId, setEditingId] = useState(null)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState(null)
  const [feedback, setFeedback] = useState(null)

  useEffect(() => {
    fetchEvents({ force: true })
  }, [fetchEvents])

  const todayStr = toLocalDateStr()

  const openCreate = () => {
    setEditingId(null)
    setForm({ ...EMPTY_FORM, start_date: todayStr })
    setError(null)
    setFeedback(null)
    setIsFormOpen(true)
  }

  const openEdit = (ev) => {
    const parsedTimes = normalizeEventTimes(ev.time)
    setEditingId(ev.id)
    setForm({
      title: ev.title || '',
      category: ev.category || 'especial',
      start_date: ev.start_date || '',
      end_date: ev.end_date || '',
      location: ev.location || '',
      speaker: ev.speaker || '',
      speaker_title: ev.speaker_title || '',
      price: ev.price || '',
      description: ev.description || '',
      image: ev.image || ev.bg_image || '',
      pastor_image: ev.pastor_image || '',
      times:
        parsedTimes.length > 0
          ? parsedTimes.map((t) => ({ day: t.day === 'Horario' ? '' : t.day, time: t.time }))
          : [{ day: '', time: '' }],
    })
    setError(null)
    setFeedback(null)
    setIsFormOpen(true)
  }

  const updateTimeRow = (idx, field, val) => {
    setForm((prev) => ({
      ...prev,
      times: prev.times.map((row, i) => (i === idx ? { ...row, [field]: val } : row)),
    }))
  }

  const addTimeRow = () => {
    setForm((prev) => ({
      ...prev,
      times: [...prev.times, { day: '', time: '' }],
    }))
  }

  const removeTimeRow = (idx) => {
    setForm((prev) => ({
      ...prev,
      times: prev.times.filter((_, i) => i !== idx),
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    setFeedback(null)

    if (!form.title.trim() || !form.start_date) {
      setError('El título y la fecha de inicio son obligatorios.')
      return
    }

    if (form.end_date && form.end_date < form.start_date) {
      setError('La fecha de fin no puede ser anterior a la fecha de inicio.')
      return
    }

    const cleanedTimes = form.times
      .map((t) => ({ day: t.day.trim(), time: t.time.trim() }))
      .filter((t) => t.time)

    const payload = {
      title: form.title.trim(),
      category: form.category,
      start_date: form.start_date,
      end_date: form.end_date || null,
      location: form.location.trim() || null,
      speaker: form.speaker.trim() || null,
      speaker_title: form.speaker_title.trim() || null,
      price: form.price.trim() || null,
      description: form.description.trim() || null,
      image: sanitizeImageUrl(form.image, '') || null,
      bg_image: sanitizeImageUrl(form.image, '') || null,
      pastor_image: sanitizeImageUrl(form.pastor_image, '') || null,
      time: cleanedTimes.length > 0 ? cleanedTimes : null,
    }

    setIsSaving(true)
    try {
      if (editingId) {
        const { error: updateError } = await supabase
          .from('calendar_events')
          .update(payload)
          .eq('id', editingId)
        if (updateError) throw updateError
        setFeedback('Evento actualizado correctamente.')
      } else {
        const { error: insertError } = await supabase.from('calendar_events').insert([payload])
        if (insertError) throw insertError
        setFeedback('Evento creado correctamente.')
      }

      await fetchEvents({ force: true })
      setIsFormOpen(false)
      setEditingId(null)
    } catch (err) {
      setError(err.message || 'No se pudo guardar el evento.')
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = async (ev) => {
    if (!window.confirm(`¿Eliminar el evento "${ev.title}"? Esta acción no se puede deshacer.`)) {
      return
    }

    setError(null)
    setFeedback(null)
    try {
      const { error: deleteError } = await supabase.from('calendar_events').delete().eq('id', ev.id)
      if (deleteError) throw deleteError
      setFeedback(`Evento "${ev.title}" eliminado.`)
      await fetchEvents({ force: true })
    } catch (err) {
      setError(err.message || 'No se pudo eliminar el evento.')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <h2 className="text-2xl font-black uppercase tracking-tight">Eventos y Calendario</h2>
          <p className="text-xs text-white/60 mt-1">
            Los eventos cargados aquí se muestran en el calendario, el banner superior y la sección destacada del Home
            (y suplantan los servicios regulares en esas fechas).
          </p>
        </div>
        <button type="button" onClick={openCreate} className="btn-primary-door">
          <Plus size={16} /> NUEVO EVENTO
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
        <form
          onSubmit={handleSubmit}
          className="bg-zinc-950 border-2 border-white/20 p-6 md:p-8 space-y-6"
        >
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <h3 className="text-lg font-black uppercase tracking-wider">
              {editingId ? 'Editar Evento' : 'Crear Nuevo Evento'}
            </h3>
            <button
              type="button"
              onClick={() => setIsFormOpen(false)}
              className="p-2 text-white/60 hover:text-white"
              aria-label="Cerrar formulario"
            >
              <X size={20} />
            </button>
          </div>

          {error && (
            <div role="alert" className="p-3 bg-red-950/60 border border-red-500 text-red-200 text-xs font-bold flex items-center gap-2">
              <AlertCircle size={16} /> {error}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label htmlFor="ev-title" className="block text-[11px] font-black uppercase tracking-widest mb-1.5">
                Título del Evento *
              </label>
              <input
                id="ev-title"
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Ej: Campaña de Avivamiento"
                className="w-full bg-zinc-900 border border-white/20 px-3 py-2.5 text-sm text-white"
              />
            </div>

            <div>
              <label htmlFor="ev-category" className="block text-[11px] font-black uppercase tracking-widest mb-1.5">
                Categoría
              </label>
              <select
                id="ev-category"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full bg-zinc-900 border border-white/20 px-3 py-2.5 text-sm text-white"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="ev-start" className="block text-[11px] font-black uppercase tracking-widest mb-1.5">
                Fecha de Inicio *
              </label>
              <input
                id="ev-start"
                type="date"
                required
                value={form.start_date}
                onChange={(e) => setForm({ ...form, start_date: e.target.value })}
                className="w-full bg-zinc-900 border border-white/20 px-3 py-2.5 text-sm text-white"
              />
            </div>

            <div>
              <label htmlFor="ev-end" className="block text-[11px] font-black uppercase tracking-widest mb-1.5">
                Fecha de Fin (opcional si es un solo día)
              </label>
              <input
                id="ev-end"
                type="date"
                min={form.start_date || undefined}
                value={form.end_date}
                onChange={(e) => setForm({ ...form, end_date: e.target.value })}
                className="w-full bg-zinc-900 border border-white/20 px-3 py-2.5 text-sm text-white"
              />
            </div>

            <div>
              <label htmlFor="ev-location" className="block text-[11px] font-black uppercase tracking-widest mb-1.5">
                Ubicación / Sede
              </label>
              <input
                id="ev-location"
                type="text"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="3 de Febrero 660, Villa Mercedes"
                className="w-full bg-zinc-900 border border-white/20 px-3 py-2.5 text-sm text-white"
              />
            </div>

            <div>
              <label htmlFor="ev-price" className="block text-[11px] font-black uppercase tracking-widest mb-1.5">
                Entrada / Costo (opcional)
              </label>
              <input
                id="ev-price"
                type="text"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                placeholder="Entrada libre y gratuita"
                className="w-full bg-zinc-900 border border-white/20 px-3 py-2.5 text-sm text-white"
              />
            </div>

            <div>
              <label htmlFor="ev-speaker" className="block text-[11px] font-black uppercase tracking-widest mb-1.5">
                Orador / Invitados (opcional)
              </label>
              <input
                id="ev-speaker"
                type="text"
                value={form.speaker}
                onChange={(e) => setForm({ ...form, speaker: e.target.value })}
                placeholder="Ej: Pastor Juan Pérez y Esposa"
                className="w-full bg-zinc-900 border border-white/20 px-3 py-2.5 text-sm text-white"
              />
            </div>

            <div>
              <label htmlFor="ev-speaker-title" className="block text-[11px] font-black uppercase tracking-widest mb-1.5">
                Subtítulo de Invitados (opcional)
              </label>
              <input
                id="ev-speaker-title"
                type="text"
                value={form.speaker_title}
                onChange={(e) => setForm({ ...form, speaker_title: e.target.value })}
                placeholder="INVITADOS ESPECIALES"
                className="w-full bg-zinc-900 border border-white/20 px-3 py-2.5 text-sm text-white"
              />
            </div>
          </div>

          {/* Editor Visual de Horarios JSONB */}
          <div className="space-y-3 p-4 bg-white/5 border border-white/10">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-black uppercase tracking-widest text-white/80">
                Horarios del Evento (24 hs)
              </span>
              <button
                type="button"
                onClick={addTimeRow}
                className="text-[10px] font-black uppercase tracking-widest px-3 py-1.5 border border-white/30 hover:bg-white hover:text-black transition-colors"
              >
                + Agregar horario
              </button>
            </div>
            <div className="space-y-2">
              {form.times.map((row, idx) => (
                <div key={idx} className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={row.day}
                    onChange={(e) => updateTimeRow(idx, 'day', e.target.value)}
                    placeholder="Día (ej: Viernes, Sábado o dejar vacío)"
                    className="sm:w-1/2 bg-zinc-900 border border-white/20 px-3 py-2 text-xs text-white"
                  />
                  <input
                    type="text"
                    value={row.time}
                    onChange={(e) => updateTimeRow(idx, 'time', e.target.value)}
                    placeholder="Horario (ej: 20:00 hs)"
                    className="sm:w-1/2 bg-zinc-900 border border-white/20 px-3 py-2 text-xs text-white"
                  />
                  {form.times.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeTimeRow(idx)}
                      className="px-3 py-2 border border-red-500/40 text-red-400 hover:bg-red-600 hover:text-white transition-colors"
                      aria-label="Quitar fila de horario"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="ev-desc" className="block text-[11px] font-black uppercase tracking-widest mb-1.5">
              Descripción
            </label>
            <textarea
              id="ev-desc"
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Detalles, actividades y notas para la congregación..."
              className="w-full bg-zinc-900 border border-white/20 px-3 py-2.5 text-sm text-white"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <WebpImageField
              id="ev-image"
              label="Imagen de Portada / Fondo (WebP)"
              value={form.image}
              onChange={(url) => setForm({ ...form, image: url })}
              folder="events"
            />
            <WebpImageField
              id="ev-pastor-image"
              label="Foto de Orador / Pastor (WebP, opcional)"
              value={form.pastor_image}
              onChange={(url) => setForm({ ...form, pastor_image: url })}
              folder="events"
              maxWidth={1000}
            />
          </div>

          <div className="flex flex-wrap justify-end gap-3 pt-4 border-t border-white/10">
            <button
              type="button"
              onClick={() => setIsFormOpen(false)}
              className="px-6 py-3 border border-white/20 text-xs font-black uppercase tracking-widest hover:border-white"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="btn-primary-door disabled:opacity-50"
            >
              {isSaving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
              {editingId ? 'GUARDAR CAMBIOS' : 'PUBLICAR EVENTO'}
            </button>
          </div>
        </form>
      )}

      {/* Listado de Eventos */}
      {isLoadingEvents ? (
        <div className="py-16 text-center text-white/50 text-xs font-bold uppercase tracking-widest animate-pulse">
          Cargando eventos...
        </div>
      ) : events.length === 0 ? (
        <div className="py-16 text-center border border-white/10 text-white/50 text-xs font-bold uppercase tracking-widest">
          No hay eventos especiales cargados todavía.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {events.map((ev) => {
            const effectiveEnd = ev.end_date || ev.start_date
            const status =
              ev.start_date <= todayStr && effectiveEnd >= todayStr
                ? { label: 'Activo hoy', cls: 'bg-red-600 text-white' }
                : effectiveEnd < todayStr
                  ? { label: 'Finalizado', cls: 'bg-white/10 text-white/50' }
                  : { label: 'Próximo', cls: 'bg-white text-black' }

            return (
              <div
                key={ev.id}
                className="bg-zinc-950 border border-white/15 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 ${status.cls}`}>
                      {status.label}
                    </span>
                    <span className="text-[9px] font-black uppercase tracking-widest px-2 py-0.5 border border-white/20 text-white/70">
                      {ev.category || 'especial'}
                    </span>
                  </div>
                  <h3 className="text-lg font-black uppercase tracking-tight truncate">{ev.title}</h3>
                  <div className="flex flex-wrap items-center gap-4 text-xs text-white/60">
                    <span className="flex items-center gap-1">
                      <Calendar size={13} className="text-red-500" />
                      {ev.start_date}
                      {ev.end_date && ev.end_date !== ev.start_date ? ` → ${ev.end_date}` : ''}
                    </span>
                    {ev.time && (
                      <span className="flex items-center gap-1">
                        <Clock size={13} className="text-red-500" />
                        {formatTimeDisplay(ev.time)}
                      </span>
                    )}
                    {ev.location && (
                      <span className="flex items-center gap-1">
                        <MapPin size={13} className="text-red-500" />
                        {ev.location}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  <button
                    type="button"
                    onClick={() => openEdit(ev)}
                    className="px-4 py-2 border border-white/20 hover:bg-white hover:text-black text-xs font-black uppercase tracking-widest transition-colors flex items-center gap-1.5"
                  >
                    <Pencil size={14} /> Editar
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(ev)}
                    className="px-4 py-2 border border-red-500/40 text-red-400 hover:bg-red-600 hover:text-white text-xs font-black uppercase tracking-widest transition-colors flex items-center gap-1.5"
                  >
                    <Trash2 size={14} /> Eliminar
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default EventsManager
