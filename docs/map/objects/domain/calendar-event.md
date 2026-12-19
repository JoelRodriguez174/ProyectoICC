---
type: object
cluster: domain
universe: live
status: verified
entity: supabase:public.calendar_events
verified_at: 2026-12-17
---

# Calendar Event

Evento especial o campaña almacenado en `public.calendar_events` que se muestra en el calendario, el banner superior del header y la sección destacada del Home.

## Why this shape

Permite que eventos especiales (un día o rango multi-día con horarios JSONB por día) reemplacen automáticamente los servicios recurrentes del mismo día sin perder la agenda estándar.

## Shape

- Tabla Supabase `calendar_events` ordenada por `start_date ASC`
- Campos consumidos en frontend: `id`, `title`, `description`, `start_date` (`YYYY-MM-DD`), `end_date` (nullable), `time` (string o JSONB `[{ day, time }]`), `location`, `category` (`campaña` | `retiro` | `especial` | `servicio`), `speaker`, `speaker_title`, `image`, `bg_image`, `pastor_image`, `price`, `schedule`

Citations: `src/store/useStore.js:78-102`, `src/utils/calendarHelpers.js:10-31`, `src/components/molecules/EventDetailModal.jsx:41-54`

## Connected to

- **owns:** horarios embebidos (`time`, `schedule`)
- **owned-by:** Supabase `public` schema
- **joins:** [Regular Service](regular-service.md) (los eventos en BD suplantan los servicios recurrentes de ese día)
- **looks-like-but-is-not:** [Regular Service](regular-service.md) (servicios semanales fijos)

## If you change this

- **Hits:** `src/pages/Calendar.jsx`, `src/components/sections/home/SpontaneousEventSection.jsx`, `src/components/molecules/EventDetailModal.jsx`, `src/utils/headerHelpers.js`, `src/utils/calendarHelpers.js`, `src/utils/spontaneousEventHelpers.js`, [Admin Auth](../infra/admin-auth.md)
- **Does not hit:** [Ministry](ministry.md), [Church](church.md), `src/pages/Contact.jsx`

## Surfaces

| Surface | Role |
|---|---|
| Visitante público | reads (SELECT vía RLS) |
| Panel Admin (`/admin`) | reads / writes (RLS `is_admin()`) |

## See

- Source: `src/utils/calendarHelpers.js`
- Source: `src/utils/spontaneousEventHelpers.js`
- Source: `src/components/molecules/EventDetailModal.jsx`
