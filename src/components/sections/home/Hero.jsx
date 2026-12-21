import { Link } from 'react-router-dom'
import { ArrowRight, Calendar } from 'lucide-react'

const Hero = () => {
  return (
    <section className="relative min-h-[92dvh] w-full flex items-end md:items-center overflow-hidden bg-[#09090B] pt-24 pb-16 md:pb-20">
      {/* Fotografía principal a color vivo con gradiente direccional legible */}
      <div className="absolute inset-0 z-0">
        <img
          src="https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&fm=webp&q=85&w=2000"
          alt="Congregación de Iglesia Casa del Alfarero"
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/55 to-black/20" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/25" />
      </div>

      {/* Contenido asimétrico alineado a la izquierda */}
      <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl space-y-6 reveal reveal-active">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/80">
            Villa Mercedes, San Luis
          </p>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-[1.06] tracking-tight">
            Bienvenido a la Casa del Alfarero
          </h1>

          <p className="text-base sm:text-lg text-white/85 leading-relaxed max-w-xl">
            Una iglesia viva, bíblica y abierta a las familias de nuestra ciudad. Te esperamos cada semana para compartir juntos.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link to="/ubicacion" className="btn-primary">
              Planificá tu visita <ArrowRight size={16} strokeWidth={2} />
            </Link>
            <Link to="/calendario" className="btn-outline-light">
              <Calendar size={16} strokeWidth={1.75} /> Ver calendario
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Hero
