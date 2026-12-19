import { useEffect } from 'react'

const BASE_TITLE = 'Iglesia Casa del Alfarero'
const DEFAULT_DESC =
  'Iglesia Casa del Alfarero en Villa Mercedes, San Luis. Conoce nuestros horarios de servicios, calendario de eventos, ministerios y cómo visitarnos.'

/**
 * Actualiza el título de la pestaña y la meta description por ruta para SEO en SPA.
 *
 * @param {string} title
 * @param {string} [description]
 */
export const usePageMeta = (title, description = DEFAULT_DESC) => {
  useEffect(() => {
    document.title = title ? `${title} | ${BASE_TITLE}` : `${BASE_TITLE} | Villa Mercedes`

    let metaDesc = document.querySelector('meta[name="description"]')
    if (!metaDesc) {
      metaDesc = document.createElement('meta')
      metaDesc.setAttribute('name', 'description')
      document.head.appendChild(metaDesc)
    }
    metaDesc.setAttribute('content', description)
  }, [title, description])
}

export default usePageMeta
