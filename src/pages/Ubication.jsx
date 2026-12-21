import { useEffect } from 'react'
import { Clock, MapPin, Phone, ExternalLink } from 'lucide-react'
import ChurchMap from '../components/molecules/ChurchMap'
import InfoCard from '../components/molecules/InfoCard'
import useStore from '../store/useStore'
import { groupRegularServicesByDay } from '../utils/calendarEvents'
import usePageMeta from '../hooks/usePageMeta'

const Ubication = () => {
  usePageMeta(
    'Ubicación',
    'Encontranos en 3 de Febrero 660, Villa Mercedes, San Luis. Horarios de cultos y mapa interactivo.'
  )

  const { regularServices, fetchRegularServices } = useStore()

  useEffect(() => {
    fetchRegularServices()
  }, [fetchRegularServices])

  const groupedServices = groupRegularServicesByDay(regularServices)
  const mapUrl =
    'https://maps.google.com/maps?q=3%20de%20febrero%20660,%20Villa%20Mercedes,%20San%20Luis&t=&z=17&ie=UTF8&iwloc=&output=embed'
  const externalMapUrl =
    'https://www.google.com/maps/search/?api=1&query=3+de+Febrero+660,+Villa+Mercedes,+San+Luis,+Argentina'

  return (
    <div className="min-h-screen bg-canvas text-ink pt-28 md:pt-32 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="max-w-3xl">
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-ink mb-4">
            Ubicación
          </h1>
          <p className="text-base sm:text-lg text-ink-muted leading-relaxed">
            Te esperamos con las puertas abiertas en el corazón de Villa Mercedes, San Luis.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
          <InfoCard title="Dirección y contacto" icon={MapPin}>
            <div className="space-y-4">
              <p className="text-xl font-bold text-ink leading-snug">
                3 de Febrero 660 <br />
                Villa Mercedes, San Luis <br />
                Argentina
              </p>
              <p className="flex items-center gap-2 text-sm text-ink-muted">
                <Phone size={15} strokeWidth={1.75} className="text-accent" /> (2657) 51-2384
              </p>
              <a
                href={externalMapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-outline-dark text-xs py-2.5 px-5"
              >
                Abrir en Google Maps <ExternalLink size={14} strokeWidth={1.75} />
              </a>
            </div>
          </InfoCard>

          <InfoCard title="Horarios de reuniones" icon={Clock}>
            <ul className="space-y-4">
              {groupedServices.map((group) => (
                <li
                  key={group.day_of_week}
                  className="flex justify-between items-start border-b border-ink/10 pb-3 last:border-b-0 last:pb-0 gap-4"
                >
                  <span className="font-bold text-base text-ink">{group.day_label}</span>
                  <span className="text-ink-muted text-sm font-medium text-right">
                    {group.items
                      .map((svc) =>
                        svc.title && svc.title !== 'Servicio General' ? `${svc.time} (${svc.title})` : svc.time
                      )
                      .join(' y ')}
                  </span>
                </li>
              ))}
            </ul>
          </InfoCard>
        </div>

        <div className="space-y-4">
          <h2 className="text-2xl font-bold tracking-tight text-ink">Cómo llegar</h2>
          <ChurchMap mapUrl={mapUrl} />
        </div>
      </div>
    </div>
  )
}

export { Ubication }
export default Ubication
