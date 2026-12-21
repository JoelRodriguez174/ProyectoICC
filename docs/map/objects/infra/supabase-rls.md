---
type: object
cluster: infra
universe: live
status: verified
entity: src/utils/supabase.js
verified_at: 2026-12-17
---

# Supabase and RLS

Cliente Supabase (`src/utils/supabase.js`), esquema Postgres (`public` + `private`), políticas Row Level Security (RLS) y bucket de Storage `media` (solo WebP).

## Why this shape

El frontend opera con `VITE_SUPABASE_ANON_KEY` en el navegador; toda autorización de escritura en tablas y Storage se impone server-side mediante RLS llamando a `private.is_admin()` (sin exponer funciones `SECURITY DEFINER` en `public`).

## Shape

- Proyecto Supabase: `evfxifbbzooktasdnbfg`
- Cliente browser: `src/utils/supabase.js:1-19`
- Tablas con RLS habilitado: `calendar_events`, `calendar_settings`, `regular_services`, `ministries`, `ministry_gallery_videos`, `church_locations`, `admin_users`
- Helper privado: `private.is_admin()` (`SECURITY DEFINER`, `SET search_path = ''`)
- Bucket Storage `media`: `public = true`, límite `5 MB`, `allowed_mime_types = ['image/webp']`, escritura restringida a `private.is_admin()`

Citations: `src/utils/supabase.js:1-19`, `src/utils/storageUpload.js:1-45`

## Connected to

- **owns:** tablas de dominio, `admin_users` y bucket `media`
- **owned-by:** infraestructura Supabase
- **joins:** [Admin Auth](admin-auth.md), [Store](../ui/store.md)
- **looks-like-but-is-not:** Web3Forms (`src/utils/submitMail.js`)

## If you change this

- **Hits:** `src/utils/supabase.js`, `src/utils/storageUpload.js`, `src/store/useStore.js`, todo el panel `/admin`, migraciones SQL
- **Does not hit:** `src/utils/submitMail.js`

## Surfaces

| Surface | Role |
|---|---|
| `anon` | SELECT en tablas públicas y lectura de Storage `media` |
| `authenticated` (`private.is_admin()`) | CRUD en tablas y upload/delete en Storage `media` |

## See

- Source: `src/utils/supabase.js`
- Source: `src/utils/storageUpload.js`
