import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import { publicNavRoutes } from '../../routes'
import Logo from '../atoms/Logo'
import useStore from '../../store/useStore'
import { getActiveAnnouncement } from '../../utils/headerHelpers'

const Header = () => {
  const { isMenuOpen, toggleMenu, closeMenu, isScrolled, setIsScrolled, events, fetchEvents } = useStore()
  const location = useLocation()

  useEffect(() => {
    fetchEvents()
  }, [fetchEvents])

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50)
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [setIsScrolled])

  // Cerrar menú cuando cambia la ruta
  useEffect(() => {
    closeMenu()
  }, [location.pathname, closeMenu])

  // Cerrar menú con tecla Escape
  useEffect(() => {
    if (!isMenuOpen) return undefined
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') closeMenu()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isMenuOpen, closeMenu])

  const announcement = getActiveAnnouncement(events)

  return (
    <>
      <header
        className={`fixed top-0 z-50 w-full flex flex-col transition-all duration-500 ${
          isScrolled ? 'bg-white/95 backdrop-blur-md shadow-md border-b border-gray-100' : 'bg-transparent'
        }`}
      >
        {/* Banner de Anuncios Especiales */}
        {announcement && (
          <div
            role="region"
            aria-label="Anuncio de próximo evento"
            className="w-full bg-black text-white text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em] py-2 px-4 flex items-center justify-center gap-2 border-b border-white/10 transition-all duration-300"
          >
            <span
              aria-hidden="true"
              className={`w-1.5 h-1.5 rounded-full ${
                announcement.type === 'today' ? 'bg-red-500 animate-ping' : 'bg-white/50'
              }`}
            />
            <span className="truncate">{announcement.text}</span>
            <Link
              to="/calendario"
              className="underline hover:text-white/80 transition-colors ml-2 flex-shrink-0 text-[9px] font-bold tracking-widest"
            >
              Ver Detalles
            </Link>
          </div>
        )}

        <div className="w-full h-16 md:h-20 flex items-center justify-between px-4 md:px-8">
          <Link
            to="/"
            className="flex items-center gap-3 group"
            onClick={() => {
              window.scrollTo(0, 0)
              closeMenu()
            }}
          >
            <Logo className="w-11 h-11 md:w-12 md:h-12" />
            <div className="flex flex-col leading-none">
              <span
                className={`text-xl md:text-2xl font-black uppercase tracking-tighter transition-colors duration-500 ${
                  isScrolled ? 'text-black' : 'text-white'
                }`}
              >
                Iglesia
              </span>
              <span
                className={`text-[10px] md:text-[11px] font-bold uppercase tracking-[0.3em] transition-colors duration-500 ${
                  isScrolled ? 'text-gray-600' : 'text-gray-300'
                }`}
              >
                Casa del Alfarero
              </span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav aria-label="Navegación principal" className="hidden lg:flex items-center gap-10">
            {publicNavRoutes.map((route) => {
              const isActive = location.pathname === route.path
              return (
                <Link
                  key={route.path}
                  to={route.path}
                  aria-current={isActive ? 'page' : undefined}
                  className={`nav-link text-[13px] ${
                    isScrolled
                      ? isActive
                        ? 'text-red-600'
                        : 'text-black hover:text-gray-500'
                      : isActive
                        ? 'text-red-400'
                        : 'text-white hover:text-white/70'
                  }`}
                >
                  {route.label}
                </Link>
              )
            })}
          </nav>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            className={`lg:hidden p-2 min-h-11 min-w-11 flex items-center justify-center transition-colors duration-500 ${
              isScrolled ? 'text-black' : 'text-white'
            }`}
            onClick={toggleMenu}
            aria-label={isMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-nav-drawer"
          >
            {isMenuOpen ? <X size={28} /> : <Menu size={28} />}
          </button>
        </div>
      </header>

      {/* Mobile Sidebar Backdrop */}
      <div
        aria-hidden="true"
        className={`fixed inset-0 z-40 lg:hidden transition-opacity duration-300 ${
          isMenuOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={closeMenu}
      >
        <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
      </div>

      {/* Mobile Sidebar Drawer */}
      <aside
        id="mobile-nav-drawer"
        aria-label="Menú móvil"
        aria-hidden={!isMenuOpen}
        className={`fixed top-0 right-0 z-50 h-full w-3/4 sm:w-80 max-w-xs bg-black/95 backdrop-blur-xl shadow-2xl transform transition-transform duration-500 ease-in-out lg:hidden flex flex-col border-l border-white/10 ${
          isMenuOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex flex-col h-full pt-24 px-8">
          <nav className="flex flex-col gap-2">
            {publicNavRoutes.map((route) => {
              const isActive = location.pathname === route.path
              return (
                <Link
                  key={route.path}
                  to={route.path}
                  tabIndex={isMenuOpen ? 0 : -1}
                  aria-current={isActive ? 'page' : undefined}
                  className={`text-sm font-black uppercase tracking-widest transition-all duration-300 p-3 border-b border-white/10 flex items-center justify-between ${
                    isActive ? 'text-red-400' : 'text-white hover:text-white/70'
                  }`}
                  onClick={closeMenu}
                >
                  {route.label}
                </Link>
              )
            })}
          </nav>

          <div className="mt-auto mb-8 flex flex-col items-center text-center">
            <Logo className="w-10 h-10 opacity-80 mb-2" />
            <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-gray-400">
              Iglesia Casa del Alfarero
            </span>
          </div>
        </div>
      </aside>
    </>
  )
}

export default Header
