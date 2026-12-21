const THEME_STORAGE_KEY = 'iccvm-theme'
let transitionTimer = null

export const getInitialTheme = () => {
  if (typeof window === 'undefined') return 'light'
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY)
    if (saved === 'dark' || saved === 'light') return saved
  } catch {
    // localStorage bloqueado
  }
  if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    return 'dark'
  }
  return 'light'
}

/**
 * Aplica el tema al DOM. Cuando `animate` es true (click del usuario),
 * activa brevemente una transición suave coordinada en fondos, textos y bordes.
 */
export const applyThemeToDom = (theme, { animate = false } = {}) => {
  if (typeof document === 'undefined') return
  const root = document.documentElement

  if (animate) {
    root.classList.add('theme-transition')
    if (transitionTimer) clearTimeout(transitionTimer)
    transitionTimer = setTimeout(() => {
      root.classList.remove('theme-transition')
      transitionTimer = null
    }, 460)
  }

  root.classList.toggle('dark', theme === 'dark')

  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme)
  } catch {
    // ignorar si storage no está disponible
  }
}
