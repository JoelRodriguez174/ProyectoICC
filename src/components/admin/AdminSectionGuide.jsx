import { useState, useId } from 'react'
import { HelpCircle, ChevronDown, Eye, CheckCircle2 } from 'lucide-react'

/**
 * Guía desplegable contextual para cada pantalla del panel administrativo.
 * Permite al administrador entender qué gestiona cada sección y dónde se refleja en la web pública.
 */
const AdminSectionGuide = ({ title, summary, whereItAppears = [], tips = [] }) => {
  const [isOpen, setIsOpen] = useState(false)
  const panelId = useId()

  return (
    <div className="rounded-2xl bg-surface border border-ink/10 overflow-hidden shadow-sm">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-controls={panelId}
        className="w-full px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-surface-muted/60 transition-colors"
      >
        <span className="inline-flex items-center gap-2.5 text-sm font-semibold text-ink">
          <HelpCircle size={17} strokeWidth={1.75} className="text-accent flex-shrink-0" />
          <span>{title || '¿Para qué sirve esta sección?'}</span>
        </span>
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted flex-shrink-0">
          <span>{isOpen ? 'Ocultar guía' : 'Ver guía'}</span>
          <ChevronDown
            size={16}
            strokeWidth={2}
            className={`transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
          />
        </span>
      </button>

      {isOpen && (
        <div
          id={panelId}
          className="px-5 pb-5 pt-3 border-t border-ink/10 bg-canvas/60 space-y-4 text-sm"
        >
          <p className="text-ink/90 leading-relaxed">{summary}</p>

          {whereItAppears.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted mr-1">
                <Eye size={14} strokeWidth={1.75} className="text-accent" />
                Se muestra en:
              </span>
              {whereItAppears.map((place) => (
                <span
                  key={place}
                  className="inline-flex items-center rounded-full bg-surface border border-ink/10 px-3 py-0.5 text-xs font-semibold text-ink"
                >
                  {place}
                </span>
              ))}
            </div>
          )}

          {tips.length > 0 && (
            <ul className="space-y-2 pt-1">
              {tips.map((tip, idx) => (
                <li key={idx} className="flex items-start gap-2 text-xs sm:text-sm text-ink-muted leading-relaxed">
                  <CheckCircle2 size={15} strokeWidth={1.75} className="text-accent mt-0.5 flex-shrink-0" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}

export default AdminSectionGuide
