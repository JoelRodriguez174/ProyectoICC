import { useState, useEffect } from 'react'
import { Plus, Pencil, Trash2, Calendar, Clock, MapPin, Save, X, Loader2, AlertCircle } from 'lucide-react'
import { supabase } from '../../utils/supabase'
import useStore from '../../store/useStore'
import { normalizeEventTimes, formatTimeDisplay, toLocalDateStr } from '../../utils/dateAndTime'
import { sanitizeImageUrl } from '../../utils/urlSanitizer'
import { deleteStorageImageByUrl } from '../../utils/storageUpload'
import WebpImageField from './WebpImageField'
import AdminSectionGuide from './AdminSectionGuide'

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
  replaces_regular_services: true,
  is_featured: true,
  times: [{ day: '', time: '20:00 hs' }],
}

const CATEGORIES = [
  { value: 'especial', label: 'Evento Especial' },
  { value: 'campaña', label: 'Campaña' },
  { value: 'retiro', label: 'Retiro / Conferencia' },
  { value: 'servicio', label: 'Servicio Especial' },
]

const inputClass =
  'w-full rounded-xl bg-canvas border border-ink/15 px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/60 focus:border-ink'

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
      replaces_regular_services: ev.replaces_regular_services !== false,
      is_featured: ev.is_featured !== false,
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
      replaces_regular_services: Boolean(form.replaces_regular_services),
      is_featured: Boolean(form.is_featured),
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
      await Promise.all([
        deleteStorageImageByUrl(ev.image),
        deleteStorageImageByUrl(ev.pastor_image),
      ])
      setFeedback(`Evento "${ev.title}" eliminado.`)
      await fetchEvents({ force: true })
    } catch (err) {
      setError(err.message || 'No se pudo eliminar el evento.')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink">
            Eventos y Calendario
          </h2>
          <p className="text-sm text-ink-muted mt-1">
            Creá campañas, retiros y reuniones especiales con fechas, horarios e imágenes WebP.
          </p>
        </div>
        <button type="button" onClick={openCreate} className="btn-primary w-fit">
          <Plus size={16} strokeWidth={2} /> NUEVO EVENTO
        </button>
      </div>

      <AdminSectionGuide
        title="¿Para qué sirve Eventos y Calendario?"
        summary="Desde acá cargás todas las actividades con fecha puntual o rango de varios días (campañas, retiros, conferencias o reuniones especiales)."
        whereItAppears={['Calendario (Mes y Agenda)', 'Carrusel de Inicio', 'Banner superior', 'Sección destacada del Home']}
        tips={[
          'Si destildás "Reemplaza servicios regulares", el evento convive en el calendario junto a los cultos semanales habituales de ese día.',
          'Si tildás "Destacar en Home y Banner", aparecerá automáticamente en la portada cuando falten los días configurados en Config. Calendario.',
          'Podés subir fotos normales en JPG o PNG (flyers o fotos del pastor): la página las convierte y comprime automáticamente a WebP al subirlas.',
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
          className="bg-surface rounded-2xl border border-ink/10 p-6 sm:p-8 shadow-sm space-y-6"
        >
          <div className="flex items-center justify-between border-b border-ink/10 pb-4">
            <h3 className="text-xl font-bold text-ink">
              {editingId ? 'Editar evento' : 'Crear nuevo evento'}
            </h3>
            <button
              type="button"
              onClick={() => setIsFormOpen(false)}
              className="p-2 rounded-full text-ink-muted hover:text-ink hover:bg-surface-muted transition-colors"
              aria-label="Cerrar formulario"
            >
              <X size={20} />
            </button>
          </div>

          {error && (
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-accent-soft border border-accent/30 text-accent text-xs font-semibold flex items-center gap-2"
            >
              <AlertCircle size={16} /> {error}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <label htmlFor="ev-title" className="block text-sm font-semibold text-ink">
                Título del Evento *
              </label>
              <input
                id="ev-title"
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Ej: Campaña de Avivamiento"
                className={inputClass}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="ev-category" className="block text-sm font-semibold text-ink">
                Categoría
              </label>
              <select
                id="ev-category"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className={inputClass}
              >
                {CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="ev-start" className="block text-sm font-semibold text-ink">
                Fecha de Inicio *
              </label>
              <input
                id="ev-start"
                type="date"
                required
                value={form.start_date}
                onChange={(e) => setForm({ ...form, start_date: e.target.value })}
                className={inputClass}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="ev-end" className="block text-sm font-semibold text-ink">
                Fecha de Fin (opcional si es un solo día)
              </label>
              <input
                id="ev-end"
                type="date"
                min={form.start_date || undefined}
                value={form.end_date}
                onChange={(e) => setForm({ ...form, end_date: e.target.value })}
                className={inputClass}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="ev-location" className="block text-sm font-semibold text-ink">
                Ubicación / Sede
              </label>
              <input
                id="ev-location"
                type="text"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="3 de Febrero 660, Villa Mercedes"
                className={inputClass}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="ev-price" className="block text-sm font-semibold text-ink">
                Entrada / Costo (opcional)
              </label>
              <input
                id="ev-price"
                type="text"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                placeholder="Entrada libre y gratuita"
                className={inputClass}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="ev-speaker" className="block text-sm font-semibold text-ink">
                Pastor / Invitados (opcional)
              </label>
              <input
                id="ev-speaker"
                type="text"
                value={form.speaker}
                onChange={(e) => setForm({ ...form, speaker: e.target.value })}
                placeholder="Ej: Pastor Juan Pérez y Esposa"
                className={inputClass}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="ev-speaker-title" className="block text-sm font-semibold text-ink">
                Subtítulo de Invitados (opcional)
              </label>
              <input
                id="ev-speaker-title"
                type="text"
                value={form.speaker_title}
                onChange={(e) => setForm({ ...form, speaker_title: e.target.value })}
                placeholder="Invitados especiales"
                className={inputClass}
              />
            </div>
          </div>

          {/* Editor Visual de Horarios JSONB */}
          <div className="space-y-3 p-5 rounded-xl bg-canvas border border-ink/10">
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm font-semibold text-ink">Horarios del evento (formato 24 hs)</span>
              <button
                type="button"
                onClick={addTimeRow}
                className="px-3.5 py-1.5 rounded-full border border-ink/20 text-xs font-semibold text-ink hover:bg-ink hover:text-surface transition-colors"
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
                    className="sm:w-1/2 rounded-xl bg-surface border border-ink/15 px-3.5 py-2 text-xs text-ink"
                  />
                  <input
                    type="text"
                    value={row.time}
                    onChange={(e) => updateTimeRow(idx, 'time', e.target.value)}
                    placeholder="Horario (ej: 20:00 hs)"
                    className="sm:w-1/2 rounded-xl bg-surface border border-ink/15 px-3.5 py-2 text-xs text-ink"
                  />
                  {form.times.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeTimeRow(idx)}
                      className="px-3 py-2 rounded-xl bg-accent-soft text-accent hover:bg-accent hover:text-white transition-colors"
                      aria-label="Quitar fila de horario"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="ev-desc" className="block text-sm font-semibold text-ink">
              Descripción
            </label>
            <textarea
              id="ev-desc"
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Detalles, actividades y notas para la congregación..."
              className={inputClass}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <WebpImageField
              id="ev-image"
              label="Imagen de Portada / Flyer"
              value={form.image}
              onChange={(url) => setForm({ ...form, image: url })}
              folder="events"
              recommendedSize="Recomendado: 1600 × 900 px (horizontal 16:9)"
            />
            <WebpImageField
              id="ev-pastor-image"
              label="Foto del Pastor (opcional)"
              value={form.pastor_image}
              onChange={(url) => setForm({ ...form, pastor_image: url })}
              folder="events"
              maxWidth={1000}
              recommendedSize="Recomendado: 800 × 1000 px (vertical 4:5 o 1:1)"
            />
          </div>

          {/* Comportamiento en Calendario y Portada */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-5 rounded-xl bg-canvas border border-ink/10">
            <label className="flex items-start gap-3 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={form.replaces_regular_services}
                onChange={(e) => setForm({ ...form, replaces_regular_services: e.target.checked })}
                className="w-4 h-4 mt-1 accent-accent"
              />
              <span>
                <strong className="block text-ink font-semibold">Reemplaza servicios regulares</strong>
                <span className="text-xs text-ink-muted">
                  Si está destildado, convive en el calendario junto a los cultos habituales de ese día.
                </span>
              </span>
            </label>

            <label className="flex items-start gap-3 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={form.is_featured}
                onChange={(e) => setForm({ ...form, is_featured: e.target.checked })}
                className="w-4 h-4 mt-1 accent-accent"
              />
              <span>
                <strong className="block text-ink font-semibold">Destacar en Home y Banner</strong>
                <span className="text-xs text-ink-muted">
                  Muestra este evento en la portada y el cintillo superior dentro de la ventana configurada.
                </span>
              </span>
            </label>
          </div>

          <div className="flex flex-wrap justify-end gap-3 pt-4 border-t border-ink/10">
            <button
              type="button"
              onClick={() => setIsFormOpen(false)}
              className="btn-outline-dark py-2.5 px-5 text-xs"
            >
              Cancelar
            </button>
            <button type="submit" disabled={isSaving} className="btn-primary py-2.5 px-6 text-xs disabled:opacity-50">
              {isSaving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
              {editingId ? 'GUARDAR CAMBIOS' : 'PUBLICAR EVENTO'}
            </button>
          </div>
        </form>
      )}

      {/* Listado de Eventos */}
      {isLoadingEvents ? (
        <div className="space-y-3">
          {[0, 1].map((i) => (
            <div key={i} className="h-24 rounded-2xl bg-surface border border-ink/10 animate-pulse" />
          ))}
        </div>
      ) : events.length === 0 ? (
        <div className="py-14 text-center rounded-2xl bg-surface border border-ink/10 text-ink-muted text-sm">
          No hay eventos especiales cargados todavía. Tocá &ldquo;Nuevo evento&rdquo; para publicar el primero.
        </div>
      ) : (
        <div className="space-y-3">
          {events.map((ev) => {
            const effectiveEnd = ev.end_date || ev.start_date
            const status =
              ev.start_date <= todayStr && effectiveEnd >= todayStr
                ? { label: 'Activo hoy', cls: 'bg-accent text-white' }
                : effectiveEnd < todayStr
                  ? { label: 'Finalizado', cls: 'bg-surface-muted text-ink-muted' }
                  : { label: 'Próximo', cls: 'bg-ink text-surface' }

            return (
              <div
                key={ev.id}
                className="bg-surface rounded-2xl border border-ink/10 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${status.cls}`}>
                      {status.label}
                    </span>
                    <span className="text-[11px] font-semibold capitalize px-2.5 py-0.5 rounded-full bg-canvas border border-ink/10 text-ink-muted">
                      {ev.category || 'especial'}
                    </span>
                    {ev.replaces_regular_services === false && (
                      <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-500/30">
                        Convive con cultos
                      </span>
                    )}
                    {ev.is_featured === false && (
                      <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-surface-muted text-ink-muted">
                        Solo calendario
                      </span>
                    )}
                  </div>
                  <h3 className="text-lg font-bold text-ink truncate">{ev.title}</h3>
                  <div className="flex flex-wrap items-center gap-4 text-xs text-ink-muted">
                    <span className="inline-flex items-center gap-1">
                      <Calendar size={13} strokeWidth={1.75} className="text-accent" />
                      {ev.start_date}
                      {ev.end_date && ev.end_date !== ev.start_date ? ` → ${ev.end_date}` : ''}
                    </span>
                    {ev.time && (
                      <span className="inline-flex items-center gap-1">
                        <Clock size={13} strokeWidth={1.75} className="text-accent" />
                        {formatTimeDisplay(ev.time)}
                      </span>
                    )}
                    {ev.location && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin size={13} strokeWidth={1.75} className="text-accent" />
                        {ev.location}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  <button
                    type="button"
                    onClick={() => openEdit(ev)}
                    className="px-4 py-2 rounded-full border border-ink/15 text-ink hover:bg-ink hover:text-surface text-xs font-semibold transition-colors inline-flex items-center gap-1.5"
                  >
                    <Pencil size={13} strokeWidth={1.75} /> Editar
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(ev)}
                    className="px-4 py-2 rounded-full bg-accent-soft text-accent hover:bg-accent hover:text-white text-xs font-semibold transition-colors inline-flex items-center gap-1.5"
                  >
                    <Trash2 size={13} strokeWidth={1.75} /> Eliminar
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
