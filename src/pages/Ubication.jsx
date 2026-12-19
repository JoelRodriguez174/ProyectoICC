import { useEffect } from 'react'
import { Clock, MapPin } from 'lucide-react'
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

  return (
    <div className="relative min-h-screen w-full flex flex-col">
      {/* Background Overlay */}
      <div className="fixed inset-0 z-0">
        <img
          src="https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&fm=webp&q=80&w=2000"
          alt="Iglesia Casa del Alfarero"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/75" />
      </div>

      {/* Content Container */}
      <div className="relative z-10 flex-1 px-4 md:px-12 pt-32 pb-24 max-w-7xl mx-auto w-full">
        <div className="text-center mb-16">
          <h1 className="text-5xl md:text-8xl font-black text-white uppercase tracking-tighter mb-4">Ubicación</h1>
          <p className="text-white/60 text-lg md:text-xl font-medium max-w-2xl mx-auto uppercase tracking-widest">
            Te esperamos en Villa Mercedes, San Luis.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch mb-24">
          <InfoCard title="Ubicación" icon={MapPin}>
            3 de Febrero 660 <br />
            Villa Mercedes, San Luis <br />
            Argentina
          </InfoCard>

          <InfoCard title="Horarios" icon={Clock}>
            <ul className="space-y-6">
              {groupedServices.map((group) => (
                <li
                  key={group.day_of_week}
                  className="flex justify-between items-start border-b border-black/10 pb-2 gap-4"
                >
                  <span className="font-bold text-sm uppercase text-black">{group.day_label}</span>
                  <span className="text-secondary text-sm text-right">
                    {group.items
                      .map((svc) =>
                        svc.title && svc.title !== 'Servicio General' ? `${svc.time} (${svc.title})` : svc.time
                      )
                      .join(' & ')}
                  </span>
                </li>
              ))}
            </ul>
          </InfoCard>
        </div>

        {/* Map Section */}
        <div className="reveal-active">
          <div className="flex items-center gap-4 mb-8">
            <div className="h-px flex-1 bg-white/20" />
            <h2 className="text-2xl font-black text-white uppercase tracking-tighter">Cómo llegar</h2>
            <div className="h-px flex-1 bg-white/20" />
          </div>
          <ChurchMap mapUrl={mapUrl} />
        </div>
      </div>
    </div>
  )
}

export { Ubication }
export default Ubication
