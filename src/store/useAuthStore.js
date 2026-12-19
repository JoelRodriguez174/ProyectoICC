import { create } from 'zustand'
import { supabase, isSupabaseConfigured } from '../utils/supabase'

let authSubscription = null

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
        const isAdmin = await checkIsAdminUser(session.user.id)
        set({
          session: isAdmin ? session : null,
          user: isAdmin ? session.user : null,
          isAdmin,
          isCheckingAuth: false,
          hasInitialized: true,
        })
      } else {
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
          set({ session: null, user: null, isAdmin: false, isCheckingAuth: false })
          return
        }
        const isAdmin = await checkIsAdminUser(nextSession.user.id)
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

    set({ authError: null })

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
      const msg = 'Tu cuenta no tiene permisos de administrador.'
      set({ session: null, user: null, isAdmin: false, authError: msg })
      throw new Error(msg)
    }

    set({
      session: data.session,
      user,
      isAdmin: true,
      isCheckingAuth: false,
      authError: null,
    })

    return user
  },

  signOut: async () => {
    if (isSupabaseConfigured) {
      await supabase.auth.signOut()
    }
    set({ session: null, user: null, isAdmin: false, authError: null })
  },
}))

export default useAuthStore
