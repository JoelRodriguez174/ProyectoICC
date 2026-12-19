/**
 * Envía el formulario de contacto / petición de oración vía Web3Forms.
 * Valida la existencia de la clave, honeypot anti-spam y el estado HTTP de la respuesta.
 */
const submitMail = async (data) => {
  // Honeypot anti-bots: si el campo oculto llega relleno, ignorar silenciosamente
  if (data.botcheck) {
    return { success: true }
  }

  const accessKey = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY
  if (!accessKey) {
    throw new Error('El servicio de mensajería no está configurado en este entorno.')
  }

  const { botcheck: _ignored, ...cleanPayload } = data

  const response = await fetch('https://api.web3forms.com/submit', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      access_key: accessKey,
      ...cleanPayload,
      subject: `Nuevo mensaje de contacto: ${String(cleanPayload.name || '').slice(0, 80)}`,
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

  return result
}

export default submitMail
