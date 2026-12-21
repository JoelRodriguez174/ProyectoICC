import { useState, useEffect } from 'react'
import { Users, Heart, Shield, MapPin } from 'lucide-react'
import useStore from '../store/useStore'
import useScrollReveal from '../hooks/useScrollReveal'
import usePageMeta from '../hooks/usePageMeta'
import { sanitizeImageUrl } from '../utils/urlSanitizer'

const DEFAULT_CHURCH_IMAGE =
  'https://images.unsplash.com/photo-1478147427282-58a87a120781?auto=format&fit=crop&fm=webp&q=80&w=1000'

const About = () => {
  usePageMeta(
    'Sobre Nosotros',
    'Conocé la historia, misión, valores y las iglesias que forman parte de la familia Casa del Alfarero.'
  )
  useScrollReveal()

  const { churches, fetchChurches, isLoadingChurches } = useStore()
  const [selectedChurch, setSelectedChurch] = useState(null)

  useEffect(() => {
    fetchChurches()
  }, [fetchChurches])

  useEffect(() => {
    if (churches.length > 0 && !selectedChurch) {
      setSelectedChurch(churches[0])
    }
  }, [churches, selectedChurch])

  return (
    <div className="min-h-screen bg-canvas text-ink pt-28 md:pt-32 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20">
        {/* Intro editorial con fotografía a color */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-ink leading-[1.06]">
              Sobre Nosotros
            </h1>
            <p className="text-lg text-ink-muted leading-relaxed">
              Existimos para glorificar a Dios haciendo discípulos de Jesucristo que vivan y compartan el Evangelio en cada rincón de nuestra ciudad.
            </p>
            <p className="text-base text-ink-muted leading-relaxed">
              Iglesia Casa del Alfarero es una familia de creyentes que se acompañan mutuamente. Creemos en una fe bíblica, cercana y comprometida con la transformación real de las vidas.
            </p>
          </div>
          <div className="lg:col-span-6">
            <div className="aspect-[16/10] rounded-2xl overflow-hidden bg-surface-muted shadow-md">
              <img
                src="https://images.unsplash.com/photo-1544427920-c49ccfb85579?auto=format&fit=crop&fm=webp&q=85&w=1400"
                alt="Comunidad de Iglesia Casa del Alfarero"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </section>

        {/* Valores (agrupados limpios sin cajas pesadas) */}
        <section className="bg-surface rounded-2xl border border-ink/10 p-8 sm:p-12 shadow-sm reveal">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-ink mb-10">
            Nuestros valores
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            <div className="space-y-3">
              <div className="w-11 h-11 rounded-xl bg-accent-soft text-accent flex items-center justify-center">
                <Heart size={22} strokeWidth={1.75} aria-hidden="true" />
              </div>
              <h3 className="text-xl font-bold text-ink">Amor genuino</h3>
              <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
                Reflejamos el amor de Cristo con cercanía, hospitalidad y cuidado en cada relación.
              </p>
            </div>
            <div className="space-y-3">
              <div className="w-11 h-11 rounded-xl bg-accent-soft text-accent flex items-center justify-center">
                <Shield size={22} strokeWidth={1.75} aria-hidden="true" />
              </div>
              <h3 className="text-xl font-bold text-ink">Integridad bíblica</h3>
              <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
                La Palabra de Dios es nuestra guía diaria y el fundamento sólido sobre el que edificamos.
              </p>
            </div>
            <div className="space-y-3">
              <div className="w-11 h-11 rounded-xl bg-accent-soft text-accent flex items-center justify-center">
                <Users size={22} strokeWidth={1.75} aria-hidden="true" />
              </div>
              <h3 className="text-xl font-bold text-ink">Comunidad real</h3>
              <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
                Crecemos mejor cuando caminamos unidos, sirviendo a los demás con los dones que Dios nos dio.
              </p>
            </div>
          </div>
        </section>

        {/* Nuestras Iglesias / Sedes desde Supabase */}
        <section className="bg-surface rounded-2xl border border-ink/10 p-6 sm:p-10 lg:p-12 shadow-sm reveal">
          <div className="mb-8">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-ink">
              Nuestras Iglesias
            </h2>
            <p className="text-base text-ink-muted mt-2">
              Seleccioná una ciudad para conocer cada congregación de nuestra familia.
            </p>
          </div>

          {isLoadingChurches ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="space-y-3">
                {[0, 1].map((i) => (
                  <div key={i} className="h-14 rounded-xl bg-surface-muted animate-pulse" />
                ))}
              </div>
              <div className="lg:col-span-2 h-72 rounded-2xl bg-surface-muted animate-pulse" />
            </div>
          ) : churches.length === 0 ? (
            <div className="py-12 text-center text-ink-muted text-sm rounded-xl bg-canvas border border-ink/10 p-8">
              Próximamente publicaremos nuestras sedes e iglesias hermanas.
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-4 flex flex-col gap-2.5 max-h-[340px] lg:max-h-[460px] overflow-y-auto pr-1">
                {churches.map((church) => {
                  const isSelected =
                    selectedChurch && (selectedChurch.id === church.id || selectedChurch.name === church.name)
                  return (
                    <button
                      type="button"
                      key={church.id || church.name}
                      onClick={() => setSelectedChurch(church)}
                      aria-pressed={Boolean(isSelected)}
                      className={`text-left px-5 py-4 rounded-xl text-sm font-semibold border transition-all ${
                        isSelected
                          ? 'bg-ink text-surface border-ink shadow-sm'
                          : 'bg-canvas text-ink border-ink/10 hover:border-ink/35'
                      }`}
                    >
                      {church.city || church.name}
                    </button>
                  )
                })}
              </div>

              {selectedChurch && (
                <div className="lg:col-span-8 rounded-2xl bg-canvas border border-ink/10 p-6 sm:p-8 flex flex-col md:flex-row gap-6 sm:gap-8">
                  <div className="w-full md:w-1/2 aspect-[4/3] rounded-xl overflow-hidden bg-surface-muted flex-shrink-0">
                    <img
                      src={sanitizeImageUrl(selectedChurch.image, DEFAULT_CHURCH_IMAGE)}
                      alt={selectedChurch.name}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="w-full md:w-1/2 flex flex-col justify-center space-y-4">
                    <h3 className="text-2xl font-bold tracking-tight text-ink leading-snug">
                      {selectedChurch.name}
                    </h3>
                    {selectedChurch.address && (
                      <div className="flex items-start gap-2 text-sm font-medium text-ink-muted">
                        <MapPin size={16} strokeWidth={1.75} className="text-accent mt-0.5 flex-shrink-0" />
                        <span>{selectedChurch.address}</span>
                      </div>
                    )}
                    {selectedChurch.details && (
                      <p className="text-sm sm:text-base text-ink/80 leading-relaxed">
                        {selectedChurch.details}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

export default About
