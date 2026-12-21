const RATE_LIMIT_KEY = 'iccvm-contact-submits'
const COOLDOWN_MS = 45_000 // 45 segundos entre envíos
const WINDOW_MS = 60 * 60 * 1000 // 1 hora
const MAX_PER_WINDOW = 3

const checkAndRecordContactRateLimit = () => {
  if (typeof window === 'undefined') return
  try {
    const now = Date.now()
    const raw = window.localStorage.getItem(RATE_LIMIT_KEY)
    const history = (raw ? JSON.parse(raw) : []).filter((ts) => typeof ts === 'number' && now - ts < WINDOW_MS)

    const lastSubmit = history[history.length - 1]
    if (lastSubmit && now - lastSubmit < COOLDOWN_MS) {
      const waitSec = Math.ceil((COOLDOWN_MS - (now - lastSubmit)) / 1000)
      throw new Error(`Por favor esperá ${waitSec} segundos antes de enviar otro mensaje.`)
    }

    if (history.length >= MAX_PER_WINDOW) {
      throw new Error('Alcanzaste el límite temporal de envíos por hora. Intentá nuevamente más tarde.')
    }

    return () => {
      try {
        window.localStorage.setItem(RATE_LIMIT_KEY, JSON.stringify([...history, Date.now()]))
      } catch {
        // ignorar
      }
    }
  } catch (err) {
    if (err instanceof Error && (err.message.includes('esperá') || err.message.includes('límite'))) {
      throw err
    }
    return () => {}
  }
}

/**
 * Envía el formulario de contacto / petición de oración vía Web3Forms.
 * Incluye honeypot anti-bots, rate-limit en cliente y validación de respuesta HTTP.
 */
const submitMail = async (data) => {
  // Honeypot anti-bots: si el campo oculto llega relleno, ignorar silenciosamente
  if (data.botcheck) {
    return { success: true }
  }

  const recordSuccess = checkAndRecordContactRateLimit()

  const accessKey = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY
  if (!accessKey) {
    throw new Error('El servicio de mensajería no está configurado en este entorno.')
  }

  const { botcheck: _ignored, ...rawPayload } = data
  const cleanPayload = {
    name: String(rawPayload.name || '').trim().slice(0, 80),
    email: String(rawPayload.email || '').trim().slice(0, 120),
    message: String(rawPayload.message || '').trim().slice(0, 1500),
  }

  const response = await fetch('https://api.web3forms.com/submit', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      access_key: accessKey,
      ...cleanPayload,
      subject: `Nuevo mensaje de contacto: ${cleanPayload.name}`,
      from_name: 'Web Iglesia Casa del Alfarero',
    }),
  })

  if (!response.ok) {
    throw new Error(`Error de red al enviar el formulario (${response.status}).`)
  }

  const result = await response.json()
  if (!result.success) {
    throw new Error(result.message || 'Error al enviar el formulario.')
  }

  if (recordSuccess) recordSuccess()
  return result
}

export default submitMail
