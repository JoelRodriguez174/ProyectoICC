import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'

const CommunityGroups = () => {
  return (
    <section className="py-32 px-6 bg-gray-50">
      <div className="max-w-[1440px] mx-auto grid grid-cols-1 md:grid-cols-2 gap-12">
        <div className="reveal">
          <div className="aspect-[4/3] overflow-hidden bg-black mb-8">
            <img
              src="https://images.unsplash.com/photo-1543807535-eceef0bc6599?auto=format&fit=crop&fm=webp&q=80&w=1000"
              alt="Grupos Pequeños"
              loading="lazy"
              className="w-full h-full object-cover opacity-80 hover:opacity-100 transition-opacity duration-700"
            />
          </div>
          <h3 className="text-3xl font-black mb-4">GRUPOS PEQUEÑOS</h3>
          <p className="text-gray-600 font-medium mb-8 max-w-md">
            La vida se vive mejor juntos. Encontrá un grupo donde puedas crecer y compartir tu camino.
          </p>
          <Link
            to="/ministerios"
            className="btn-primary-door !bg-black !text-white hover:!bg-gray-800"
          >
            VER MINISTERIOS <ChevronRight size={18} />
          </Link>
        </div>

        <div className="reveal" style={{ transitionDelay: '200ms' }}>
          <div className="aspect-[4/3] overflow-hidden bg-black mb-8">
            <img
              src="https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&fm=webp&q=80&w=1000"
              alt="Reuniones de Jóvenes"
              loading="lazy"
              className="w-full h-full object-cover opacity-80 hover:opacity-100 transition-opacity duration-700"
            />
          </div>
          <h3 className="text-3xl font-black mb-4">REUNIONES DE JÓVENES</h3>
          <p className="text-gray-600 font-medium mb-8 max-w-md">
            Reuniones especiales orientadas para jóvenes con comida, juegos y comunidad.
          </p>
          <Link
            to="/calendario"
            className="btn-primary-door !bg-black !text-white hover:!bg-gray-800"
          >
            VER CALENDARIO <ChevronRight size={18} />
          </Link>
        </div>
      </div>
    </section>
  )
}

export default CommunityGroups
