import { Minus, Plus, Clock } from 'lucide-react'
import { parseTimeToHHMM, shiftTime } from '../../utils/dateAndTime'

/**
 * Selector horario estructurado en formato 24h (`HH:MM`).
 * Impide texto libre y permite sumar/restar horas (-1h / +1h) y minutos (-15m / +15m)
 * o ajustar directamente con el control numérico de hora nativo.
 */
const TimePickerField = ({
  id,
  value,
  onChange,
  ariaLabel = 'Horario',
  compact = false,
}) => {
  const hhmm = parseTimeToHHMM(value, '20:00')

  const handleStep = (deltaMinutes) => {
    onChange(shiftTime(hhmm, deltaMinutes))
  }

  const handleNativeChange = (e) => {
    const next = e.target.value
    if (next) {
      onChange(parseTimeToHHMM(next, hhmm))
    }
  }

  const btnBase = compact
    ? 'px-2 py-1.5 text-[11px] font-semibold rounded-lg border border-ink/15 bg-canvas text-ink hover:bg-ink hover:text-surface transition-colors inline-flex items-center gap-0.5 tabular-nums'
    : 'px-2.5 py-2 text-xs font-semibold rounded-xl border border-ink/15 bg-canvas text-ink hover:bg-ink hover:text-surface transition-colors inline-flex items-center gap-1 tabular-nums'

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <button
        type="button"
        onClick={() => handleStep(-60)}
        className={btnBase}
        aria-label={`Restar 1 hora (${ariaLabel})`}
        title="Restar 1 hora"
      >
        <Minus size={12} strokeWidth={2.25} />
        1h
      </button>

      <div className="relative flex items-center">
        <Clock
          size={14}
          strokeWidth={1.75}
          className="absolute left-3 text-accent pointer-events-none"
        />
        <input
          id={id}
          type="time"
          required
          step={300}
          aria-label={ariaLabel}
          value={hhmm}
          onChange={handleNativeChange}
          className={`rounded-xl bg-surface border border-ink/15 pl-8 pr-2.5 text-ink font-semibold tabular-nums focus:border-ink ${
            compact ? 'py-1.5 text-xs' : 'py-2 text-sm'
          }`}
        />
      </div>

      <button
        type="button"
        onClick={() => handleStep(60)}
        className={btnBase}
        aria-label={`Sumar 1 hora (${ariaLabel})`}
        title="Sumar 1 hora"
      >
        <Plus size={12} strokeWidth={2.25} />
        1h
      </button>

      <div className="flex items-center gap-1 ml-0.5">
        <button
          type="button"
          onClick={() => handleStep(-15)}
          className={`${btnBase} text-ink-muted`}
          aria-label={`Restar 15 minutos (${ariaLabel})`}
          title="Restar 15 minutos"
        >
          -15m
        </button>
        <button
          type="button"
          onClick={() => handleStep(15)}
          className={`${btnBase} text-ink-muted`}
          aria-label={`Sumar 15 minutos (${ariaLabel})`}
          title="Sumar 15 minutos"
        >
          +15m
        </button>
      </div>
    </div>
  )
}

export default TimePickerField
