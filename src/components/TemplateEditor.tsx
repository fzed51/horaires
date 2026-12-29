import type { Day, Kind } from '../tools/time.ts'
import { DayRow } from './DayRow.tsx'

const dayNames = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi']

type Props = {
  kind: Kind
  week: Day[]
  onChange: (week: Day[]) => void
}

export function TemplateEditor({ kind, week, onChange }: Props) {
  return (
    <details>
      <summary>Template {kind}</summary>
      {week.map((day, index) => (
        <DayRow
          key={dayNames[index]}
          label={dayNames[index]}
          day={day}
          onChange={(next) => onChange(week.with(index, next))}
        />
      ))}
    </details>
  )
}
