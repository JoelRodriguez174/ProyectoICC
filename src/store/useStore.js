import { create } from 'zustand'
import { supabase, isSupabaseConfigured } from '../utils/supabase'
import { DEFAULT_REGULAR_SERVICES } from '../utils/calendarEvents'

// Promesas en vuelo para deduplicar fetches concurrentes (Header + Home + Calendar)
const inflight = {
  ministries: null,
  events: null,
  churches: null,
  regularServices: null,
}

const useStore = create((set, get) => ({
  // Menu Hamburguesa para móviles
  isMenuOpen: false,
  toggleMenu: () => set((state) => ({ isMenuOpen: !state.isMenuOpen })),
  closeMenu: () => set({ isMenuOpen: false }),

  // Scroll State
  isScrolled: false,
  setIsScrolled: (val) => set({ isScrolled: val }),

  // Ministries State
  ministries: [],
  hasFetchedMinistries: false,
  isLoadingMinistries: false,
  ministriesError: null,

  // Events State
  events: [],
  hasFetchedEvents: false,
  isLoadingEvents: false,
  eventsError: null,

  // Regular Services State
  regularServices: DEFAULT_REGULAR_SERVICES,
  hasFetchedRegularServices: false,
  isLoadingRegularServices: false,
  regularServicesError: null,

  // Churches / Locations State (Página Sobre Nosotros)
  churches: [],
  hasFetchedChurches: false,
  isLoadingChurches: false,
  churchesError: null,

  // Fetcheo de los ministerios desde Supabase (deduplicado)
  fetchMinistries: async ({ force = false } = {}) => {
    if (!isSupabaseConfigured) {
      set({ ministries: [], hasFetchedMinistries: true })
      return
    }
    if (!force && get().hasFetchedMinistries) return
    if (inflight.ministries) return inflight.ministries

    set({ isLoadingMinistries: true, ministriesError: null })
    inflight.ministries = (async () => {
      try {
        const { data, error } = await supabase
          .from('ministries')
          .select(`
            *,
            galleryVideos:ministry_gallery_videos(*)
          `)
          .order('id', { ascending: true })

        if (error) throw error

        const mappedMinistries = (data || []).map((m) => ({
          id: m.id,
          slug: m.slug,
          title: m.title,
          description: m.description,
          image: m.image,
          featuredVideo: m.featured_video,
          galleryVideos: (m.galleryVideos || []).map((v) => ({
            id: v.id,
            ministryId: v.ministry_id,
            title: v.title,
            videoUrl: v.video_url,
            duration: v.duration,
            thumbnail: v.thumbnail,
          })),
        }))

        set({ ministries: mappedMinistries, hasFetchedMinistries: true })
      } catch (err) {
        console.error('Error fetching ministries from Supabase:', err)
        set({ ministriesError: err.message, ministries: [], hasFetchedMinistries: true })
      } finally {
        set({ isLoadingMinistries: false })
        inflight.ministries = null
      }
    })()

    return inflight.ministries
  },

  // Fetcheo de los eventos del calendario desde Supabase (deduplicado)
  fetchEvents: async ({ force = false } = {}) => {
    if (!isSupabaseConfigured) {
      set({ events: [], hasFetchedEvents: true })
      return
    }
    if (!force && get().hasFetchedEvents) return
    if (inflight.events) return inflight.events

    set({ isLoadingEvents: true, eventsError: null })
    inflight.events = (async () => {
      try {
        const { data, error } = await supabase
          .from('calendar_events')
          .select('*')
          .order('start_date', { ascending: true })

        if (error) throw error

        set({ events: data || [], hasFetchedEvents: true })
      } catch (err) {
        console.error('Error fetching calendar events from Supabase:', err)
        set({ eventsError: err.message, events: [], hasFetchedEvents: true })
      } finally {
        set({ isLoadingEvents: false })
        inflight.events = null
      }
    })()

    return inflight.events
  },

  // Fetcheo de los horarios regulares desde Supabase (con fallback a DEFAULT_REGULAR_SERVICES)
  fetchRegularServices: async ({ force = false } = {}) => {
    if (!isSupabaseConfigured) {
      set({ regularServices: DEFAULT_REGULAR_SERVICES, hasFetchedRegularServices: true })
      return
    }
    if (!force && get().hasFetchedRegularServices) return
    if (inflight.regularServices) return inflight.regularServices

    set({ isLoadingRegularServices: true, regularServicesError: null })
    inflight.regularServices = (async () => {
      try {
        const { data, error } = await supabase
          .from('regular_services')
          .select('*')
          .order('sort_order', { ascending: true })

        if (error) throw error

        set({
          regularServices: data && data.length > 0 ? data : DEFAULT_REGULAR_SERVICES,
          hasFetchedRegularServices: true,
        })
      } catch (err) {
        console.error('Error fetching regular services from Supabase:', err)
        set({
          regularServicesError: err.message,
          regularServices: DEFAULT_REGULAR_SERVICES,
          hasFetchedRegularServices: true,
        })
      } finally {
        set({ isLoadingRegularServices: false })
        inflight.regularServices = null
      }
    })()

    return inflight.regularServices
  },

  // Fetcheo de las iglesias / sedes desde Supabase
  fetchChurches: async ({ force = false } = {}) => {
    if (!isSupabaseConfigured) {
      set({ churches: [], hasFetchedChurches: true })
      return
    }
    if (!force && get().hasFetchedChurches) return
    if (inflight.churches) return inflight.churches

    set({ isLoadingChurches: true, churchesError: null })
    inflight.churches = (async () => {
      try {
        const { data, error } = await supabase
          .from('church_locations')
          .select('*')
          .order('id', { ascending: true })

        if (error) throw error

        set({ churches: data || [], hasFetchedChurches: true })
      } catch (err) {
        console.error('Error fetching churches from Supabase:', err)
        set({ churchesError: err.message, churches: [], hasFetchedChurches: true })
      } finally {
        set({ isLoadingChurches: false })
        inflight.churches = null
      }
    })()

    return inflight.churches
  },
}))

export default useStore
