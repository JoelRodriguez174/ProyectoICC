import { create } from 'zustand'
import { supabase, isSupabaseConfigured } from '../utils/supabase'

let authSubscription = null

export const ADMIN_IDLE_TIMEOUT_MS = 30 * 60 * 1000 // 30 minutos sin actividad
export const ADMIN_LAST_ACTIVITY_KEY = 'iccvm_admin_last_activity'

export const recordAdminActivity = (now = Date.now()) => {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(ADMIN_LAST_ACTIVITY_KEY, String(now))
    }
  } catch {
    // Storage no disponible
  }
}

export const clearAdminActivity = () => {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(ADMIN_LAST_ACTIVITY_KEY)
    }
  } catch {
    // Storage no disponible
  }
}

export const getLastAdminActivity = () => {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null
    const raw = window.localStorage.getItem(ADMIN_LAST_ACTIVITY_KEY)
    if (!raw) return null
    const parsed = Number(raw)
    return Number.isFinite(parsed) ? parsed : null
  } catch {
    return null
  }
}

export const isIdleSessionExpired = (lastActivityMs, now = Date.now(), timeoutMs = ADMIN_IDLE_TIMEOUT_MS) => {
  if (!Number.isFinite(lastActivityMs)) return false
  return now - lastActivityMs >= timeoutMs
}

const checkIsAdminUser = async (userId) => {
  if (!userId) return false
  const { data, error } = await supabase
    .from('admin_users')
    .select('user_id')
    .eq('user_id', userId)
    .maybeSingle()

  if (error) {
    console.error('Error verificando permisos de administrador:', error)
    return false
  }
  return Boolean(data?.user_id)
}

const useAuthStore = create((set, get) => ({
  user: null,
  session: null,
  isAdmin: false,
  isCheckingAuth: true,
  hasInitialized: false,
  authError: null,
  sessionExpiredReason: null,

  clearSessionExpiredReason: () => set({ sessionExpiredReason: null }),

  initialize: async () => {
    if (get().hasInitialized) return
    if (!isSupabaseConfigured) {
      set({
        user: null,
        session: null,
        isAdmin: false,
        isCheckingAuth: false,
        hasInitialized: true,
      })
      return
    }

    set({ isCheckingAuth: true, authError: null })

    try {
      const {
        data: { session },
        error,
      } = await supabase.auth.getSession()

      if (error) throw error

      if (session?.user) {
        const lastActivity = getLastAdminActivity()
        if (lastActivity && isIdleSessionExpired(lastActivity)) {
          await supabase.auth.signOut()
          clearAdminActivity()
          set({
            session: null,
            user: null,
            isAdmin: false,
            isCheckingAuth: false,
            hasInitialized: true,
            sessionExpiredReason:
              'Tu sesión expiró por inactividad (30 minutos). Volvé a iniciar sesión.',
          })
          return
        }

        const isAdmin = await checkIsAdminUser(session.user.id)
        if (isAdmin) {
          recordAdminActivity()
        }
        set({
          session: isAdmin ? session : null,
          user: isAdmin ? session.user : null,
          isAdmin,
          isCheckingAuth: false,
          hasInitialized: true,
        })
      } else {
        clearAdminActivity()
        set({
          session: null,
          user: null,
          isAdmin: false,
          isCheckingAuth: false,
          hasInitialized: true,
        })
      }
    } catch (err) {
      console.error('Error inicializando sesión admin:', err)
      set({
        session: null,
        user: null,
        isAdmin: false,
        isCheckingAuth: false,
        hasInitialized: true,
        authError: err.message,
      })
    }

    if (!authSubscription) {
      const { data } = supabase.auth.onAuthStateChange(async (_event, nextSession) => {
        if (!nextSession?.user) {
          clearAdminActivity()
          set({ session: null, user: null, isAdmin: false, isCheckingAuth: false })
          return
        }
        const isAdmin = await checkIsAdminUser(nextSession.user.id)
        if (isAdmin && !getLastAdminActivity()) {
          recordAdminActivity()
        }
        set({
          session: isAdmin ? nextSession : null,
          user: isAdmin ? nextSession.user : null,
          isAdmin,
          isCheckingAuth: false,
        })
      })
      authSubscription = data?.subscription || null
    }
  },

  signIn: async (email, password) => {
    if (!isSupabaseConfigured) {
      const msg = 'Supabase no está configurado en este entorno.'
      set({ authError: msg })
      throw new Error(msg)
    }

    set({ authError: null, sessionExpiredReason: null })

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    })

    if (error) {
      const msg = 'Credenciales inválidas. Verificá tu correo y contraseña.'
      set({ authError: msg })
      throw new Error(msg)
    }

    const user = data?.user
    const isAdmin = await checkIsAdminUser(user?.id)

    if (!isAdmin) {
      await supabase.auth.signOut()
      clearAdminActivity()
      const msg = 'Tu cuenta no tiene permisos de administrador.'
      set({ session: null, user: null, isAdmin: false, authError: msg })
      throw new Error(msg)
    }

    recordAdminActivity()
    set({
      session: data.session,
      user,
      isAdmin: true,
      isCheckingAuth: false,
      authError: null,
      sessionExpiredReason: null,
    })

    return user
  },

  signOut: async ({ reason = null } = {}) => {
    clearAdminActivity()
    if (isSupabaseConfigured) {
      await supabase.auth.signOut()
    }
    set({
      session: null,
      user: null,
      isAdmin: false,
      authError: null,
      sessionExpiredReason:
        reason === 'inactivity'
          ? 'Tu sesión expiró por inactividad (30 minutos). Volvé a iniciar sesión.'
          : null,
    })
  },
}))

export default useAuthStore
