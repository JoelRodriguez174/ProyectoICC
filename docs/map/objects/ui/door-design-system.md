---
type: object
cluster: ui
universe: live
status: verified
entity: tailwind.config.js
verified_at: 2026-12-17
---

# Door Design System

Identidad visual "Door Church" de alto contraste blanco y negro, tipografía audaz en mayúsculas (`font-black uppercase tracking-tighter`), botones sólidos y animaciones de scroll `.reveal`.

## Why this shape

Mantiene consistencia editorial de alto impacto en todas las vistas públicas y administrativas usando tokens de Tailwind y utilidades CSS mínimas sin librerías de UI pesadas.

## Shape

- Tokens en `tailwind.config.js`: `primary` (`#000000`), `secondary` (`#4b5563`), `accent` (`#ef4444`), `bg-main` (`#ffffff`), `bg-secondary` (`#f9fafb`)
- Clases en `src/index.css`: `.btn-primary-door`, `.btn-outline-door`, `.nav-link`, `.reveal`, `.reveal-active`, `.section-hero`, `.scrollbar-dark`
- Iconografía exclusiva: `lucide-react`
- Imágenes: formato **WebP** optimizado (`public/logo.webp` y conversión automática a WebP al subir en Admin)

Citations: `tailwind.config.js:8-16`, `src/index.css:5-87`

## Connected to

- **owns:** tokens visuales y utilidades globales
- **owned-by:** Tailwind CSS v3 + PostCSS
- **joins:** [Routing and Layout](routing-layout.md)
- **looks-like-but-is-not:** lógica de dominio

## If you change this

- **Hits:** todos los componentes en `src/components/` y `src/pages/`
- **Does not hit:** Supabase, `src/utils/`

## Surfaces

| Surface | Role |
|---|---|
| Todo el frontend | reads |

## See

- Source: `tailwind.config.js`
- Source: `src/index.css`
