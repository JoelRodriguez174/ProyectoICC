import { useState, useEffect, useMemo } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  Clock,
  ArrowRight,
  LayoutGrid,
  List,
  Sparkles,
  MapPin,
} from 'lucide-react'
import useStore from '../store/useStore'
import {
  MONTHS,
  DAYS_OF_WEEK,
  CALENDAR_FILTER_OPTIONS,
  generateGridItems,
  getMonthAgendaItems,
  getUpcomingSpecialEvents,
  getNextSpecialEvent,
  formatEventDate,
} from '../utils/calendarHelpers'
import { getRelativeEventBadge } from '../utils/calendarExport'
import { formatTimeDisplay, toLocalDateStr } from '../utils/dateAndTime'
import { sanitizeImageUrl } from '../utils/urlSanitizer'
import EventDetailModal from '../components/molecules/EventDetailModal'
import usePageMeta from '../hooks/usePageMeta'

const getCategoryVisuals = (category) => {
  const cat = String(category || 'servicio').toLowerCase()
  if (cat === 'campaña' || cat === 'retiro') {
    return {
      pill: 'bg-accent text-white',
      soft: 'bg-accent-soft text-accent border-accent/25',
      dot: 'bg-accent',
      label: cat === 'retiro' ? 'Retiro' : 'Campaña',
    }
  }
  if (cat === 'especial') {
    return {
      pill: 'bg-amber-600 text-white',
      soft: 'bg-amber-50 text-amber-900 border-amber-300 dark:bg-amber-950/60 dark:text-amber-200 dark:border-amber-500/40',
      dot: 'bg-amber-500',
      label: 'Especial',
    }
  }
  if (cat === 'evangelismo' || cat === 'evangelizmo') {
    return {
      pill: 'bg-emerald-700 text-white',
      soft: 'bg-emerald-50 text-emerald-900 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-200 dark:border-emerald-500/40',
      dot: 'bg-emerald-600 dark:bg-emerald-400',
      label: 'Evangelismo',
    }
  }
  return {
    pill: 'bg-ink text-surface',
    soft: 'bg-surface-muted text-ink border-ink/10',
    dot: 'bg-ink',
    label: 'Servicio',
  }
}

