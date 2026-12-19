---
type: object
cluster: infra
universe: live
status: verified
entity: vercel.json
verified_at: 2026-12-17
---

# Deploy and Security

Configuración de despliegue en Vercel (`vercel.json`, `vite.config.js`), headers de seguridad HTTP (CSP, frame protection, MIME sniffing) y pipeline CI en GitHub Actions.

## Why this shape

Vercel sirve el SPA directamente desde `/` con rewrites a `/index.html` y encabezados de seguridad estrictos; GitHub Actions corre validaciones automáticas antes de producción.

## Shape

- `vercel.json`: rewrites SPA + security headers
- `vite.config.js`: build Vite React (`base: '/'`)
- `.env.example`: contrato de variables de entorno

Citations: `vercel.json:1-8`, `vite.config.js:1-8`

## Connected to

- **owns:** headers HTTP, rewrites SPA, pipeline CI
- **owned-by:** Vercel + GitHub Actions
- **joins:** [Routing and Layout](../ui/routing-layout.md), [Supabase & RLS](supabase-rls.md)
- **looks-like-but-is-not:** lógica de negocio en `src/`

## If you change this

- **Hits:** carga de imágenes/iframes externos (CSP: Unsplash, Supabase, Google Maps, YouTube/Vimeo, Web3Forms), deep links SPA
- **Does not hit:** esquema de base de datos

## Surfaces

| Surface | Role |
|---|---|
| Vercel Edge | aplica headers y rewrites |
| GitHub Actions | ejecuta CI (lint, unit, build, audit, E2E) |

## See

- Source: `vercel.json`
- Source: `vite.config.js`
