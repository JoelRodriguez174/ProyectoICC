# ProyectoICCVM — Iglesia Casa del Alfarero

Sitio web institucional y panel administrativo de Iglesia Casa del Alfarero (Villa Mercedes, San Luis). Stack: React 18, Vite, Tailwind CSS v3, Zustand, React Router v6, Supabase y Playwright/Vitest.

## Where things live

| Folder / File | What it holds |
|---|---|
| `src/` | Código fuente de la aplicación (source of truth) |
| `docs/map/` | ICM System Map: catálogo de objetos, procesos e índice de impacto |
| `docs/release/` | Gate de verificación pre-producción (lint, unit, build, audit, E2E, RLS) |
| `.agents/skills/` | Skills locales de QA, seguridad, a11y y SEO instaladas para este repo |
| `tests/` | Suite de pruebas unitarias (Vitest) y E2E (Playwright) |

## Route by task

| If you are... | Open first | Then stop at |
|---|---|---|
| Orientándote en el repo o buscando un módulo | [Map catalog](docs/map/AGENTS.md) | 1–3 tarjetas relevantes |
| Editando un archivo, tabla o flujo | [Effects index](docs/map/effects/CONTEXT.md) | `src/` citado en las tarjetas |
| Tocando UI / estilos Door Church | [Door design system](docs/map/objects/ui/door-design-system.md) | `tailwind.config.js` y `src/index.css` |
| Tocando eventos, calendario o Admin | [Calendar event](docs/map/objects/domain/calendar-event.md) y [Admin auth](docs/map/objects/infra/admin-auth.md) | Supabase RLS + `src/pages/admin/` |
| Preparando un release / PR | [Release gate](docs/release/CONTEXT.md) | Todos los checks en verde |

## Rules

- Consultar el mapa (`docs/map/effects/CONTEXT.md` → 1–3 tarjetas) antes de editar código no trivial; contrastar siempre contra `src/` y `git diff`.
- Actualizar las tarjetas del mapa solo cuando cambie un contrato, tabla o flujo, y regenerar índices con `python -I docs/map/_tools/index.py`.
- Verificar enlaces internos con `python -I docs/map/_tools/links.py`.
- Nunca ejecutar `git push` a `Main` ni mergear sin aprobación explícita del usuario.
