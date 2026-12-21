import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Clock, MapPin } from 'lucide-react'
import useStore from '../../../store/useStore'
import { groupRegularServicesByDay } from '../../../utils/calendarEvents'

const Worship = () => {
  const { regularServices, fetchRegularServices } = useStore()

  useEffect(() => {
    fetchRegularServices()
  }, [fetchRegularServices])

  const groupedServices = groupRegularServicesByDay(regularServices)

  return (
    <section className="py-16 md:py-24 bg-surface border-y border-ink/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 reveal">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Fotografía viva a color */}
          <div className="lg:col-span-6">
            <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-surface-muted shadow-md">
              <img
                src="https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&fm=webp&q=85&w=1400"
                alt="Adoración en Iglesia Casa del Alfarero"
                loading="lazy"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* Horarios de servicios */}
          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-3">
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-ink tracking-tight leading-[1.08]">
                Unite a nuestras reuniones
              </h2>
              <p className="text-base text-ink-muted leading-relaxed">
                Cada semana nos reunimos en 3 de Febrero 660 para adorar a Dios y compartir Su Palabra.
              </p>
            </div>

            <div className="rounded-2xl bg-canvas border border-ink/10 p-6 space-y-4">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-accent">
                <Clock size={15} strokeWidth={1.75} /> Horarios semanales
              </div>

              <div className="space-y-3">
                {groupedServices.map((group) => (
                  <div
                    key={group.day_of_week}
                    className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-ink/10 last:border-b-0 last:pb-0"
                  >
                    <span className="font-display text-lg font-bold text-ink">{group.day_label}</span>
                    <div className="text-right flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3">
                      {group.items.map((svc) => (
                        <span key={svc.id} className="text-sm font-semibold text-ink-muted">
                          {svc.time}
                          {svc.title && svc.title !== 'Servicio General' ? ` (${svc.title})` : ''}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <Link to="/ubicacion" className="btn-dark">
                <MapPin size={16} strokeWidth={1.75} /> Cómo llegar <ArrowRight size={15} strokeWidth={2} />
              </Link>
              <Link to="/calendario" className="btn-outline-dark">
                Ver agenda completa
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Worship
