---
type: object
cluster: infra
universe: live
status: verified
entity: src/store/useAuthStore.js
verified_at: 2026-12-21
---

# Admin Auth

Autenticación del panel administrativo (`/admin/login` y `AdminRoute`) mediante Supabase Auth + verificación de rol contra `public.admin_users` (evaluada tanto en RLS como en UI).

## Why this shape

Impide que cualquier usuario autenticado común escriba en la base de datos o ingrese al dashboard: solo los UUIDs registrados en `public.admin_users` pasan `private.is_admin()` y la verificación en `useAuthStore`.

## Shape

- Store de sesión: `src/store/useAuthStore.js` (`initialize`, `signIn`, `signOut`, `isAdmin`, expiración por inactividad tras 30 minutos vía `ADMIN_IDLE_TIMEOUT_MS` y `iccvm_admin_last_activity`)
- Guard de ruta: `src/components/admin/AdminRoute.jsx` (redirige anónimos/no-admin a `/admin/login` y monitorea actividad del usuario + `visibilitychange` para cerrar sesión tras 30 min sin actividad)
- Login UI: `src/pages/admin/AdminLogin.jsx` (bloqueo temporal de 30s tras 5 intentos fallidos + aviso si la sesión expiró por inactividad)
- Dashboard lazy-loaded: `src/pages/admin/AdminDashboard.jsx`

Citations: `src/store/useAuthStore.js:1-147`, `src/components/admin/AdminRoute.jsx:1-27`, `src/pages/admin/AdminLogin.jsx:1-125`

## Connected to

- **owns:** sesión admin en cliente y guard de rutas `/admin/*`
- **owned-by:** Supabase Auth + Postgres RLS
- **joins:** [Supabase & RLS](supabase-rls.md), [Routing and Layout](../ui/routing-layout.md)
- **looks-like-but-is-not:** [Store](../ui/store.md)

## If you change this

- **Hits:** `src/pages/admin/*`, `src/components/admin/*`, `src/App.jsx`, políticas RLS en Supabase, `tests/e2e/security-and-admin.spec.js`
- **Does not hit:** páginas públicas

## Surfaces

| Surface | Role |
|---|---|
| Administrador en `admin_users` | login / logout / CRUD |
| Visitante anónimo o usuario no-admin | redirigido / rechazado en `/admin/login` |

## See

- Source: `src/store/useAuthStore.js`
- Source: `src/components/admin/AdminRoute.jsx`
