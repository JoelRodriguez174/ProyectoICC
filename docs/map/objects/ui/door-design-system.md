---
type: object
cluster: ui
universe: live
status: verified
entity: tailwind.config.js
verified_at: 2026-12-21
---

# Door Design System

Sistema visual editorial claro y vivo para Iglesia Casa del Alfarero: lienzo alabastro (`#F8F8F6`), superficies blancas (`#FFFFFF`), tinta carbón (`#111315`), acento único carmesí (`#D93829`), fuentes locales `Bricolage Grotesque` + `Plus Jakarta Sans` y fotografía a color real.

## Why this shape

Reemplaza los patrones genéricos de oscuridad/glassmorphism/grayscale por una identidad cálida, legible y consistente en todas las vistas públicas, con una sola escala de radios (`rounded-2xl`, `rounded-xl`, `rounded-full`) y contraste WCAG AA.

## Shape

- Tokens con variables CSS RGB (`:root` claro / `html.dark` oscuro Door Church) en `tailwind.config.js` y `src/index.css`:
  - Claro: `canvas` (`#F8F8F6`), `surface` (`#FFFFFF`), `surface-muted` (`#EFEFED`), `ink` (`#111315`), `ink-muted` (`#525866`), `accent` (`#D93829`)
  - Oscuro (`html.dark`): `canvas` (`#09090B`), `surface` (`#141417`), `surface-muted` (`#222226`), `ink` (`#FAFAFA`), `ink-muted` (`#A1A1AA`), `accent` (`#EF4444`)
- Persistencia de tema en `src/utils/theme.js` y `useStore` (`toggleTheme`), aplicado antes del primer render en `src/main.jsx` (100% compatible con CSP `script-src 'self'`)
- Fuentes auto-hospedadas en `src/main.jsx`: `@fontsource-variable/bricolage-grotesque` y `@fontsource-variable/plus-jakarta-sans`
- Clases utilitarias en `src/index.css`: `.btn-primary`, `.btn-dark`, `.btn-outline-light`, `.btn-outline-dark`, `.reveal`, `.reveal-active`
- Iconografía exclusiva: `lucide-react` (`strokeWidth={1.75}` estándar)
- Imágenes: formato **WebP** optimizado (`public/logo.webp` y conversión automática a WebP al subir en Admin)

Citations: `tailwind.config.js:8-24`, `src/main.jsx:3-4`, `src/index.css:5-88`

## Connected to

- **owns:** tokens visuales, tipografía local y utilidades globales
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
