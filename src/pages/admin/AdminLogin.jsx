import { useEffect, useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { Lock, Loader2, AlertCircle, ArrowLeft, Sun, Moon } from 'lucide-react'
import useAuthStore from '../../store/useAuthStore'
import useStore from '../../store/useStore'
import usePageMeta from '../../hooks/usePageMeta'
import Logo from '../../components/atoms/Logo'

const AdminLogin = () => {
  usePageMeta('Acceso Administrativo', 'Panel de administración de Iglesia Casa del Alfarero.')

  const navigate = useNavigate()
  const location = useLocation()
  const { isAdmin, initialize, signIn, sessionExpiredReason, clearSessionExpiredReason } =
    useAuthStore()
  const { theme, toggleTheme } = useStore()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [failedAttempts, setFailedAttempts] = useState(0)
  const [lockUntil, setLockUntil] = useState(0)

  const isLocked = lockUntil > Date.now()

  useEffect(() => {
    if (!lockUntil) return undefined
    const remaining = lockUntil - Date.now()
    if (remaining <= 0) {
      setLockUntil(0)
      return undefined
    }
    const timer = setTimeout(() => {
      setLockUntil(0)
      setFailedAttempts(0)
    }, remaining)
    return () => clearTimeout(timer)
  }, [lockUntil])

  useEffect(() => {
    initialize()
  }, [initialize])

  useEffect(() => {
    if (isAdmin) {
      const target =
        location.state?.from && location.state.from.startsWith('/admin')
          ? location.state.from
          : '/admin'
      navigate(target, { replace: true })
    }
  }, [isAdmin, navigate, location.state])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (lockUntil > Date.now()) {
      setError('Demasiados intentos fallidos. Esperá unos segundos antes de volver a intentar.')
      return
    }
    setError(null)
    setIsSubmitting(true)

    try {
      await signIn(email, password)
      setFailedAttempts(0)
      navigate('/admin', { replace: true })
    } catch (err) {
      const nextFails = failedAttempts + 1
      setFailedAttempts(nextFails)
      if (nextFails >= 5) {
        setLockUntil(Date.now() + 30_000)
        setError('Demasiados intentos fallidos. Bloqueado temporalmente por 30 segundos.')
      } else {
        setError(err.message || 'No se pudo iniciar sesión.')
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col items-center justify-center px-4 py-12 relative">
      {/* Toggle tema arriba a la derecha */}
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
        aria-pressed={theme === 'dark'}
        className="absolute top-6 right-6 p-2.5 min-h-11 min-w-11 rounded-full bg-surface border border-ink/15 text-ink hover:bg-surface-muted transition-colors flex items-center justify-center shadow-sm"
      >
        {theme === 'dark' ? <Sun size={18} strokeWidth={1.75} /> : <Moon size={18} strokeWidth={1.75} />}
      </button>

      <div className="w-full max-w-md bg-surface rounded-2xl border border-ink/10 p-8 sm:p-10 shadow-sm">
        <div className="flex flex-col items-center text-center mb-8">
          <Logo className="w-14 h-14 mb-4" />
          <p className="text-xs font-semibold text-accent mb-1">Panel de gestión</p>
          <h1 className="text-3xl font-bold tracking-tight text-ink">Acceso Admin</h1>
          <p className="text-sm text-ink-muted mt-1.5">
            Ingresá con tu cuenta autorizada de Iglesia Casa del Alfarero.
          </p>
        </div>

        {sessionExpiredReason && !error && (
          <div
            role="status"
            className="mb-6 p-3.5 rounded-xl bg-surface-muted border border-ink/15 text-ink text-xs font-semibold flex items-center gap-2.5"
          >
            <AlertCircle size={18} strokeWidth={1.75} className="flex-shrink-0 text-accent" />
            <span>{sessionExpiredReason}</span>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mb-6 p-3.5 rounded-xl bg-accent-soft border border-accent/30 text-accent text-xs font-semibold flex items-center gap-2.5"
          >
            <AlertCircle size={18} strokeWidth={1.75} className="flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-1.5">
            <label htmlFor="admin-email" className="block text-sm font-semibold text-ink">
              Correo Electrónico
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                if (sessionExpiredReason) clearSessionExpiredReason()
              }}
              placeholder="admin@iglesia.com"
              className="w-full rounded-xl bg-canvas border border-ink/15 px-4 py-3 text-sm text-ink placeholder:text-ink-muted/60 focus:border-ink"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="admin-password" className="block text-sm font-semibold text-ink">
              Contraseña
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl bg-canvas border border-ink/15 px-4 py-3 text-sm text-ink placeholder:text-ink-muted/60 focus:border-ink"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting || isLocked}
            className="btn-primary w-full py-3.5 disabled:opacity-50"
          >
            {isSubmitting ? (
              <>
                <Loader2 size={16} className="animate-spin" /> Verificando...
              </>
            ) : (
              <>
                <Lock size={15} strokeWidth={1.75} /> INGRESAR AL PANEL
              </>
            )}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-ink/10 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-ink-muted hover:text-ink transition-colors"
          >
            <ArrowLeft size={14} strokeWidth={1.75} /> Volver al sitio público
          </Link>
        </div>
      </div>
    </div>
  )
}

export default AdminLogin
