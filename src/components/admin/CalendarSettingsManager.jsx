import { useState, useEffect } from 'react'
import { Save, Loader2, AlertCircle } from 'lucide-react'
import { supabase } from '../../utils/supabase'
import useStore, { DEFAULT_CALENDAR_SETTINGS } from '../../store/useStore'
import AdminSectionGuide from './AdminSectionGuide'

const inputClass =
  'w-full rounded-xl bg-canvas border border-ink/15 px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/60 focus:border-ink'

const CalendarSettingsManager = () => {
  const { calendarSettings, fetchCalendarSettings, isLoadingCalendarSettings } = useStore()
  const [form, setForm] = useState(DEFAULT_CALENDAR_SETTINGS)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState(null)
  const [feedback, setFeedback] = useState(null)

  useEffect(() => {
    fetchCalendarSettings({ force: true })
  }, [fetchCalendarSettings])

  useEffect(() => {
    if (calendarSettings) {
      setForm({
        default_view: calendarSettings.default_view || 'grid',
        highlight_window_days: Number(calendarSettings.highlight_window_days) || 30,
        show_regular_services: calendarSettings.show_regular_services !== false,
        hero_title: calendarSettings.hero_title || 'Calendario',
        hero_subtitle:
          calendarSettings.hero_subtitle ||
          'Reuniones semanales, campañas y actividades especiales de nuestra comunidad.',
      })
    }
  }, [calendarSettings])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    setFeedback(null)

    const days = Math.min(180, Math.max(1, Number(form.highlight_window_days) || 30))
    const payload = {
      id: 1,
      default_view: form.default_view === 'agenda' ? 'agenda' : 'grid',
      highlight_window_days: days,
      show_regular_services: Boolean(form.show_regular_services),
      hero_title: form.hero_title.trim() || 'Calendario',
      hero_subtitle: form.hero_subtitle.trim() || DEFAULT_CALENDAR_SETTINGS.hero_subtitle,
      updated_at: new Date().toISOString(),
    }

    setIsSaving(true)
    try {
      const { error: saveErr } = await supabase
        .from('calendar_settings')
        .upsert(payload, { onConflict: 'id' })
      if (saveErr) throw saveErr

      await fetchCalendarSettings({ force: true })
      setFeedback('Configuración del calendario guardada correctamente.')
    } catch (err) {
      setError(err.message || 'No se pudo guardar la configuración.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink">
          Configuración del Calendario
        </h2>
        <p className="text-sm text-ink-muted mt-1">
          Personalizá la vista inicial, los textos y la ventana de anticipación de campañas.
        </p>
      </div>

      <AdminSectionGuide
        title="¿Para qué sirve Config. Calendario?"
        summary="Controla las preferencias globales de la página Calendario y con cuántos días de anticipación se promocionan los eventos especiales en el Inicio."
        whereItAppears={['Página Calendario', 'Banner superior del Header', 'Sección destacada del Home']}
        tips={[
          'Elegí "Lista Agenda" como vista por defecto si preferís que los visitantes vean las reuniones en formato cronológico al entrar.',
          'Ajustá "Anticipación en Home / Banner" (por ej. 7, 15 o 30 días) para decidir cuándo empezar a anunciar una campaña próxima.',
          'Podés desactivar los servicios regulares dentro del calendario si en una temporada especial querés mostrar solo eventos puntuales.',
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

      {isLoadingCalendarSettings ? (
        <div className="h-64 rounded-2xl bg-surface border border-ink/10 animate-pulse max-w-3xl" />
      ) : (
        <form
          onSubmit={handleSubmit}
          className="bg-surface rounded-2xl border border-ink/10 p-6 sm:p-8 shadow-sm space-y-6 max-w-3xl"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <label htmlFor="cfg-view" className="block text-sm font-semibold text-ink">
                Vista por defecto
              </label>
              <select
                id="cfg-view"
                value={form.default_view}
                onChange={(e) => setForm({ ...form, default_view: e.target.value })}
                className={inputClass}
              >
                <option value="grid">Grilla Mensual</option>
                <option value="agenda">Lista Agenda</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="cfg-days" className="block text-sm font-semibold text-ink">
                Anticipación en Home / Banner (días)
              </label>
              <input
                id="cfg-days"
                type="number"
                min={1}
                max={180}
                value={form.highlight_window_days}
                onChange={(e) => setForm({ ...form, highlight_window_days: Number(e.target.value) })}
                className={inputClass}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="cfg-title" className="block text-sm font-semibold text-ink">
              Título de la página Calendario
            </label>
            <input
              id="cfg-title"
              type="text"
              value={form.hero_title}
              onChange={(e) => setForm({ ...form, hero_title: e.target.value })}
              className={inputClass}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="cfg-subtitle" className="block text-sm font-semibold text-ink">
              Subtítulo descriptivo
            </label>
            <textarea
              id="cfg-subtitle"
              rows={2}
              value={form.hero_subtitle}
              onChange={(e) => setForm({ ...form, hero_subtitle: e.target.value })}
              className={inputClass}
            />
          </div>

          <label className="flex items-start gap-3 text-sm p-4 rounded-xl bg-canvas border border-ink/10 cursor-pointer">
            <input
              type="checkbox"
              checked={form.show_regular_services}
              onChange={(e) => setForm({ ...form, show_regular_services: e.target.checked })}
              className="w-4 h-4 mt-1 accent-accent"
            />
            <span>
              <strong className="block text-ink font-semibold">
                Mostrar servicios regulares semanales en el calendario
              </strong>
              <span className="text-xs text-ink-muted">
                Si se desactiva, el calendario solo mostrará eventos especiales y campañas cargados manualmente.
              </span>
            </span>
          </label>

          <div className="flex justify-end pt-4 border-t border-ink/10">
            <button type="submit" disabled={isSaving} className="btn-primary py-2.5 px-6 text-xs disabled:opacity-50">
              {isSaving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
              Guardar configuración
            </button>
          </div>
        </form>
      )}
    </div>
  )
}

export default CalendarSettingsManager
