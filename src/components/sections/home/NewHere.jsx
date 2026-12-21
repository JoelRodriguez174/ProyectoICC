import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'

const NewHere = () => {
  return (
    <section className="py-16 md:py-24 bg-surface-muted/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 reveal">
        <div className="bg-surface rounded-2xl border border-ink/10 p-8 sm:p-12 lg:p-14 flex flex-col lg:flex-row lg:items-center justify-between gap-8 shadow-sm">
          <div className="max-w-2xl space-y-3">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-ink tracking-tight">
              ¿Sos nuevo en la iglesia?
            </h2>
            <p className="text-base sm:text-lg text-ink-muted leading-relaxed">
              Queremos conocerte, responder tus preguntas o acompañarte en oración. Escribinos cuando quieras.
            </p>
          </div>
          <div className="flex-shrink-0">
            <Link to="/contacto" className="btn-primary">
              Contactarse <ArrowRight size={16} strokeWidth={2} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}

export default NewHere
