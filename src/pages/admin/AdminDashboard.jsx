import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Calendar, Clock, Layers, MapPin, LogOut, ExternalLink } from 'lucide-react'
import useAuthStore from '../../store/useAuthStore'
import usePageMeta from '../../hooks/usePageMeta'
import Logo from '../../components/atoms/Logo'
import EventsManager from '../../components/admin/EventsManager'
import ServicesManager from '../../components/admin/ServicesManager'
import MinistriesManager from '../../components/admin/MinistriesManager'
import ChurchesManager from '../../components/admin/ChurchesManager'

const TABS = [
  { id: 'events', label: 'Eventos y Calendario', icon: Calendar },
  { id: 'services', label: 'Horarios Regulares', icon: Clock },
  { id: 'ministries', label: 'Ministerios y Videos', icon: Layers },
  { id: 'churches', label: 'Iglesias / Sedes', icon: MapPin },
]

const AdminDashboard = () => {
  usePageMeta('Panel Admin', 'Gestión de calendario, horarios, ministerios y sedes de Iglesia Casa del Alfarero.')

  const [activeTab, setActiveTab] = useState('events')
  const { user, signOut } = useAuthStore()
  const navigate = useNavigate()

  const handleSignOut = async () => {
    await signOut()
    navigate('/admin/login', { replace: true })
  }

  return (
    <div className="min-h-screen bg-black text-white flex flex-col">
      {/* Admin Top Bar */}
      <header className="sticky top-0 z-40 bg-zinc-950/95 backdrop-blur-md border-b border-white/10 px-4 md:px-8 py-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Logo className="w-10 h-10" />
            <div>
              <span className="block text-[9px] font-black uppercase tracking-[0.4em] text-red-500">
                Administración
              </span>
              <h1 className="text-lg font-black uppercase tracking-tighter leading-none">
                Casa del Alfarero
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs">
            {user?.email && (
              <span className="hidden sm:inline text-white/60 font-mono text-[11px]">{user.email}</span>
            )}
            <Link
              to="/"
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-2 border border-white/20 hover:bg-white hover:text-black font-black uppercase tracking-widest text-[10px] transition-colors flex items-center gap-1.5"
            >
              Ver Sitio <ExternalLink size={12} />
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="px-3 py-2 border border-red-500/40 text-red-400 hover:bg-red-600 hover:text-white font-black uppercase tracking-widest text-[10px] transition-colors flex items-center gap-1.5"
            >
              <LogOut size={12} /> Salir
            </button>
          </div>
        </div>
      </header>

      {/* Main Layout */}
      <div className="flex-1 max-w-7xl w-full mx-auto px-4 md:px-8 py-8 space-y-8">
        {/* Tabs */}
        <nav
          aria-label="Secciones de administración"
          className="flex flex-wrap gap-2 border-b border-white/10 pb-4"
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
                className={`px-4 py-3 text-xs font-black uppercase tracking-widest transition-all flex items-center gap-2 border ${
                  isActive
                    ? 'bg-white text-black border-white'
                    : 'bg-zinc-950 text-white/70 border-white/15 hover:border-white/50 hover:text-white'
                }`}
              >
                <Icon size={15} /> {label}
              </button>
            )
          })}
        </nav>

        {/* Active Panel */}
        <section>
          {activeTab === 'events' && <EventsManager />}
          {activeTab === 'services' && <ServicesManager />}
          {activeTab === 'ministries' && <MinistriesManager />}
          {activeTab === 'churches' && <ChurchesManager />}
        </section>
      </div>
    </div>
  )
}

export default AdminDashboard
