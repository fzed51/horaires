import { dayMinutes, formatMinutes, type Day, type Half } from '../tools/time.ts'

type Props = {
  label: string
  day: Day
  onChange: (day: Day) => void
}

const fields = [
  ['start', 'début'],
  ['end', 'fin'],
  ['pause', 'coupure'],
] as const

export function DayRow({ label, day, onChange }: Props) {
  const extra = day.extra ?? []

  const slot = (title: string, value: Half, change: (next: Half) => void, remove?: () => void) => (
    <fieldset key={title}>
      <legend>{title}</legend>
      {fields.map(([field, name]) => (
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
      <strong className="day-title">{label}</strong>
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
      <output>{formatMinutes(dayMinutes(day))}</output>
    </div>
  )
}
