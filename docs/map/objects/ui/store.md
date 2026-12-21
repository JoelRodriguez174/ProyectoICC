---
type: object
cluster: ui
universe: live
status: verified
entity: src/store/useStore.js
verified_at: 2026-12-17
---

# Store

Estado global de la aplicación en Zustand (`src/store/useStore.js`) para estado de UI compartida (`isMenuOpen`, `isScrolled`) y caché de datos públicos de Supabase (`events`, `regularServices`, `ministries`, `churches`).

## Why this shape

Evita prop drilling entre `Header`, páginas y secciones de `Home` y permite deduplicar fetches de Supabase cuando múltiples componentes montados leen la misma colección.

## Shape

- UI: `isMenuOpen`, `toggleMenu`, `closeMenu`, `isScrolled`, `setIsScrolled`, `theme`, `setTheme`, `toggleTheme`
- Datos con caché `stale-while-revalidate` en `src/utils/clientCache.js` (`events` 15m, `regularServices`/`calendarSettings` 1h, `ministries`/`churches` 2h) e invalidación inmediata en `/admin` (`force: true`)

Citations: `src/store/useStore.js:4-138`

## Connected to

- **owns:** estado cliente compartido
- **owned-by:** aplicación React
- **joins:** [Supabase & RLS](../infra/supabase-rls.md), [Calendar Event](../domain/calendar-event.md), [Ministry](../domain/ministry.md), [Church](../domain/church.md)
- **looks-like-but-is-not:** `useAuthStore` (sesión administrativa separada)

## If you change this

- **Hits:** `Header.jsx`, `Calendar.jsx`, `SpontaneousEventSection.jsx`, `Ministerios.jsx`, `MinistryDetail.jsx`, `About.jsx`
- **Does not hit:** `Contact.jsx`

## Surfaces

| Surface | Role |
|---|---|
| Componentes públicos | reads / triggers fetch |
| Panel Admin | invalida/refresca tras mutaciones |

## See

- Source: `src/store/useStore.js`
