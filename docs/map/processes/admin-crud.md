---
type: process
status: verified
consumes:
  - ../objects/infra/admin-auth.md
  - ../objects/infra/supabase-rls.md
produces:
  - ../objects/domain/calendar-event.md
  - ../objects/domain/regular-service.md
  - ../objects/domain/ministry.md
  - ../objects/domain/church.md
verified_at: 2026-12-17
---

# admin-crud

Flujo autenticado del panel `/admin` para crear, editar y eliminar eventos, horarios regulares, ministerios/videos y sedes con conversión automática de imágenes a WebP antes de subirlas a Supabase Storage.

## Input -> Movement -> Output

El administrador se autentica con Supabase Auth en `/admin/login` y es validado contra `public.admin_users`. Las imágenes seleccionadas en `WebpImageField` se convierten a WebP en cliente (`convertImageToWebp`) y se suben al bucket `media` (`uploadWebpImage`); los enlaces de video se normalizan con `sanitizeVideoEmbedUrl`. Tras cada mutación validada por RLS `private.is_admin()`, se refresca el store Zustand (`force: true`).

## Why this shape

Convertir a WebP en cliente garantiza assets ultra-livianos sin backend intermedio, mientras que RLS en Postgres y `allowed_mime_types = ['image/webp']` en Storage imponen el contrato server-side.

## Steps

1. Autenticación y verificación de rol en `src/store/useAuthStore.js:90-137` y `src/components/admin/AdminRoute.jsx:5-25`.
2. Conversión a WebP y subida a Storage en `src/utils/imageToWebp.js:12-84`, `src/utils/storageUpload.js:15-44` y `src/components/admin/WebpImageField.jsx:23-51`.
3. Mutaciones CRUD y refresh de caché en `src/components/admin/EventsManager.jsx`, `ServicesManager.jsx`, `MinistriesManager.jsx` y `ChurchesManager.jsx`.

## If you change this

- **Hits:** `src/pages/admin/*`, `src/components/admin/*`, `src/utils/imageToWebp.js`, `src/utils/storageUpload.js`, `src/utils/urlSanitizer.js`, `tests/e2e/security-and-admin.spec.js`
- **Does not hit:** `src/utils/submitMail.js`

## Surfaces

| Surface | Role |
|---|---|
| Administrador autenticado | ejecuta mutaciones CRUD |

## See

- Objects: [Admin Auth](../objects/infra/admin-auth.md), [Supabase & RLS](../objects/infra/supabase-rls.md)
- Source: `src/pages/admin/AdminDashboard.jsx`
