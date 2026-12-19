import { useState } from 'react'
import { Send, Loader2, CheckCircle2, AlertCircle } from 'lucide-react'
import { useForm } from 'react-hook-form'
import submitMail from '../utils/submitMail'
import usePageMeta from '../hooks/usePageMeta'

const Contact = () => {
  usePageMeta(
    'Contacto',
    'Enviános tu petición de oración o consulta. Estamos para escucharte en Iglesia Casa del Alfarero.'
  )

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm()
  const [submitStatus, setSubmitStatus] = useState(null) // 'success' | 'error' | null

  const onSubmit = async (data) => {
    setSubmitStatus(null)
    try {
      await submitMail(data)
      setSubmitStatus('success')
      reset()
    } catch (error) {
      console.error('Error submitting form:', error)
      setSubmitStatus('error')
    }
  }

  return (
    <div className="relative min-h-screen w-full flex flex-col">
      {/* Fixed Background Image */}
      <div className="fixed inset-0 z-0">
        <img
          src="https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&fm=webp&q=80&w=2000"
          alt="Iglesia Casa del Alfarero"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/75" />
      </div>

      {/* Main Content */}
      <div className="relative z-10 flex-1 pt-32 pb-24 px-4 md:px-12 max-w-7xl mx-auto w-full">
        <div className="text-center mb-16 reveal-active">
          <h1 className="text-5xl md:text-8xl font-black text-white uppercase tracking-tighter mb-4">Conéctate</h1>
          <p className="text-white/60 text-lg md:text-xl font-medium max-w-2xl mx-auto uppercase tracking-widest">
            Estamos a un mensaje de distancia.
          </p>
        </div>

        <div className="flex justify-center mb-24">
          <div className="bg-white border-2 border-black p-8 md:p-12 shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] w-full max-w-2xl">
            <h2 className="text-3xl font-black uppercase tracking-tighter mb-8">Envianos tu petición</h2>

            {submitStatus === 'success' && (
              <div
                role="status"
                className="mb-8 p-4 bg-green-50 border-2 border-green-600 text-green-700 flex items-center gap-3 font-bold uppercase tracking-tight"
              >
                <CheckCircle2 size={24} />
                ¡Petición enviada con éxito!
              </div>
            )}

            {submitStatus === 'error' && (
              <div
                role="alert"
                className="mb-8 p-4 bg-red-50 border-2 border-red-600 text-red-700 flex items-center gap-3 font-bold uppercase tracking-tight"
              >
                <AlertCircle size={24} />
                Hubo un error al enviar tu petición. Por favor, inténtalo de nuevo.
              </div>
            )}

            <form className="space-y-6" onSubmit={handleSubmit(onSubmit)} noValidate>
              {/* Campo honeypot anti-spam oculto a humanos */}
              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="hidden"
                {...register('botcheck')}
              />

              <div>
                <label htmlFor="contact-name" className="block text-xs font-black uppercase tracking-widest mb-2">
                  Nombre Completo
                </label>
                <input
                  id="contact-name"
                  type="text"
                  autoComplete="name"
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? 'contact-name-error' : undefined}
                  {...register('name', {
                    required: 'El nombre es obligatorio',
                    minLength: { value: 2, message: 'Ingresá al menos 2 caracteres' },
                  })}
                  className={`w-full border-2 border-black p-4 font-bold focus:bg-gray-50 transition-colors ${
                    errors.name ? 'border-red-500' : ''
                  }`}
                  placeholder="Tu nombre..."
                />
                {errors.name && (
                  <p id="contact-name-error" className="text-red-600 text-xs mt-1 font-bold">
                    {errors.name.message}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="contact-email" className="block text-xs font-black uppercase tracking-widest mb-2">
                  Correo Electrónico
                </label>
                <input
                  id="contact-email"
                  type="email"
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
                  className={`w-full border-2 border-black p-4 font-bold focus:bg-gray-50 transition-colors ${
                    errors.email ? 'border-red-500' : ''
                  }`}
                  placeholder="tu@email.com"
                />
                {errors.email && (
                  <p id="contact-email-error" className="text-red-600 text-xs mt-1 font-bold">
                    {errors.email.message}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="contact-message" className="block text-xs font-black uppercase tracking-widest mb-2">
                  Petición de Oración
                </label>
                <textarea
                  id="contact-message"
                  rows="4"
                  aria-invalid={Boolean(errors.message)}
                  aria-describedby={errors.message ? 'contact-message-error' : undefined}
                  {...register('message', {
                    required: 'El mensaje es obligatorio',
                    minLength: { value: 5, message: 'Contanos un poco más en tu mensaje' },
                  })}
                  className={`w-full border-2 border-black p-4 font-bold focus:bg-gray-50 transition-colors resize-none ${
                    errors.message ? 'border-red-500' : ''
                  }`}
                  placeholder="¿Cuál es tu necesidad?"
                />
                {errors.message && (
                  <p id="contact-message-error" className="text-red-600 text-xs mt-1 font-bold">
                    {errors.message.message}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-primary-door !bg-black !text-white hover:!bg-neutral-800 w-full justify-center py-6 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <>
                    ENVIANDO... <Loader2 size={20} className="animate-spin" />
                  </>
                ) : (
                  <>
                    ENVIAR PETICIÓN <Send size={20} />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Contact
