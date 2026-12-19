/**
 * Horarios regulares por defecto (fallback cuando Supabase no está configurado o todavía no cargó).
 * La fuente de verdad en producción es la tabla `regular_services` gestionada desde `/admin`.
 */
export const DEFAULT_REGULAR_SERVICES = [
  {
    id: 'default-wed',
    day_of_week: 3,
    day_label: 'Miércoles',
    title: 'Servicio General',
    time: '20:00 hs',
    category: 'servicio',
    sort_order: 1,
    is_active: true,
  },
  {
    id: 'default-sat',
    day_of_week: 6,
    day_label: 'Sábado',
    title: 'Evangelismo',
    time: '20:00 hs',
    category: 'evangelismo',
    sort_order: 2,
    is_active: true,
  },
  {
    id: 'default-sun-1',
    day_of_week: 0,
    day_label: 'Domingo',
    title: 'Servicio General',
    time: '11:00 hs',
    category: 'servicio',
    sort_order: 3,
    is_active: true,
  },
  {
    id: 'default-sun-2',
    day_of_week: 0,
    day_label: 'Domingo',
    title: 'Servicio General',
    time: '19:00 hs',
    category: 'servicio',
    sort_order: 4,
    is_active: true,
  },
]

/**
 * Devuelve los servicios regulares correspondientes a una fecha dada.
 *
 * @param {number} year
 * @param {number} month - Índice de mes base 0 (0 = Enero)
 * @param {number} day
 * @param {Array} [regularServices] - Servicios desde Supabase (si está vacío usa DEFAULT_REGULAR_SERVICES)
 * @returns {Array}
 */
export function getEventsForDate(year, month, day, regularServices = null) {
  const date = new Date(year, month, day)
  const dayOfWeek = date.getDay()
  const source =
    Array.isArray(regularServices) && regularServices.length > 0
      ? regularServices
      : DEFAULT_REGULAR_SERVICES

  return source
    .filter((service) => service.is_active !== false && Number(service.day_of_week) === dayOfWeek)
    .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
    .map((service) => ({
      id: `${service.id || 'svc'}-${year}-${month}-${day}`,
      title: service.title,
      time: service.time,
      category: service.category || 'servicio',
      location: service.location || '3 de Febrero 660, Villa Mercedes',
      description: service.description || null,
      isRecurrent: true,
    }))
}

/**
 * Agrupa los servicios regulares por día para mostrar en Home (`Worship`) y `Ubication`.
 *
 * @param {Array} [regularServices]
 * @returns {Array<{ day_of_week: number, day_label: string, items: Array }>}
 */
export function groupRegularServicesByDay(regularServices = null) {
  const source =
    Array.isArray(regularServices) && regularServices.length > 0
      ? regularServices
      : DEFAULT_REGULAR_SERVICES

  const active = source
    .filter((s) => s.is_active !== false)
    .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))

  const groups = new Map()
  for (const svc of active) {
    const key = Number(svc.day_of_week)
    if (!groups.has(key)) {
      groups.set(key, {
        day_of_week: key,
        day_label: svc.day_label,
        items: [],
      })
    }
    groups.get(key).items.push(svc)
  }

  return Array.from(groups.values())
}
