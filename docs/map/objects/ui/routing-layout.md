---
type: object
cluster: ui
universe: live
status: verified
entity: src/routes.jsx
verified_at: 2026-12-17
---

# Routing and Layout

Enrutamiento centralizado en `src/routes.jsx` y shell global (`Header`, `<main>`, `Footer`, `ScrollToTop`) montado en `src/App.jsx`.

## Why this shape

Centraliza rutas públicas y ocultas (`hidden: true`) en un único arreglo para que `App.jsx` y la navegación (`Header` / `Footer`) no diverjan, y aísla `/admin/*` en rutas lazy-loaded.

## Shape

- Rutas públicas: `/`, `/sobre-nosotros`, `/ministerios`, `/ministerios/:slug`, `/ubicacion`, `/calendario`, `/contacto`
- Rutas admin (en construcción): `/admin/login`, `/admin/*`
- Fallback 404 (`*`) y `ErrorBoundary` en `src/App.jsx`

Citations: `src/routes.jsx:10-47`, `src/App.jsx:8-42`, `src/components/layout/Header.jsx:9-154`, `src/components/layout/Footer.jsx:6-64`

## Connected to

- **owns:** `Header`, `Footer`, `ScrollToTop`, rutas de páginas
- **owned-by:** `src/main.jsx`
- **joins:** [Store](store.md), [Admin Auth](../infra/admin-auth.md)
- **looks-like-but-is-not:** `vercel.json` (rewrite SPA a nivel servidor)

## If you change this

- **Hits:** `src/App.jsx`, `src/routes.jsx`, `src/components/layout/Header.jsx`, `src/components/layout/Footer.jsx`, tests E2E de navegación
- **Does not hit:** esquema de Supabase

## Surfaces

| Surface | Role |
|---|---|
| Navegador | reads / renders |

## See

- Source: `src/routes.jsx`
- Source: `src/App.jsx`
