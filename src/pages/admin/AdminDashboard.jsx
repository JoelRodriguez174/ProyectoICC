import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Calendar,
  Clock,
  Layers,
  MapPin,
  LogOut,
  ExternalLink,
  SlidersHorizontal,
  Sun,
  Moon,
} from 'lucide-react'
import useAuthStore from '../../store/useAuthStore'
import useStore from '../../store/useStore'
import usePageMeta from '../../hooks/usePageMeta'
import Logo from '../../components/atoms/Logo'
import EventsManager from '../../components/admin/EventsManager'
import ServicesManager from '../../components/admin/ServicesManager'
import MinistriesManager from '../../components/admin/MinistriesManager'
import ChurchesManager from '../../components/admin/ChurchesManager'
import CalendarSettingsManager from '../../components/admin/CalendarSettingsManager'

const TABS = [
  { id: 'events', label: 'Eventos y Calendario', icon: Calendar },
  { id: 'services', label: 'Horarios Regulares', icon: Clock },
  { id: 'calendar-settings', label: 'Config. Calendario', icon: SlidersHorizontal },
  { id: 'ministries', label: 'Ministerios y Videos', icon: Layers },
  { id: 'churches', label: 'Iglesias / Sedes', icon: MapPin },
]

const AdminDashboard = () => {
  usePageMeta('Panel Admin', 'Gestión de calendario, horarios, ministerios y sedes de Iglesia Casa del Alfarero.')

  const [activeTab, setActiveTab] = useState('events')
  const { user, signOut } = useAuthStore()
  const { theme, toggleTheme } = useStore()
  const navigate = useNavigate()

  const handleSignOut = async () => {
    await signOut()
    navigate('/admin/login', { replace: true })
  }

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col">
      {/* Barra superior editorial */}
      <header className="sticky top-0 z-40 bg-surface/95 backdrop-blur-md border-b border-ink/10 shadow-[0_1px_12px_rgba(17,19,21,0.04)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 md:h-[72px] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Logo className="w-10 h-10 flex-shrink-0" />
            <div className="min-w-0">
              <span className="block text-[11px] font-semibold text-accent leading-tight">
                Panel Administrativo
              </span>
              <h1 className="text-base sm:text-lg font-bold tracking-tight text-ink leading-tight truncate">
                Casa del Alfarero
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {user?.email && (
              <span className="hidden md:inline text-xs font-medium text-ink-muted bg-surface-muted px-3 py-1.5 rounded-full">
                {user.email}
              </span>
            )}

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
              aria-pressed={theme === 'dark'}
              title={theme === 'dark' ? 'Modo claro' : 'Modo oscuro'}
              className="p-2 min-h-10 min-w-10 rounded-full border border-ink/15 text-ink hover:bg-surface-muted transition-colors flex items-center justify-center"
            >
              {theme === 'dark' ? (
                <Sun size={17} strokeWidth={1.75} />
              ) : (
                <Moon size={17} strokeWidth={1.75} />
              )}
            </button>

            <Link
              to="/"
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-2 rounded-full border border-ink/15 text-ink hover:bg-ink hover:text-surface text-xs font-semibold transition-colors inline-flex items-center gap-1.5"
            >
              <span className="hidden sm:inline">Ver sitio</span>
              <ExternalLink size={13} strokeWidth={1.75} />
            </Link>

            <button
              type="button"
              onClick={handleSignOut}
              className="px-3.5 py-2 rounded-full bg-accent-soft text-accent hover:bg-accent hover:text-white text-xs font-semibold transition-colors inline-flex items-center gap-1.5"
            >
              <LogOut size={13} strokeWidth={1.75} />
              <span className="hidden sm:inline">Salir</span>
            </button>
          </div>
        </div>
      </header>

      {/* Contenido principal */}
      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Navegación por pestañas */}
        <nav
          aria-label="Secciones de administración"
          className="flex flex-wrap gap-2 pb-2"
        >
          {TABS.map(({ id, label, icon: Icon }) => {
            const isActive = activeTab === id
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(id)}
                className={`px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-all inline-flex items-center gap-2 border ${
                  isActive
                    ? 'bg-ink text-surface border-ink shadow-sm'
                    : 'bg-surface text-ink-muted border-ink/10 hover:border-ink/35 hover:text-ink'
                }`}
              >
                <Icon size={15} strokeWidth={1.75} /> {label}
              </button>
            )
          })}
        </nav>

        {/* Pantalla activa */}
        <section>
          {activeTab === 'events' && <EventsManager />}
          {activeTab === 'services' && <ServicesManager />}
          {activeTab === 'calendar-settings' && <CalendarSettingsManager />}
          {activeTab === 'ministries' && <MinistriesManager />}
          {activeTab === 'churches' && <ChurchesManager />}
        </section>
      </div>
    </div>
  )
}

export default AdminDashboard