const Calendar = () => {
  const {
    events,
    fetchEvents,
    isLoadingEvents,
    regularServices,
    fetchRegularServices,
    calendarSettings,
    fetchCalendarSettings,
    hasFetchedCalendarSettings,
  } = useStore()

  usePageMeta(
    calendarSettings?.hero_title || 'Calendario',
    calendarSettings?.hero_subtitle ||
      'Calendario mensual de reuniones generales, campañas y eventos especiales de Iglesia Casa del Alfarero.'
  )

  const today = useMemo(() => new Date(), [])
  const todayStr = useMemo(() => toLocalDateStr(today), [today])

  const [currentDate, setCurrentDate] = useState(() => new Date())
  const [selectedDateStr, setSelectedDateStr] = useState(todayStr)
  const [viewMode, setViewMode] = useState('grid')
  const [hasUserChangedView, setHasUserChangedView] = useState(false)
  const [categoryFilter, setCategoryFilter] = useState('todos')
  const [selectedEvent, setSelectedEvent] = useState(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  useEffect(() => {
    fetchEvents()
    fetchRegularServices()
    fetchCalendarSettings()
  }, [fetchEvents, fetchRegularServices, fetchCalendarSettings])

  // Aplicar vista por defecto configurada en /admin hasta que el visitante la cambie manualmente
  useEffect(() => {
    if (hasFetchedCalendarSettings && !hasUserChangedView && calendarSettings?.default_view) {
      setViewMode(calendarSettings.default_view)
    }
  }, [hasFetchedCalendarSettings, hasUserChangedView, calendarSettings])

  const year = currentDate.getFullYear()
  const month = currentDate.getMonth()
  const showRegularServices = calendarSettings?.show_regular_services !== false

  const gridItems = useMemo(
    () =>
      generateGridItems(year, month, events, regularServices, {
        showRegularServices,
        categoryFilter,
      }),
    [year, month, events, regularServices, showRegularServices, categoryFilter]
  )

  const agendaItems = useMemo(
    () =>
      getMonthAgendaItems(year, month, events, regularServices, {
        showRegularServices,
        categoryFilter,
      }),
    [year, month, events, regularServices, showRegularServices, categoryFilter]
  )

  const upcomingEvents = useMemo(() => getUpcomingSpecialEvents(events, 5), [events])
  const nextSpecialEvent = useMemo(() => getNextSpecialEvent(events), [events])

  const selectedDayItem = useMemo(() => {
    const match = gridItems.find((item) => toLocalDateStr(item.date) === selectedDateStr)
    if (match) return match
    return gridItems.find((item) => item.isCurrentMonth) || gridItems[0]
  }, [gridItems, selectedDateStr])

  const handlePrevMonth = () => {
    const next = new Date(year, month - 1, 1)
    setCurrentDate(next)
    setSelectedDateStr(toLocalDateStr(next))
  }

  const handleNextMonth = () => {
    const next = new Date(year, month + 1, 1)
    setCurrentDate(next)
    setSelectedDateStr(toLocalDateStr(next))
  }

  const handleGoToday = () => {
    const now = new Date()
    setCurrentDate(now)
    setSelectedDateStr(toLocalDateStr(now))
  }

  const handleJumpToNextSpecial = () => {
    if (!nextSpecialEvent?.start_date) return
    const target = new Date(`${nextSpecialEvent.start_date}T00:00:00`)
    if (Number.isNaN(target.getTime())) return
    setCurrentDate(new Date(target.getFullYear(), target.getMonth(), 1))
    setSelectedDateStr(nextSpecialEvent.start_date)
  }

  const handleOpenEventModal = (ev) => {
    setSelectedEvent(ev)
    setIsModalOpen(true)
  }

  const nextSpecialInOtherMonth = useMemo(() => {
    if (!nextSpecialEvent?.start_date) return false
    const d = new Date(`${nextSpecialEvent.start_date}T00:00:00`)
    return d.getFullYear() !== year || d.getMonth() !== month
  }, [nextSpecialEvent, year, month])

  const selectedDayFormatted = selectedDayItem
    ? selectedDayItem.date.toLocaleDateString('es-AR', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
      })
    : ''

  return (
    <div className="min-h-screen bg-canvas text-ink pt-28 md:pt-32 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Encabezado editorial claro */}
        <div className="max-w-3xl mb-10">
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-ink mb-3">
            {calendarSettings?.hero_title || 'Calendario'}
          </h1>
          <p className="text-base sm:text-lg text-ink-muted leading-relaxed">
            {calendarSettings?.hero_subtitle ||
              'Reuniones semanales, campañas y actividades especiales de nuestra comunidad.'}
          </p>
        </div>

        {/* Barra de controles: filtros + vista Mes/Agenda */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
          {/* Chips de filtro con leyenda de color */}
          <div
            role="group"
            aria-label="Filtrar eventos por categoría"
            className="flex flex-wrap items-center gap-2"
          >
            {CALENDAR_FILTER_OPTIONS.map((opt) => {
              const isActive = categoryFilter === opt.id
              const dotClass =
                opt.id === 'todos'
                  ? null
                  : getCategoryVisuals(opt.id).dot
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setCategoryFilter(opt.id)}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-all border ${
                    isActive
                      ? 'bg-ink text-surface border-ink shadow-sm'
                      : 'bg-surface text-ink border-ink/15 hover:border-ink/40'
                  }`}
                >
                  {dotClass && (
                    <span
                      aria-hidden="true"
                      className={`w-2 h-2 rounded-full ${isActive ? 'bg-surface' : dotClass}`}
                    />
                  )}
                  {opt.label}
                </button>
              )
            })}
          </div>

          {/* Toggle Vista Mes / Agenda */}
          <div
            role="group"
            aria-label="Cambiar vista del calendario"
            className="inline-flex items-center rounded-full bg-surface p-1 border border-ink/15 w-fit"
          >
            <button
              type="button"
              aria-pressed={viewMode === 'grid'}
              onClick={() => {
                setViewMode('grid')
                setHasUserChangedView(true)
              }}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                viewMode === 'grid' ? 'bg-ink text-surface' : 'text-ink-muted hover:text-ink'
              }`}
            >
              <LayoutGrid size={14} strokeWidth={1.75} /> Mes
            </button>
            <button
              type="button"
              aria-pressed={viewMode === 'agenda'}
              onClick={() => {
                setViewMode('agenda')
                setHasUserChangedView(true)
              }}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                viewMode === 'agenda' ? 'bg-ink text-surface' : 'text-ink-muted hover:text-ink'
              }`}
            >
              <List size={14} strokeWidth={1.75} /> Agenda
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Columna Principal (8 cols en desktop) */}
          <div className="lg:col-span-8 space-y-5">
            {/* Navegación de Mes */}
            <div className="bg-surface rounded-2xl border border-ink/10 px-5 py-4 flex flex-wrap items-center justify-between gap-4 shadow-sm">
              <div className="flex items-center gap-3">
                <h2
                  data-testid="calendar-month-heading"
                  className="text-2xl sm:text-3xl font-bold tracking-tight text-ink"
                >
                  {MONTHS[month]} <span className="text-ink-muted font-medium">{year}</span>
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {nextSpecialInOtherMonth && nextSpecialEvent && (
                  <button
                    type="button"
                    onClick={handleJumpToNextSpecial}
                    className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft text-accent hover:bg-accent hover:text-white px-3.5 py-2 text-xs font-semibold transition-colors"
                  >
                    <Sparkles size={13} strokeWidth={1.75} /> Próximo evento especial
                  </button>
                )}

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handlePrevMonth}
                    className="p-2 min-h-10 min-w-10 rounded-full border border-ink/15 text-ink hover:bg-ink hover:text-surface transition-colors flex items-center justify-center"
                    aria-label="Mes anterior"
                  >
                    <ChevronLeft size={18} strokeWidth={2} />
                  </button>
                  <button
                    type="button"
                    onClick={handleGoToday}
                    className="px-4 py-2 min-h-10 rounded-full border border-ink/15 text-xs font-semibold text-ink hover:bg-ink hover:text-surface transition-colors"
                  >
                    Mes Actual
                  </button>
                  <button
                    type="button"
                    onClick={handleNextMonth}
                    className="p-2 min-h-10 min-w-10 rounded-full border border-ink/15 text-ink hover:bg-ink hover:text-surface transition-colors flex items-center justify-center"
                    aria-label="Mes siguiente"
                  >
                    <ChevronRight size={18} strokeWidth={2} />
                  </button>
                </div>
              </div>
            </div>

            {/* VISTA GRILLA MENSUAL */}
            {viewMode === 'grid' ? (
              <div className="space-y-5">
                <div className="bg-surface rounded-2xl border border-ink/10 p-3 sm:p-5 shadow-sm">
                  {/* Cabecera días */}
                  <div className="grid grid-cols-7 text-center pb-3 mb-2 border-b border-ink/10">
                    {DAYS_OF_WEEK.map((day) => (
                      <div key={day} className="text-[11px] font-semibold tracking-wider text-ink-muted">
                        {day}
                      </div>
                    ))}
                  </div>

                  {/* Celdas */}
                  <div className="grid grid-cols-7 gap-1 sm:gap-2">
                    {gridItems.map((item) => {
                      const cellDateStr = toLocalDateStr(item.date)
                      const isToday = cellDateStr === todayStr
                      const isSelected = cellDateStr === selectedDateStr
                      const dayEvents = item.events

                      return (
                        <div
                          key={cellDateStr}
                          onClick={() => setSelectedDateStr(cellDateStr)}
                          className={`relative rounded-xl p-1.5 sm:p-2 flex flex-col justify-between transition-all min-h-[64px] md:min-h-[118px] border cursor-pointer ${
                            item.isCurrentMonth
                              ? 'bg-surface hover:border-ink/30'
                              : 'bg-canvas/60 text-ink-muted/45 border-transparent'
                          } ${
                            isSelected
                              ? 'border-ink ring-2 ring-ink/15'
                              : isToday
                                ? 'border-accent bg-accent-soft/40'
                                : 'border-ink/10'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span
                              className={`text-xs font-bold leading-none ${
                                isToday
                                  ? 'inline-flex items-center justify-center w-6 h-6 rounded-full bg-accent text-white'
                                  : item.isCurrentMonth
                                    ? 'text-ink'
                                    : 'text-ink-muted/50'
                              }`}
                            >
                              {item.day}
                            </span>
                            {isToday && (
                              <span className="hidden md:inline-block text-[10px] font-bold text-accent">
                                Hoy
                              </span>
                            )}
                          </div>

                          {/* Móvil (< md): puntos indicadores limpios y legibles */}
                          <div className="flex md:hidden items-center justify-center gap-1 mt-2 min-h-[10px]">
                            {dayEvents.slice(0, 3).map((ev, idx) => (
                              <span
                                key={ev.id || `${cellDateStr}-dot-${idx}`}
                                className={`w-1.5 h-1.5 rounded-full ${getCategoryVisuals(ev.category).dot}`}
                              />
                            ))}
                            {dayEvents.length > 3 && (
                              <span className="text-[9px] font-bold text-ink-muted">+</span>
                            )}
                          </div>

                          {/* Desktop (>= md): chips legibles de cada evento */}
                          <div className="hidden md:flex flex-col gap-1 mt-2 w-full">
                            {dayEvents.slice(0, 3).map((ev, evIdx) => {
                              const vis = getCategoryVisuals(ev.category)
                              const formattedTime = formatTimeDisplay(ev.time)
                              const multiTag = ev.multiDayInfo
                                ? `Día ${ev.multiDayInfo.dayIndex}/${ev.multiDayInfo.totalDays}`
                                : null

                              return (
                                <button
                                  type="button"
                                  key={ev.id || `${cellDateStr}-${evIdx}`}
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    setSelectedDateStr(cellDateStr)
                                    handleOpenEventModal(ev)
                                  }}
                                  className={`w-full text-left px-2 py-1 rounded-lg border text-[11px] leading-tight transition-transform hover:scale-[1.01] ${vis.soft}`}
                                  title={`${formattedTime ? `${formattedTime} - ` : ''}${ev.title}`}
                                >
                                  <div className="flex items-center justify-between gap-1">
                                    <span className="text-[10px] font-medium opacity-80 truncate">
                                      {formattedTime || multiTag || vis.label}
                                    </span>
                                    {multiTag && formattedTime && (
                                      <span className="text-[9px] font-bold opacity-75 flex-shrink-0">
                                        {ev.multiDayInfo.dayIndex}/{ev.multiDayInfo.totalDays}
                                      </span>
                                    )}
                                  </div>
                                  <span className="block font-semibold truncate">{ev.title}</span>
                                </button>
                              )
                            })}
                            {dayEvents.length > 3 && (
                              <span className="text-[10px] font-semibold text-ink-muted px-1">
                                +{dayEvents.length - 3} más
                              </span>
                            )}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>

                {/* Panel del Día Seleccionado (imprescindible en móvil y útil en desktop) */}
                <div
                  data-testid="selected-day-panel"
                  className="bg-surface rounded-2xl border border-ink/10 p-5 shadow-sm"
                >
                  <div className="flex items-center justify-between gap-3 pb-3 mb-4 border-b border-ink/10">
                    <div>
                      <span className="text-xs font-semibold text-accent capitalize">
                        {selectedDateStr === todayStr ? 'Hoy' : 'Día seleccionado'}
                      </span>
                      <h3 className="text-lg font-bold capitalize text-ink">{selectedDayFormatted}</h3>
                    </div>
                    <span className="text-xs font-semibold text-ink-muted bg-surface-muted px-3 py-1 rounded-full">
                      {selectedDayItem?.events?.length || 0}{' '}
                      {(selectedDayItem?.events?.length || 0) === 1 ? 'actividad' : 'actividades'}
                    </span>
                  </div>

                  {!selectedDayItem?.events?.length ? (
                    <p className="text-sm text-ink-muted py-4">
                      No hay actividades programadas para este día con el filtro actual.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {selectedDayItem.events.map((ev, idx) => {
                        const vis = getCategoryVisuals(ev.category)
                        const formattedTime = formatTimeDisplay(ev.time)
                        return (
                          <button
                            key={ev.id || `sel-${idx}`}
                            type="button"
                            onClick={() => handleOpenEventModal(ev)}
                            className="w-full text-left p-4 rounded-xl bg-canvas hover:bg-surface-muted/80 border border-ink/10 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                          >
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${vis.pill}`}>
                                  {vis.label}
                                </span>
                                {ev.multiDayInfo && (
                                  <span className="text-[11px] font-semibold text-accent">
                                    Día {ev.multiDayInfo.dayIndex} de {ev.multiDayInfo.totalDays}
                                  </span>
                                )}
                              </div>
                              <p className="text-base font-bold text-ink">{ev.title}</p>
                              <div className="flex flex-wrap items-center gap-3 text-xs text-ink-muted">
                                {formattedTime && (
                                  <span className="inline-flex items-center gap-1">
                                    <Clock size={13} strokeWidth={1.75} className="text-accent" />
                                    {formattedTime}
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
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-accent flex-shrink-0">
                              Ver detalles <ArrowRight size={14} strokeWidth={2} />
                            </span>
                          </button>
                        )
                      })}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              /* VISTA LISTA AGENDA */
              <div
                data-testid="calendar-agenda-view"
                className="bg-surface rounded-2xl border border-ink/10 p-5 sm:p-6 shadow-sm space-y-4"
              >
                {agendaItems.length === 0 ? (
                  <div className="py-12 text-center">
                    <p className="text-base font-semibold text-ink mb-1">
                      Sin actividades este mes
                    </p>
                    <p className="text-sm text-ink-muted">
                      Probá cambiar de mes o seleccionar &ldquo;Todos&rdquo; en los filtros.
                    </p>
                  </div>
                ) : (
                  agendaItems.map((group) => {
                    const isToday = group.dateStr === todayStr
                    return (
                      <div
                        key={group.dateStr}
                        className={`rounded-xl border p-4 flex flex-col sm:flex-row gap-4 ${
                          isToday ? 'border-accent bg-accent-soft/30' : 'border-ink/10 bg-canvas/50'
                        }`}
                      >
                        <div className="sm:w-28 flex sm:flex-col items-baseline sm:items-start gap-2 sm:gap-0.5 flex-shrink-0">
                          <span className="text-2xl font-bold text-ink leading-none">{group.day}</span>
                          <span className="text-xs font-semibold capitalize text-ink-muted">
                            {group.weekday}
                          </span>
                          {isToday && (
                            <span className="text-[10px] font-bold bg-accent text-white px-2 py-0.5 rounded-full sm:mt-1">
                              Hoy
                            </span>
                          )}
                        </div>

                        <div className="flex-1 space-y-2.5">
                          {group.events.map((ev, idx) => {
                            const vis = getCategoryVisuals(ev.category)
                            const formattedTime = formatTimeDisplay(ev.time)
                            return (
                              <button
                                key={ev.id || `${group.dateStr}-ag-${idx}`}
                                type="button"
                                onClick={() => handleOpenEventModal(ev)}
                                className="w-full text-left p-3.5 rounded-xl bg-surface border border-ink/10 hover:border-ink/30 transition-colors flex flex-wrap items-center justify-between gap-3"
                              >
                                <div className="space-y-1 min-w-0">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className={`text-[10px] font-semibold px-2.5 py-0.5 rounded-full ${vis.pill}`}>
                                      {vis.label}
                                    </span>
                                    {ev.multiDayInfo && (
                                      <span className="text-[11px] font-semibold text-accent">
                                        Día {ev.multiDayInfo.dayIndex}/{ev.multiDayInfo.totalDays}
                                      </span>
                                    )}
                                  </div>
                                  <h4 className="text-sm sm:text-base font-bold text-ink">{ev.title}</h4>
                                  {formattedTime && (
                                    <p className="text-xs text-ink-muted flex items-center gap-1">
                                      <Clock size={12} strokeWidth={1.75} className="text-accent" />
                                      {formattedTime}
                                    </p>
                                  )}
                                </div>
                                <span className="text-xs font-semibold text-accent inline-flex items-center gap-1">
                                  Detalles <ArrowRight size={13} strokeWidth={2} />
                                </span>
                              </button>
                            )
                          })}
                        </div>
                      </div>
                    )
                  })
                )}
              </div>
            )}
          </div>

          {/* Columna Lateral: Próximos Eventos Especiales (4 cols en desktop) */}
          <aside className="lg:col-span-4 space-y-4">
            <div className="bg-surface rounded-2xl border border-ink/10 p-6 shadow-sm">
              <div className="flex items-center justify-between pb-4 mb-5 border-b border-ink/10">
                <h3 className="text-lg font-bold text-ink flex items-center gap-2">
                  <CalendarIcon size={18} strokeWidth={1.75} className="text-accent" />
                  Eventos Especiales
                </h3>
                <span className="text-xs font-semibold text-ink-muted">{upcomingEvents.length}</span>
              </div>

              {isLoadingEvents ? (
                <div className="space-y-4">
                  {[0, 1].map((i) => (
                    <div key={i} className="p-4 rounded-xl bg-canvas animate-pulse space-y-3">
                      <div className="h-28 bg-surface-muted rounded-lg" />
                      <div className="h-4 bg-surface-muted rounded w-2/3" />
                      <div className="h-3 bg-surface-muted rounded w-1/2" />
                    </div>
                  ))}
                </div>
              ) : upcomingEvents.length === 0 ? (
                <div className="py-10 text-center space-y-2">
                  <p className="text-sm font-semibold text-ink">No hay eventos especiales próximos</p>
                  <p className="text-xs text-ink-muted">
                    Te esperamos en nuestras reuniones semanales todos los miércoles, sábados y domingos.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {upcomingEvents.map((ev) => {
                    const vis = getCategoryVisuals(ev.category)
                    const formattedTime = formatTimeDisplay(ev.time)
                    const startFormatted = formatEventDate(ev.start_date)
                    const [startDay, startMonth] = startFormatted.split(' ')
                    const hasRange = Boolean(ev.end_date && ev.end_date !== ev.start_date)
                    const endFormatted = hasRange ? formatEventDate(ev.end_date) : ''
                    const [endDay, endMonth] = endFormatted.split(' ')
                    const relativeBadge = getRelativeEventBadge(ev.start_date, ev.end_date, today)
                    const flyerUrl = sanitizeImageUrl(ev.image || ev.bg_image, '')

                    return (
                      <button
                        type="button"
                        key={ev.id}
                        onClick={() => handleOpenEventModal(ev)}
                        className="group w-full text-left rounded-xl bg-canvas hover:bg-surface border border-ink/10 hover:border-ink/25 hover:shadow-md overflow-hidden transition-all"
                      >
                        {flyerUrl && (
                          <div className="aspect-[16/9] w-full overflow-hidden bg-surface-muted">
                            <img
                              src={flyerUrl}
                              alt={ev.title}
                              loading="lazy"
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                          </div>
                        )}

                        <div className="p-4 space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${vis.pill}`}>
                              {vis.label}
                            </span>
                            {relativeBadge && (
                              <span className="text-[11px] font-bold text-accent">
                                {relativeBadge}
                              </span>
                            )}
                          </div>

                          <div className="flex items-baseline gap-1.5">
                            <span className="font-display text-2xl font-bold text-ink leading-none">
                              {startDay}
                            </span>
                            <span className="text-xs font-semibold text-ink-muted">
                              {startMonth}
                              {hasRange ? ' al' : ''}
                            </span>
                            {hasRange && (
                              <>
                                <span className="font-display text-2xl font-bold text-ink leading-none">
                                  {endDay}
                                </span>
                                <span className="text-xs font-semibold text-ink-muted">{endMonth}</span>
                              </>
                            )}
                          </div>

                          <div>
                            <h4 className="text-base font-bold text-ink group-hover:text-accent transition-colors leading-snug">
                              {ev.title}
                            </h4>
                            {ev.description && (
                              <p className="text-xs text-ink-muted mt-1 line-clamp-2 leading-relaxed">
                                {ev.description}
                              </p>
                            )}
                          </div>

                          <div className="flex items-center justify-between gap-2 pt-3 border-t border-ink/10 text-xs">
                            {formattedTime ? (
                              <span className="inline-flex items-center gap-1 text-ink-muted truncate">
                                <Clock size={12} strokeWidth={1.75} className="text-accent flex-shrink-0" />
                                <span className="truncate">{formattedTime}</span>
                              </span>
                            ) : (
                              <span />
                            )}
                            <span className="inline-flex items-center gap-1 font-semibold text-accent flex-shrink-0">
                              Ver detalles <ArrowRight size={13} strokeWidth={2} />
                            </span>
                          </div>
                        </div>
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>

      <EventDetailModal
        event={selectedEvent}
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false)
          setSelectedEvent(null)
        }}
      />
    </div>
  )
}

export default Calendar
