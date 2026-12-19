---
type: process
status: verified
consumes:
  - ../objects/domain/calendar-event.md
  - ../objects/domain/regular-service.md
  - ../objects/ui/store.md
produces: []
verified_at: 2026-12-17
---

# calendar-render

Combina eventos especiales de Supabase con servicios recurrentes semanales para renderizar la grilla mensual, las tarjetas próximas, el banner del Header y la sección destacada del Home.

## Input -> Movement -> Output

Recibe `events` y `regularServices` desde Zustand. Por cada día de la grilla mensual prioriza los eventos especiales de BD (suplantando servicios estándar si hay coincidencia) y filtra campañas activas en ventana local de 30 días. Emite la grilla de 42 celdas, el anuncio del Header y el evento destacado del Home.

## Why this shape

Separar la combinación de fechas en helpers puros permite testear zonas horarias, eventos multi-día y reglas de suplantación con Vitest sin depender de la UI.

## Steps

1. `useStore.fetchEvents()` y `fetchRegularServices()` cargan datos desde Supabase con deduplicación (`src/store/useStore.js`).
2. `getCombinedEvents(y, m, d, dbEvents, regularServices)` decide por día si mostrar eventos especiales o servicios regulares (`src/utils/calendarHelpers.js:10-31`).
3. `getSpontaneousEvent(events)` selecciona la campaña/evento especial más próximo en hora local (`src/utils/spontaneousEventHelpers.js:5-43`).
4. `getActiveAnnouncement(events)` construye el banner superior del Header (`src/utils/headerHelpers.js:20-62`).

## If you change this

- **Hits:** `src/pages/Calendar.jsx`, `src/components/layout/Header.jsx`, `src/components/sections/home/SpontaneousEventSection.jsx`, `src/components/molecules/EventDetailModal.jsx`, tests unitarios de calendario
- **Does not hit:** `src/pages/Contact.jsx`, `src/pages/Ministerios.jsx`

## Surfaces

| Surface | Role |
|---|---|
| `Calendar.jsx`, `Header.jsx`, `SpontaneousEventSection.jsx` | renderizan el resultado |

## See

- Objects: [Calendar Event](../objects/domain/calendar-event.md), [Regular Service](../objects/domain/regular-service.md), [Store](../objects/ui/store.md)
- Source: `src/utils/calendarHelpers.js`
