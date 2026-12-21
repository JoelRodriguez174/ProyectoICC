import { create } from 'zustand'
import { supabase, isSupabaseConfigured } from '../utils/supabase'
import { DEFAULT_REGULAR_SERVICES } from '../utils/calendarEvents'
import { getInitialTheme, applyThemeToDom } from '../utils/theme'
import { CACHE_TTL, readCache, writeCache, clearCache } from '../utils/clientCache'

export const DEFAULT_CALENDAR_SETTINGS = {
  id: 1,
  default_view: 'grid',
  highlight_window_days: 30,
  show_regular_services: true,
  hero_title: 'Calendario',
  hero_subtitle: 'Reuniones semanales, campañas y actividades especiales de nuestra comunidad.',
}

const inflight = {
  ministries: null,
  events: null,
  churches: null,
  regularServices: null,
  calendarSettings: null,
}

const useStore = create((set, get) => ({
  // Menu Hamburguesa para móviles
  isMenuOpen: false,
  toggleMenu: () => set((state) => ({ isMenuOpen: !state.isMenuOpen })),
  closeMenu: () => set({ isMenuOpen: false }),

  // Scroll State (gestionado vía IntersectionObserver en Header)
  isScrolled: false,
  setIsScrolled: (val) => set({ isScrolled: val }),

  // Tema visual (claro / oscuro con paleta original Door Church)
  theme: getInitialTheme(),
  setTheme: (nextTheme) => {
    const valid = nextTheme === 'dark' ? 'dark' : 'light'
    applyThemeToDom(valid, { animate: true })
    set({ theme: valid })
  },
  toggleTheme: () => {
    const next = get().theme === 'dark' ? 'light' : 'dark'
    applyThemeToDom(next, { animate: true })
    set({ theme: next })
  },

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

  // Calendar Settings State (configurable desde /admin)
  calendarSettings: DEFAULT_CALENDAR_SETTINGS,
  hasFetchedCalendarSettings: false,
  isLoadingCalendarSettings: false,

  // Churches / Locations State
  churches: [],
  hasFetchedChurches: false,
  isLoadingChurches: false,
  churchesError: null,

  fetchMinistries: async ({ force = false } = {}) => {
    if (!isSupabaseConfigured) {
      set({ ministries: [], hasFetchedMinistries: true })
      return
    }
    if (!force && get().hasFetchedMinistries) return
    if (inflight.ministries) return inflight.ministries

    if (force) {
      clearCache('ministries')
    } else {
      const cached = readCache('ministries', CACHE_TTL.ministries)
      if (cached) {
        set({ ministries: cached.data, hasFetchedMinistries: true })
        if (cached.isFresh) return
      }
    }

    const showLoading = force || !get().hasFetchedMinistries
    set({ isLoadingMinistries: showLoading, ministriesError: null })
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

        writeCache('ministries', mappedMinistries)
        set({ ministries: mappedMinistries, hasFetchedMinistries: true })
      } catch (err) {
        console.error('Error fetching ministries from Supabase:', err)
        set({ ministriesError: err.message, hasFetchedMinistries: true })
      } finally {
        set({ isLoadingMinistries: false })
        inflight.ministries = null
      }
    })()

    return inflight.ministries
  },

  fetchEvents: async ({ force = false } = {}) => {
    if (!isSupabaseConfigured) {
      set({ events: [], hasFetchedEvents: true })
      return
    }
    if (!force && get().hasFetchedEvents) return
    if (inflight.events) return inflight.events

    if (force) {
      clearCache('events')
    } else {
      const cached = readCache('events', CACHE_TTL.events)
      if (cached) {
        set({ events: cached.data, hasFetchedEvents: true })
        if (cached.isFresh) return
      }
    }

    const showLoading = force || !get().hasFetchedEvents
    set({ isLoadingEvents: showLoading, eventsError: null })
    inflight.events = (async () => {
      try {
        const { data, error } = await supabase
          .from('calendar_events')
          .select('*')
          .order('start_date', { ascending: true })

        if (error) throw error

        const nextEvents = data || []
        writeCache('events', nextEvents)
        set({ events: nextEvents, hasFetchedEvents: true })
      } catch (err) {
        console.error('Error fetching calendar events from Supabase:', err)
        set({ eventsError: err.message, hasFetchedEvents: true })
      } finally {
        set({ isLoadingEvents: false })
        inflight.events = null
      }
    })()

    return inflight.events
  },

  fetchRegularServices: async ({ force = false } = {}) => {
    if (!isSupabaseConfigured) {
      set({ regularServices: DEFAULT_REGULAR_SERVICES, hasFetchedRegularServices: true })
      return
    }
    if (!force && get().hasFetchedRegularServices) return
    if (inflight.regularServices) return inflight.regularServices

    if (force) {
      clearCache('regularServices')
    } else {
      const cached = readCache('regularServices', CACHE_TTL.regularServices)
      if (cached && Array.isArray(cached.data) && cached.data.length > 0) {
        set({ regularServices: cached.data, hasFetchedRegularServices: true })
        if (cached.isFresh) return
      }
    }

    const showLoading = force || !get().hasFetchedRegularServices
    set({ isLoadingRegularServices: showLoading, regularServicesError: null })
    inflight.regularServices = (async () => {
      try {
        const { data, error } = await supabase
          .from('regular_services')
          .select('*')
          .order('sort_order', { ascending: true })

        if (error) throw error

        const resolved = data && data.length > 0 ? data : DEFAULT_REGULAR_SERVICES
        writeCache('regularServices', resolved)
        set({
          regularServices: resolved,
          hasFetchedRegularServices: true,
        })
      } catch (err) {
        console.error('Error fetching regular services from Supabase:', err)
        set({
          regularServicesError: err.message,
          hasFetchedRegularServices: true,
        })
      } finally {
        set({ isLoadingRegularServices: false })
        inflight.regularServices = null
      }
    })()

    return inflight.regularServices
  },

  fetchCalendarSettings: async ({ force = false } = {}) => {
    if (!isSupabaseConfigured) {
      set({ calendarSettings: DEFAULT_CALENDAR_SETTINGS, hasFetchedCalendarSettings: true })
      return
    }
    if (!force && get().hasFetchedCalendarSettings) return
    if (inflight.calendarSettings) return inflight.calendarSettings

    if (force) {
      clearCache('calendarSettings')
    } else {
      const cached = readCache('calendarSettings', CACHE_TTL.calendarSettings)
      if (cached && cached.data) {
        set({
          calendarSettings: { ...DEFAULT_CALENDAR_SETTINGS, ...cached.data },
          hasFetchedCalendarSettings: true,
        })
        if (cached.isFresh) return
      }
    }

    const showLoading = force || !get().hasFetchedCalendarSettings
    set({ isLoadingCalendarSettings: showLoading })
    inflight.calendarSettings = (async () => {
      try {
        const { data, error } = await supabase
          .from('calendar_settings')
          .select('*')
          .eq('id', 1)
          .maybeSingle()

        if (error) throw error

        const resolved = data ? { ...DEFAULT_CALENDAR_SETTINGS, ...data } : DEFAULT_CALENDAR_SETTINGS
        writeCache('calendarSettings', resolved)
        set({
          calendarSettings: resolved,
          hasFetchedCalendarSettings: true,
        })
      } catch (err) {
        console.error('Error fetching calendar settings from Supabase:', err)
        set({
          hasFetchedCalendarSettings: true,
        })
      } finally {
        set({ isLoadingCalendarSettings: false })
        inflight.calendarSettings = null
      }
    })()

    return inflight.calendarSettings
  },

  fetchChurches: async ({ force = false } = {}) => {
    if (!isSupabaseConfigured) {
      set({ churches: [], hasFetchedChurches: true })
      return
    }
    if (!force && get().hasFetchedChurches) return
    if (inflight.churches) return inflight.churches

    if (force) {
      clearCache('churches')
    } else {
      const cached = readCache('churches', CACHE_TTL.churches)
      if (cached) {
        set({ churches: cached.data, hasFetchedChurches: true })
        if (cached.isFresh) return
      }
    }

    const showLoading = force || !get().hasFetchedChurches
    set({ isLoadingChurches: showLoading, churchesError: null })
    inflight.churches = (async () => {
      try {
        const { data, error } = await supabase
          .from('church_locations')
          .select('*')
          .order('id', { ascending: true })

        if (error) throw error

        const nextChurches = data || []
        writeCache('churches', nextChurches)
        set({ churches: nextChurches, hasFetchedChurches: true })
      } catch (err) {
        console.error('Error fetching churches from Supabase:', err)
        set({ churchesError: err.message, hasFetchedChurches: true })
      } finally {
        set({ isLoadingChurches: false })
        inflight.churches = null
      }
    })()

    return inflight.churches
  },
}))

export default useStore
