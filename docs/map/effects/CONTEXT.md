# Change-Impact Index (Effects)

Si vas a cambiar algo de la columna izquierda, abrí únicamente las tarjetas indicadas y luego verificá contra el código fuente real.

| Si vas a cambiar... | Abrí primero (1–3 tarjetas) | Qué NO toca |
|---|---|---|
| Eventos especiales, campañas o modal de detalle | [calendar-event.md](../objects/domain/calendar-event.md), [calendar-render.md](../processes/calendar-render.md) | `Contact.jsx`, `Ministerios.jsx` |
| Horarios regulares de cultos (Miércoles/Sábado/Domingo) | [regular-service.md](../objects/domain/regular-service.md), [calendar-render.md](../processes/calendar-render.md) | `churches`, `ministries` |
| Ministerios, videos embebidos o galería | [ministry.md](../objects/domain/ministry.md), [deploy-security.md](../objects/infra/deploy-security.md) | `calendar_events`, `Contact.jsx` |
| Sedes / Nuestras Iglesias (`Sobre Nosotros`) | [church.md](../objects/domain/church.md), [store.md](../objects/ui/store.md) | `Ubication.jsx` (mapa fijo) |
| Rutas, Header, Footer o página 404 | [routing-layout.md](../objects/ui/routing-layout.md), [door-design-system.md](../objects/ui/door-design-system.md) | Esquema Supabase |
| Panel Admin, login, permisos o subida WebP | [admin-auth.md](../objects/infra/admin-auth.md), [supabase-rls.md](../objects/infra/supabase-rls.md), [admin-crud.md](../processes/admin-crud.md) | `submitMail.js` |
| Formulario de contacto / Web3Forms | [contact-form.md](../processes/contact-form.md), [deploy-security.md](../objects/infra/deploy-security.md) | Supabase |
| Headers HTTP, CSP, Vercel o CI | [deploy-security.md](../objects/infra/deploy-security.md) | Lógica de dominio |
