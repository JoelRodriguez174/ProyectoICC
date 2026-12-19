# ProyectoICCVM — System Map Catalog

Mapa navegable de sustantivos (objetos), verbos (procesos) e impacto de cambios. El código en `src/` y el esquema de Supabase son siempre la fuente de verdad; este mapa los cita y nunca los duplica.

## Name Glossary (product vs code)

| Término de producto | Nombre en código / BD |
|---|---|
| Eventos especiales / campañas | Tabla `calendar_events`, store `events`, helpers `calendarHelpers.js` / `spontaneousEventHelpers.js` |
| Horarios regulares / servicios | Tabla `regular_services` + fallback `calendarEvents.js` |
| Ministerios y videos | Tablas `ministries` y `ministry_gallery_videos`, `src/pages/Ministerios.jsx`, `MinistryDetail.jsx` |
| Sedes / Nuestras Iglesias | Tabla `church_locations`, renderizado en `src/pages/About.jsx` |
| Panel Admin | Rutas `/admin/*`, guard `AdminRoute`, auth `useAuthStore.js`, tabla `admin_users` |
| Banner de anuncio superior | `Header.jsx` + `src/utils/headerHelpers.js` |

## Where to go

| Folder | Role |
|---|---|
| [CONTEXT.md](CONTEXT.md) | Reglas de lectura, universos (`live`/`leftover`/`ghost`) y contrato |
| [schema.md](_meta/schema.md) | Tipos de nodos y campos de frontmatter |
| [objects/CONTEXT.md](objects/CONTEXT.md) | Tarjetas de dominio, UI e infraestructura |
| [effects/CONTEXT.md](effects/CONTEXT.md) | Índice de impacto: qué abrir antes de editar |
| `processes/` | Flujos ejecutables que cruzan varios objetos |
| `_tools/` | `index.py` (regenera `_index.md`) y `links.py` (valida enlaces) |
