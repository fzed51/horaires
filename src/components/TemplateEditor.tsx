import { dayMinutes, formatMinutes, type Day, type Kind } from '../tools/time.ts'
import { DayRow } from './DayRow.tsx'

const DAY_NAMES = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi']

type Props = {
  kind: Kind
  week: Day[]
  onChange: (week: Day[]) => void
}

export function TemplateEditor({ kind, week, onChange }: Props) {
  return (
    <section>
      <div className="week-title">
        <h2>Template {kind}</h2>
      </div>
      {week.map((day, index) => (
        <DayRow
          key={DAY_NAMES[index]}
          label={DAY_NAMES[index]}
          day={day}
          onChange={(next) => onChange(week.with(index, next))}
        />
      ))}
      <p className="total">
        Total {formatMinutes(week.reduce((sum, day) => sum + dayMinutes(day), 0))}
      </p>
    </section>
  )
}
