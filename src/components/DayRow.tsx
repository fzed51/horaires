import { useState } from 'react'
import { dayMinutes, formatMinutes, type Day, type Half } from '../tools/time.ts'
import { ConfirmDialog } from './ConfirmDialog.tsx'

type Props = {
  label: string
  day: Day
  onChange: (day: Day) => void
  /** Fourni seulement pour un jour modifié à la main. */
  onReset?: () => void
}

const FIELDS = [
  ['start', 'début'],
  ['end', 'fin'],
  ['pause', 'coupure'],
] as const

export function DayRow({ label, day, onChange, onReset }: Props) {
  const extra = day.extra ?? []
  const [confirming, setConfirming] = useState(false)

  const slot = (title: string, value: Half, change: (next: Half) => void, remove?: () => void) => (
    <fieldset key={title}>
      <legend>{title}</legend>
      {FIELDS.map(([field, name]) => (
        <label key={field}>
          {name}
          <input
            type="time"
            // min ancre le pas sur 00:00 ; sans lui, il partirait de la valeur saisie.
            min="00:00"
            step={5 * 60}
            value={value[field]}
            onChange={(e) => change({ ...value, [field]: e.target.value })}
          />
        </label>
      ))}
      {remove && (
        <button type="button" className="quiet danger" aria-label={`Supprimer : ${title} du ${label}`} onClick={remove}>
          ✕
        </button>
      )}
    </fieldset>
  )

  return (
    <div className={`day ${day.kind}`}>
      <div className="day-title">
        <strong>{label}</strong>
        {/* Toujours présent, masqué sans onReset : sa place est réservée. */}
        <button
          type="button"
          className={onReset ? 'quiet reset' : 'quiet reset hidden'}
          aria-label={`Revenir au template : ${label}`}
          title="Jour modifié : revenir au template"
          onClick={() => setConfirming(true)}
        >
          ↺
        </button>
      </div>
      {slot('Matin', day.am, (am) => onChange({ ...day, am }))}
      {slot('Après-midi', day.pm, (pm) => onChange({ ...day, pm }))}
      {extra.map((value, index) =>
        slot(
          extra.length > 1 ? `Supplément ${index + 1}` : 'Supplément',
          value,
          (next) => onChange({ ...day, extra: extra.with(index, next) }),
          () => onChange({ ...day, extra: extra.toSpliced(index, 1) }),
        ),
      )}
      <button
        type="button"
        className="quiet add"
        onClick={() => onChange({ ...day, extra: [...extra, { start: '', end: '', pause: '' }] })}
      >
        + créneau
      </button>
      {confirming && onReset && (
        <ConfirmDialog
          message={`Revenir au template pour le ${label} ? La saisie de ce jour sera perdue.`}
          confirmLabel="Revenir au template"
          onConfirm={() => {
            setConfirming(false)
            onReset()
          }}
          onCancel={() => setConfirming(false)}
        />
      )}
      <output>{formatMinutes(dayMinutes(day))}</output>
    </div>
  )
}
