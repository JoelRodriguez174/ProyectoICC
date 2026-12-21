import { Link } from 'react-router-dom'
import { Instagram, Youtube, MapPin, Phone, Mail } from 'lucide-react'
import { publicNavRoutes } from '../../routes'
import Logo from '../atoms/Logo'

const INSTAGRAM_URL = import.meta.env.VITE_INSTAGRAM_URL || 'https://www.instagram.com/'
const YOUTUBE_URL = import.meta.env.VITE_YOUTUBE_URL || 'https://www.youtube.com/'

const Footer = () => {
  return (
    <footer className="bg-[#09090B] text-white relative z-10 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 pb-12 border-b border-white/10">
          {/* Identidad */}
          <div className="md:col-span-5 space-y-4">
            <Link
              to="/"
              className="inline-flex items-center gap-3 group"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            >
              <Logo className="w-11 h-11" />
              <div>
                <span className="block font-display text-xl font-bold tracking-tight text-white">
                  Iglesia Casa del Alfarero
                </span>
                <span className="block text-xs text-white/60">Villa Mercedes, San Luis</span>
              </div>
            </Link>
            <p className="text-sm text-white/70 max-w-sm leading-relaxed">
              Una comunidad cristiana comprometida con glorificar a Dios, acompañar a las familias y compartir el Evangelio.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center text-white/80 hover:text-white hover:bg-accent hover:border-accent transition-colors"
                aria-label="Instagram"
              >
                <Instagram size={18} strokeWidth={1.75} />
              </a>
              <a
                href={YOUTUBE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center text-white/80 hover:text-white hover:bg-accent hover:border-accent transition-colors"
                aria-label="YouTube"
              >
                <Youtube size={18} strokeWidth={1.75} />
              </a>
            </div>
          </div>

          {/* Navegación */}
          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white/50 mb-4">
              Explorar
            </h3>
            <nav aria-label="Navegación pie de página" className="flex flex-col gap-2.5">
              {publicNavRoutes.map((route) => (
                <Link
                  key={route.path}
                  to={route.path}
                  className="text-sm text-white/75 hover:text-white transition-colors w-fit"
                >
                  {route.label}
                </Link>
              ))}
            </nav>
          </div>

          {/* Contacto */}
          <div className="md:col-span-4 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white/50 mb-4">
              Visitanos
            </h3>
            <p className="flex items-start gap-2.5 text-sm text-white/80">
              <MapPin size={16} strokeWidth={1.75} className="text-accent mt-0.5 flex-shrink-0" />
              <span>3 de Febrero 660, Villa Mercedes, San Luis, Argentina</span>
            </p>
            <p className="flex items-center gap-2.5 text-sm text-white/80">
              <Phone size={16} strokeWidth={1.75} className="text-accent flex-shrink-0" />
              <span>(2657) 51-2384</span>
            </p>
            <p className="flex items-center gap-2.5 text-sm text-white/80">
              <Mail size={16} strokeWidth={1.75} className="text-accent flex-shrink-0" />
              <span>iglesia660@gmail.com</span>
            </p>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/50">
          <p>© {new Date().getFullYear()} Iglesia Casa del Alfarero. Todos los derechos reservados.</p>
          <p>Villa Mercedes, San Luis</p>
        </div>
      </div>
    </footer>
  )
}

export default Footer
