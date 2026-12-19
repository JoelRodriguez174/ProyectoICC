import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import usePageMeta from '../hooks/usePageMeta'

const NotFound = () => {
  usePageMeta('Página no encontrada', 'La página solicitada no existe en Iglesia Casa del Alfarero.')

  return (
    <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center px-6 text-center pt-24 pb-16">
      <span className="text-[10px] font-black uppercase tracking-[0.5em] text-red-500 mb-4">Error 404</span>
      <h1 className="text-5xl md:text-8xl font-black uppercase tracking-tighter leading-none mb-6">
        Página no encontrada
      </h1>
      <p className="text-white/60 max-w-md mb-10 text-sm md:text-base uppercase tracking-wider">
        La dirección que ingresaste no existe o fue movida.
      </p>
      <Link to="/" className="btn-primary-door">
        <ArrowLeft size={16} /> VOLVER AL INICIO
      </Link>
    </div>
  )
}

export default NotFound
