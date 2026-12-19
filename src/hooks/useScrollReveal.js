import { useEffect } from 'react'

/**
 * Hook de scroll-reveal que observa tanto elementos presentes al montar
 * como elementos `.reveal` agregados dinámicamente tras fetches async (ej. SpontaneousEventSection).
 * Respeta `prefers-reduced-motion`.
 *
 * @param {Array} deps - Dependencias opcionales que disparan re-escaneo
 */
export const useScrollReveal = (deps = []) => {
  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const activateAll = () => {
      document.querySelectorAll('.reveal').forEach((el) => {
        el.classList.add('reveal-active')
      })
    }

    if (prefersReducedMotion || typeof IntersectionObserver === 'undefined') {
      activateAll()
      return undefined
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('reveal-active')
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.1 }
    )

    const observePending = () => {
      document.querySelectorAll('.reveal:not(.reveal-active)').forEach((el) => {
        observer.observe(el)
      })
    }

    observePending()

    const mutationObserver = new MutationObserver(() => {
      observePending()
    })

    mutationObserver.observe(document.body, {
      childList: true,
      subtree: true,
    })

    return () => {
      mutationObserver.disconnect()
      observer.disconnect()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}

export default useScrollReveal
