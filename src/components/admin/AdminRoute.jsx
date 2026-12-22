import { useEffect } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import useAuthStore, {
  ADMIN_IDLE_TIMEOUT_MS,
  getLastAdminActivity,
  isIdleSessionExpired,
  recordAdminActivity,
} from '../../store/useAuthStore'

const ACTIVITY_EVENTS = ['pointerdown', 'keydown', 'scroll', 'touchstart', 'mousemove']
const ACTIVITY_THROTTLE_MS = 15_000
const CHECK_INTERVAL_MS = 30_000

const AdminRoute = () => {
  const { isAdmin, isCheckingAuth, initialize, signOut } = useAuthStore()
  const location = useLocation()

  useEffect(() => {
    initialize()
  }, [initialize])

  // Cierra la sesión automáticamente tras 30 min sin actividad del administrador
  useEffect(() => {
    if (!isAdmin) return undefined

    let lastRecorded = getLastAdminActivity() || Date.now()
    recordAdminActivity(lastRecorded)

    const checkExpiration = () => {
      const last = getLastAdminActivity() ?? lastRecorded
      if (isIdleSessionExpired(last, Date.now(), ADMIN_IDLE_TIMEOUT_MS)) {
        signOut({ reason: 'inactivity' })
      }
    }

    const handleActivity = () => {
      const now = Date.now()
      if (now - lastRecorded >= ACTIVITY_THROTTLE_MS) {
        lastRecorded = now
        recordAdminActivity(now)
      }
    }

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        checkExpiration()
      }
    }

    ACTIVITY_EVENTS.forEach((evt) =>
      window.addEventListener(evt, handleActivity, { passive: true })
    )
    document.addEventListener('visibilitychange', handleVisibility)
    const intervalId = window.setInterval(checkExpiration, CHECK_INTERVAL_MS)

    return () => {
      ACTIVITY_EVENTS.forEach((evt) => window.removeEventListener(evt, handleActivity))
      document.removeEventListener('visibilitychange', handleVisibility)
      window.clearInterval(intervalId)
    }
  }, [isAdmin, signOut])

  if (isCheckingAuth) {
    return (
      <div className="min-h-screen bg-canvas text-ink flex items-center justify-center">
        <span className="text-sm font-semibold text-ink-muted animate-pulse">
          Verificando acceso administrativo...
        </span>
      </div>
    )
  }

  if (!isAdmin) {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />
  }

  return <Outlet />
}

export default AdminRoute
