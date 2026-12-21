---
type: object
cluster: domain
universe: live
status: verified
entity: supabase:public.calendar_events
verified_at: 2026-12-21
---

# Calendar Event

Evento especial o campaña almacenado en `public.calendar_events` (con configuración global en `public.calendar_settings`) que alimenta el calendario dual Mes/Agenda, el banner superior del header y la tarjeta destacada del Home.

## Why this shape

Permite que eventos especiales (un día o rango multi-día con horarios JSONB por día) decidan individualmente si reemplazan o conviven con los servicios regulares (`replaces_regular_services`) y si se destacan en portada (`is_featured`), además de exportarse a Google Calendar, `.ics` y WhatsApp.

## Shape

- Tabla Supabase `calendar_events`: `id`, `title`, `description`, `start_date`, `end_date`, `time` (JSONB `[{ day, time }]`), `location`, `category`, `speaker`, `speaker_title`, `image`, `bg_image`, `pastor_image`, `price`, `schedule`, `replaces_regular_services` (bool), `is_featured` (bool)
- Tabla singleton `calendar_settings` (`id = 1`): `default_view` (`grid`|`agenda`), `highlight_window_days`, `show_regular_services`, `hero_title`, `hero_subtitle`

Citations: `src/store/useStore.js:126-206`, `src/utils/calendarHelpers.js:35-178`, `src/utils/calendarExport.js:1-162`, `src/components/admin/CalendarSettingsManager.jsx:1-155`

## Connected to

- **owns:** horarios embebidos (`time`, `schedule`) y preferencias de vista (`calendar_settings`)
- **owned-by:** Supabase `public` schema
- **joins:** [Regular Service](regular-service.md)
- **looks-like-but-is-not:** [Regular Service](regular-service.md) (servicios semanales fijos)

## If you change this

- **Hits:** `src/pages/Calendar.jsx`, `src/components/sections/home/SpontaneousEventSection.jsx`, `src/components/molecules/EventDetailModal.jsx`, `src/utils/headerHelpers.js`, `src/utils/calendarHelpers.js`, `src/utils/calendarExport.js`, `src/components/admin/EventsManager.jsx`, `src/components/admin/CalendarSettingsManager.jsx`
- **Does not hit:** [Ministry](ministry.md), [Church](church.md), `src/pages/Contact.jsx`

## Surfaces

| Surface | Role |
|---|---|
| Visitante público | reads (SELECT vía RLS) y exporta a Google Calendar / `.ics` / WhatsApp |
| Panel Admin (`/admin`) | reads / writes (RLS `private.is_admin()`) |

## See

- Source: `src/utils/calendarHelpers.js`
- Source: `src/utils/calendarExport.js`
- Source: `src/pages/Calendar.jsx`
