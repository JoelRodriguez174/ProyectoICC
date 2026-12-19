---
type: object
cluster: domain
universe: live
status: verified
entity: supabase:public.church_locations
verified_at: 2026-12-17
---

# Church

Sede o iglesia hermana almacenada en `public.church_locations` y mostrada en el selector interactivo de "Nuestras Iglesias" en `/sobre-nosotros`.

## Why this shape

Permite listar y administrar múltiples ciudades/sedes con foto WebP, dirección y detalles sin hardcodear ubicaciones en `About.jsx`.

## Shape

- Tabla Supabase `public.church_locations`: `id`, `name`, `city`, `address`, `details`, `image`, `created_at`

Citations: `src/store/useStore.js:176-203`, `src/pages/About.jsx:88-165`, `src/components/admin/ChurchesManager.jsx:1-244`

## Connected to

- **owns:** nada
- **owned-by:** Supabase `public` schema
- **joins:** nada
- **looks-like-but-is-not:** `src/pages/Ubication.jsx` (mapa fijo de la sede Villa Mercedes)

## If you change this

- **Hits:** `src/store/useStore.js`, `src/pages/About.jsx`, `src/components/admin/ChurchesManager.jsx`
- **Does not hit:** `src/pages/Ubication.jsx`, [Calendar Event](calendar-event.md)

## Surfaces

| Surface | Role |
|---|---|
| Visitante público | reads (SELECT vía RLS) |
| Panel Admin (`/admin`) | reads / writes (RLS `private.is_admin()`) |

## See

- Source: `src/pages/About.jsx`
- Source: `src/components/admin/ChurchesManager.jsx`
