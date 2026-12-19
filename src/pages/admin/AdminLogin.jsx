import { useEffect, useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { Lock, Loader2, AlertCircle, ArrowLeft } from 'lucide-react'
import useAuthStore from '../../store/useAuthStore'
import usePageMeta from '../../hooks/usePageMeta'
import Logo from '../../components/atoms/Logo'

const AdminLogin = () => {
  usePageMeta('Acceso Administrativo', 'Panel de administración de Iglesia Casa del Alfarero.')

  const navigate = useNavigate()
  const location = useLocation()
  const { isAdmin, initialize, signIn } = useAuthStore()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    initialize()
  }, [initialize])

  useEffect(() => {
    if (isAdmin) {
      const target = location.state?.from && location.state.from.startsWith('/admin')
        ? location.state.from
        : '/admin'
      navigate(target, { replace: true })
    }
  }, [isAdmin, navigate, location.state])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    setIsSubmitting(true)

    try {
      await signIn(email, password)
      navigate('/admin', { replace: true })
    } catch (err) {
      setError(err.message || 'No se pudo iniciar sesión.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-zinc-950 border-2 border-white/20 p-8 md:p-10 shadow-2xl">
        <div className="flex flex-col items-center text-center mb-8">
          <Logo className="w-14 h-14 mb-4" />
          <span className="text-[10px] font-black uppercase tracking-[0.4em] text-red-500 mb-2">
            Panel de Gestión
          </span>
          <h1 className="text-3xl font-black uppercase tracking-tighter">Acceso Admin</h1>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-6 p-3.5 bg-red-950/60 border border-red-500 text-red-200 text-xs font-bold flex items-center gap-2.5"
          >
            <AlertCircle size={18} className="flex-shrink-0 text-red-400" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="admin-email" className="block text-[11px] font-black uppercase tracking-widest mb-2">
              Correo Electrónico
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@iglesia.com"
              className="w-full bg-zinc-900 border border-white/20 px-4 py-3 text-sm text-white placeholder:text-white/30 focus:border-white"
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="block text-[11px] font-black uppercase tracking-widest mb-2">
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
              className="w-full bg-zinc-900 border border-white/20 px-4 py-3 text-sm text-white placeholder:text-white/30 focus:border-white"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-primary-door w-full justify-center py-4 disabled:opacity-50"
          >
            {isSubmitting ? (
              <>
                <Loader2 size={16} className="animate-spin" /> VERIFICANDO...
              </>
            ) : (
              <>
                <Lock size={16} /> INGRESAR AL PANEL
              </>
            )}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-white/10 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-widest text-white/60 hover:text-white transition-colors"
          >
            <ArrowLeft size={14} /> Volver al sitio público
          </Link>
        </div>
      </div>
    </div>
  )
}

export default AdminLogin
