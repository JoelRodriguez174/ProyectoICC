import { useEffect, useRef } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Menu, X, ArrowRight, Sun, Moon } from 'lucide-react'
import { publicNavRoutes } from '../../routes'
import Logo from '../atoms/Logo'
import useStore from '../../store/useStore'
import { getActiveAnnouncement } from '../../utils/headerHelpers'

const Header = () => {
  const {
    isMenuOpen,
    toggleMenu,
    closeMenu,
    isScrolled,
    setIsScrolled,
    events,
    fetchEvents,
    calendarSettings,
    fetchCalendarSettings,
    theme,
    toggleTheme,
  } = useStore()
  const location = useLocation()
  const sentinelRef = useRef(null)

  const isHeroOverlayRoute = location.pathname === '/'

  useEffect(() => {
    fetchEvents()
    fetchCalendarSettings()
  }, [fetchEvents, fetchCalendarSettings])

  // IntersectionObserver en centinela de 1px (reemplaza window scroll listener)
  useEffect(() => {
    const sentinel = sentinelRef.current
    if (!sentinel || typeof IntersectionObserver === 'undefined') return undefined

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsScrolled(!entry.isIntersecting)
      },
      { threshold: 0 }
    )

    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [setIsScrolled])

  useEffect(() => {
    closeMenu()
  }, [location.pathname, closeMenu])

  useEffect(() => {
    if (!isMenuOpen) return undefined
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') closeMenu()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isMenuOpen, closeMenu])

  const windowDays = calendarSettings?.highlight_window_days ?? 30
  const announcement = getActiveAnnouncement(events, new Date(), windowDays)
  const useLightHeader = !isHeroOverlayRoute || isScrolled

  return (
    <>
      <div
        ref={sentinelRef}
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 h-14 w-px"
      />

      <header
        className={`fixed top-0 z-50 w-full flex flex-col transition-all duration-300 ${
          useLightHeader
            ? 'bg-surface/95 backdrop-blur-md border-b border-ink/10 shadow-[0_1px_12px_rgba(17,19,21,0.05)]'
            : 'bg-gradient-to-b from-black/55 to-transparent'
        }`}
      >
        {/* Cintillo de próximo evento o evento de hoy */}
        {announcement && (
          <div
            role="region"
            aria-label="Anuncio de próximo evento"
            className="w-full bg-[#09090B] text-white text-xs font-medium py-2 px-4 flex items-center justify-center gap-2.5 border-b border-white/10"
          >
            <span
              aria-hidden="true"
              className={`w-2 h-2 rounded-full flex-shrink-0 ${
                announcement.type === 'today' ? 'bg-accent animate-pulse' : 'bg-white/60'
              }`}
            />
            <span className="truncate">{announcement.text}</span>
            <Link
              to="/calendario"
              className="inline-flex items-center gap-1 font-semibold text-white underline underline-offset-4 hover:text-accent-soft flex-shrink-0"
            >
              Ver detalles <ArrowRight size={12} strokeWidth={2} />
            </Link>
          </div>
        )}

        <div className="max-w-7xl mx-auto w-full h-16 md:h-[72px] flex items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link
            to="/"
            className="flex items-center gap-3 group"
            onClick={() => {
              window.scrollTo(0, 0)
              closeMenu()
            }}
          >
            <Logo className="w-10 h-10 md:w-11 md:h-11" />
            <div className="flex flex-col leading-tight">
              <span
                className={`font-display text-lg md:text-xl font-bold tracking-tight transition-colors ${
                  useLightHeader ? 'text-ink' : 'text-white'
                }`}
              >
                Casa del Alfarero
              </span>
              <span
                className={`text-[11px] font-medium tracking-wide transition-colors ${
                  useLightHeader ? 'text-ink-muted' : 'text-white/75'
                }`}
              >
                Villa Mercedes
              </span>
            </div>
          </Link>

          {/* Desktop Nav + Toggle de Tema */}
          <div className="hidden lg:flex items-center gap-7">
            <nav aria-label="Navegación principal" className="flex items-center gap-7">
              {publicNavRoutes.map((route) => {
                const isActive = location.pathname === route.path
                return (
                  <Link
                    key={route.path}
                    to={route.path}
                    aria-current={isActive ? 'page' : undefined}
                    className={`nav-link relative py-1 ${
                      useLightHeader
                        ? isActive
                          ? 'text-accent font-semibold'
                          : 'text-ink/80 hover:text-ink'
                        : isActive
                          ? 'text-white font-semibold'
                          : 'text-white/85 hover:text-white'
                    }`}
                  >
                    {route.label}
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className={`absolute left-0 right-0 -bottom-0.5 h-0.5 rounded-full ${
                          useLightHeader ? 'bg-accent' : 'bg-white'
                        }`}
                      />
                    )}
                  </Link>
                )
              })}
            </nav>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
              aria-pressed={theme === 'dark'}
              title={theme === 'dark' ? 'Modo claro' : 'Modo oscuro'}
              className={`p-2 min-h-10 min-w-10 rounded-full flex items-center justify-center border transition-colors ${
                useLightHeader
                  ? 'border-ink/15 text-ink hover:bg-surface-muted'
                  : 'border-white/25 text-white hover:bg-white/15'
              }`}
            >
              {theme === 'dark' ? (
                <Sun size={18} strokeWidth={1.75} />
              ) : (
                <Moon size={18} strokeWidth={1.75} />
              )}
            </button>
          </div>

          {/* Mobile Controls (Theme + Menu Toggle) */}
          <div className="lg:hidden flex items-center gap-1">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
              aria-pressed={theme === 'dark'}
              className={`p-2 min-h-11 min-w-11 rounded-full flex items-center justify-center transition-colors ${
                useLightHeader
                  ? 'text-ink hover:bg-surface-muted'
                  : 'text-white hover:bg-white/15'
              }`}
            >
              {theme === 'dark' ? (
                <Sun size={20} strokeWidth={1.75} />
              ) : (
                <Moon size={20} strokeWidth={1.75} />
              )}
            </button>

            <button
              type="button"
              className={`p-2 min-h-11 min-w-11 rounded-full flex items-center justify-center transition-colors ${
                useLightHeader
                  ? 'text-ink hover:bg-surface-muted'
                  : 'text-white hover:bg-white/15'
              }`}
              onClick={toggleMenu}
              aria-label={isMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
              aria-expanded={isMenuOpen}
              aria-controls="mobile-nav-drawer"
            >
              {isMenuOpen ? <X size={24} strokeWidth={1.75} /> : <Menu size={24} strokeWidth={1.75} />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Backdrop */}
      <div
        aria-hidden="true"
        className={`fixed inset-0 z-40 lg:hidden transition-opacity duration-300 ${
          isMenuOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={closeMenu}
      >
        <div className="absolute inset-0 bg-black/55 backdrop-blur-sm" />
      </div>

      {/* Mobile Drawer */}
      <aside
        id="mobile-nav-drawer"
        aria-label="Menú móvil"
        aria-hidden={!isMenuOpen}
        className={`fixed top-0 right-0 z-50 h-full w-4/5 sm:w-80 max-w-xs bg-surface text-ink shadow-2xl transform transition-transform duration-300 ease-out lg:hidden flex flex-col border-l border-ink/10 ${
          isMenuOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between px-6 h-16 border-b border-ink/10">
          <span className="font-display font-bold text-base">Menú</span>
          <button
            type="button"
            tabIndex={isMenuOpen ? 0 : -1}
            onClick={closeMenu}
            aria-label="Cerrar menú"
            className="p-2 min-h-11 min-w-11 flex items-center justify-center rounded-full hover:bg-surface-muted"
          >
            <X size={20} strokeWidth={1.75} />
          </button>
        </div>

        <div className="flex flex-col flex-1 px-6 py-6">
          <nav className="flex flex-col gap-1">
            {publicNavRoutes.map((route) => {
              const isActive = location.pathname === route.path
              return (
                <Link
                  key={route.path}
                  to={route.path}
                  tabIndex={isMenuOpen ? 0 : -1}
                  aria-current={isActive ? 'page' : undefined}
                  className={`text-base font-semibold rounded-xl px-4 py-3 transition-colors ${
                    isActive
                      ? 'bg-accent-soft text-accent'
                      : 'text-ink hover:bg-surface-muted'
                  }`}
                  onClick={closeMenu}
                >
                  {route.label}
                </Link>
              )
            })}
          </nav>

          <div className="mt-auto pt-6 border-t border-ink/10 flex items-center gap-3">
            <Logo className="w-9 h-9" />
            <div className="text-xs leading-snug">
              <p className="font-semibold text-ink">Iglesia Casa del Alfarero</p>
              <p className="text-ink-muted">3 de Febrero 660, Villa Mercedes</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  )
}

export default Header
