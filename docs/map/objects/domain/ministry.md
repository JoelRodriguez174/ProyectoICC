---
type: object
cluster: domain
universe: live
status: verified
entity: supabase:public.ministries
verified_at: 2026-12-17
---

# Ministry

Ministerio de la iglesia (`public.ministries`) y su galería de videos (`public.ministry_gallery_videos`), accesibles en `/ministerios` y `/ministerios/:slug`.

## Why this shape

Separa los metadatos del ministerio de su lista de videos embebidos para renderizar un reproductor principal con selector lateral en `MinistryDetail`.

## Shape

- `ministries`: `id`, `slug`, `title`, `description`, `image`, `featured_video`
- `ministry_gallery_videos`: `id`, `ministry_id`, `title`, `video_url`, `duration`, `thumbnail`
- Mapeo camelCase en `useStore.fetchMinistries`

Citations: `src/store/useStore.js:30-75`, `src/pages/Ministerios.jsx:18-83`, `src/pages/MinistryDetail.jsx:6-204`

## Connected to

- **owns:** `ministry_gallery_videos`
- **owned-by:** Supabase `public` schema
- **joins:** `src/components/sections/home/CommunityGroups.jsx` (enlaces por slug)
- **looks-like-but-is-not:** [Calendar Event](calendar-event.md)

## If you change this

- **Hits:** `src/store/useStore.js`, `src/pages/Ministerios.jsx`, `src/pages/MinistryDetail.jsx`, `src/components/molecules/MinistryCard.jsx`
- **Does not hit:** [Calendar Event](calendar-event.md), [Church](church.md)

## Surfaces

| Surface | Role |
|---|---|
| Visitante público | reads |
| Panel Admin (`/admin`) | reads / writes |

## See

- Source: `src/pages/Ministerios.jsx`
- Source: `src/pages/MinistryDetail.jsx`
