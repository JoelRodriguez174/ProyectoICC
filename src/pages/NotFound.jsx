import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import usePageMeta from '../hooks/usePageMeta'

const NotFound = () => {
  usePageMeta('Página no encontrada', 'La página solicitada no existe en Iglesia Casa del Alfarero.')

  return (
    <div className="min-h-[85dvh] bg-canvas text-ink flex flex-col items-center justify-center px-6 text-center pt-28 pb-16">
      <p className="text-xs font-semibold uppercase tracking-widest text-accent mb-3">Error 404</p>
      <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-4">
        Página no encontrada
      </h1>
      <p className="text-ink-muted max-w-md mb-8 text-base">
        La dirección que ingresaste no existe o fue movida a otro lugar del sitio.
      </p>
      <Link to="/" className="btn-primary">
        <ArrowLeft size={16} strokeWidth={1.75} /> Volver al inicio
      </Link>
    </div>
  )
}

export default NotFound
