import React from 'react'
import ReactDOM from 'react-dom/client'
import '@fontsource-variable/bricolage-grotesque'
import '@fontsource-variable/plus-jakarta-sans'
import { getInitialTheme, applyThemeToDom } from './utils/theme'
import App from './App.jsx'
import './index.css'

// Aplicar tema guardado/sistema antes del primer render (100% compatible con CSP script-src 'self')
applyThemeToDom(getInitialTheme())

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
