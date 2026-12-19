---
type: process
status: verified
consumes: []
produces: []
verified_at: 2026-12-17
---

# contact-form

Envía peticiones de oración y mensajes de contacto desde `/contacto` hacia la API externa de Web3Forms usando `react-hook-form`.

## Input -> Movement -> Output

Recibe `name`, `email` y `message` validados por `react-hook-form` (más honeypot anti-spam). `submitMail` realiza un POST JSON a `https://api.web3forms.com/submit` con `VITE_WEB3FORMS_ACCESS_KEY`. Muestra confirmación o alerta de error en `Contact.jsx`.

## Why this shape

Evita mantener un backend SMTP propio para un formulario estático manteniendo validación en cliente y protección anti-bots básica.

## Steps

1. Validación de campos y honeypot en `src/pages/Contact.jsx:9-22,65-113`.
2. Envío HTTP en `src/utils/submitMail.js:1-23`.

## If you change this

- **Hits:** `src/pages/Contact.jsx`, `src/utils/submitMail.js`, CSP `connect-src` en `vercel.json`, tests E2E de contacto
- **Does not hit:** Supabase, `src/store/useStore.js`

## Surfaces

| Surface | Role |
|---|---|
| Visitante público | envía formulario |
| Web3Forms API | recibe y reenvía correo |

## See

- Objects: [Deploy and Security](../objects/infra/deploy-security.md)
- Source: `src/pages/Contact.jsx`
- Source: `src/utils/submitMail.js`
