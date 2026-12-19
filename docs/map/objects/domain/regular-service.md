---
type: object
cluster: domain
universe: live
status: verified
entity: supabase:public.regular_services
verified_at: 2026-12-17
---

# Regular Service

Horario semanal recurrente de reuniones (Miércoles, Sábado, Domingo) almacenado en `public.regular_services` con fallback local en `src/utils/calendarEvents.js`.

## Why this shape

Unifica la fuente de verdad de horarios entre Home (`Worship`), Ubicación (`Ubication`) y el Calendario (`calendarHelpers`), eliminando contradicciones hardcodeadas y permitiendo editarlos desde `/admin`.

## Shape

- Tabla Supabase `public.regular_services`: `id`, `day_of_week` (0–6), `day_label`, `title`, `time`, `category`, `location`, `description`, `sort_order`, `is_active`, `created_at`
- Fallback local y agrupador: `DEFAULT_REGULAR_SERVICES`, `getEventsForDate`, `groupRegularServicesByDay`

Citations: `src/utils/calendarEvents.js:5-99`, `src/store/useStore.js:141-174`, `src/components/admin/ServicesManager.jsx:1-262`

## Connected to

- **owns:** nada
- **owned-by:** Supabase `public` schema
- **joins:** [Calendar Event](calendar-event.md)
- **looks-like-but-is-not:** [Calendar Event](calendar-event.md) (fechas puntuales)

## If you change this

- **Hits:** `src/utils/calendarEvents.js`, `src/utils/calendarHelpers.js`, `src/components/sections/home/Worship.jsx`, `src/pages/Ubication.jsx`, `src/pages/Calendar.jsx`, `src/components/admin/ServicesManager.jsx`
- **Does not hit:** [Ministry](ministry.md), [Church](church.md)

## Surfaces

| Surface | Role |
|---|---|
| Visitante público | reads (SELECT vía RLS) |
| Panel Admin (`/admin`) | reads / writes (RLS `private.is_admin()`) |

## See

- Source: `src/utils/calendarEvents.js`
- Source: `src/components/admin/ServicesManager.jsx`
