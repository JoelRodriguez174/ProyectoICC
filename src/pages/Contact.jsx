import { useState } from 'react'
import { Send, Loader2, CheckCircle2, AlertCircle, MapPin, Phone, Mail } from 'lucide-react'
import { useForm } from 'react-hook-form'
import submitMail from '../utils/submitMail'
import usePageMeta from '../hooks/usePageMeta'

const Contact = () => {
  usePageMeta(
    'Contacto',
    'Envianos tu petición de oración o consulta. Estamos para escucharte en Iglesia Casa del Alfarero.'
  )

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm()
  const [submitStatus, setSubmitStatus] = useState(null)
  const [submitErrorMsg, setSubmitErrorMsg] = useState('')

  const onSubmit = async (data) => {
    setSubmitStatus(null)
    setSubmitErrorMsg('')
    try {
      await submitMail(data)
      setSubmitStatus('success')
      reset()
    } catch (error) {
      console.error('Error submitting form:', error)
      setSubmitStatus('error')
      setSubmitErrorMsg(
        error?.message || 'Hubo un error al enviar tu petición. Por favor, inténtalo de nuevo.'
      )
    }
  }

  return (
    <div className="min-h-screen bg-canvas text-ink pt-28 md:pt-32 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Columna Izquierda: invitación y datos directos */}
          <div className="lg:col-span-5 space-y-6">
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-ink leading-[1.06]">
              Conéctate con nosotros
            </h1>
            <p className="text-base sm:text-lg text-ink-muted leading-relaxed">
              Ya sea que necesites oración, tengas una pregunta sobre nuestras reuniones o quieras conocernos mejor, estamos a un mensaje de distancia.
            </p>

            <div className="rounded-2xl bg-surface border border-ink/10 p-6 space-y-4 shadow-sm">
              <div className="flex items-start gap-3">
                <MapPin size={18} strokeWidth={1.75} className="text-accent mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs font-semibold text-ink-muted">Dirección</p>
                  <p className="text-sm font-semibold text-ink">3 de Febrero 660, Villa Mercedes, San Luis</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone size={18} strokeWidth={1.75} className="text-accent mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs font-semibold text-ink-muted">Teléfono</p>
                  <p className="text-sm font-semibold text-ink">(2657) 51-2384</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail size={18} strokeWidth={1.75} className="text-accent mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs font-semibold text-ink-muted">Correo</p>
                  <p className="text-sm font-semibold text-ink">iglesia660@gmail.com</p>
                </div>
              </div>
            </div>
          </div>

          {/* Columna Derecha: formulario accesible */}
          <div className="lg:col-span-7">
            <div className="bg-surface rounded-2xl border border-ink/10 p-7 sm:p-10 shadow-sm">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink mb-6">
                Envianos tu petición
              </h2>

              {submitStatus === 'success' && (
                <div
                  role="status"
                  className="mb-6 p-4 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 dark:bg-emerald-950/60 dark:border-emerald-500/40 dark:text-emerald-200 flex items-center gap-3 text-sm font-semibold"
                >
                  <CheckCircle2 size={20} strokeWidth={1.75} className="text-emerald-600 flex-shrink-0" />
                  ¡Petición enviada con éxito!
                </div>
              )}

              {submitStatus === 'error' && (
                <div
                  role="alert"
                  className="mb-6 p-4 rounded-xl bg-accent-soft border border-accent/30 text-accent flex items-center gap-3 text-sm font-semibold"
                >
                  <AlertCircle size={20} strokeWidth={1.75} className="flex-shrink-0" />
                  {submitErrorMsg || 'Hubo un error al enviar tu petición. Por favor, inténtalo de nuevo.'}
                </div>
              )}

              <form className="space-y-5" onSubmit={handleSubmit(onSubmit)} noValidate>
                <input
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  className="hidden"
                  {...register('botcheck')}
                />

                <div className="space-y-1.5">
                  <label htmlFor="contact-name" className="block text-sm font-semibold text-ink">
                    Nombre Completo
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    maxLength={80}
                    autoComplete="name"
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? 'contact-name-error' : undefined}
                    {...register('name', {
                      required: 'El nombre es obligatorio',
                      minLength: { value: 2, message: 'Ingresá al menos 2 caracteres' },
                    })}
                    className={`w-full rounded-xl bg-canvas border px-4 py-3 text-sm text-ink placeholder:text-ink-muted/60 transition-colors ${
                      errors.name ? 'border-accent' : 'border-ink/15 focus:border-ink'
                    }`}
                    placeholder="Tu nombre..."
                  />
                  {errors.name && (
                    <p id="contact-name-error" className="text-accent text-xs font-semibold">
                      {errors.name.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="contact-email" className="block text-sm font-semibold text-ink">
                    Correo Electrónico
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    maxLength={120}
                    autoComplete="email"
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'contact-email-error' : undefined}
                    {...register('email', {
                      required: 'El correo es obligatorio',
                      pattern: {
                        value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                        message: 'Correo electrónico inválido',
                      },
                    })}
                    className={`w-full rounded-xl bg-canvas border px-4 py-3 text-sm text-ink placeholder:text-ink-muted/60 transition-colors ${
                      errors.email ? 'border-accent' : 'border-ink/15 focus:border-ink'
                    }`}
                    placeholder="tu@email.com"
                  />
                  {errors.email && (
                    <p id="contact-email-error" className="text-accent text-xs font-semibold">
                      {errors.email.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="contact-message" className="block text-sm font-semibold text-ink">
                    Petición de Oración
                  </label>
                  <textarea
                    id="contact-message"
                    rows="4"
                    maxLength={1500}
                    aria-invalid={Boolean(errors.message)}
                    aria-describedby={errors.message ? 'contact-message-error' : undefined}
                    {...register('message', {
                      required: 'El mensaje es obligatorio',
                      minLength: { value: 5, message: 'Contanos un poco más en tu mensaje' },
                    })}
                    className={`w-full rounded-xl bg-canvas border px-4 py-3 text-sm text-ink placeholder:text-ink-muted/60 transition-colors resize-none ${
                      errors.message ? 'border-accent' : 'border-ink/15 focus:border-ink'
                    }`}
                    placeholder="¿Cómo podemos orar por vos?"
                  />
                  {errors.message && (
                    <p id="contact-message-error" className="text-accent text-xs font-semibold">
                      {errors.message.message}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-primary w-full py-4 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? (
                    <>
                      Enviando... <Loader2 size={18} className="animate-spin" />
                    </>
                  ) : (
                    <>
                      ENVIAR PETICIÓN <Send size={16} strokeWidth={1.75} />
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Contact
