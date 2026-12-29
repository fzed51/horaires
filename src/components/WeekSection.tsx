import {
  addDays, dateLabel, dayAt, deltaClass, formatDelta, formatMinutes, isoWeek, WEEK_TARGET, weekday, weekMinutes, workdays,
  type Days, type Kind, type Templates,
} from '../tools/time.ts'
import { DayRow } from './DayRow.tsx'

type Props = {
  monday: string
  days: Days
  templates: Templates
  save: (next: Days) => void
}

export function WeekSection({ monday, days, templates, save }: Props) {
  const total = weekMinutes(monday, days, templates)
  const dates = workdays(monday, addDays(monday, 4))
  const kinds = new Set(dates.map((d) => dayAt(d, days, templates).kind))
  const weekKind = kinds.size === 1 ? [...kinds][0] : 'mixte'

  return (
    <section>
      <div className="week-title">
        <h2>
          Semaine {isoWeek(monday)} <span>{monday.slice(0, 4)}</span>
        </h2>
        <select
          aria-label={`Type de la semaine ${isoWeek(monday)}`}
          value={weekKind}
          onChange={(e) => {
            const kind = e.target.value as Kind
            save(Object.fromEntries(dates.map((d) => [d, templates[kind][weekday(d)]])))
          }}
        >
          {weekKind === 'mixte' && <option value="mixte" disabled>mixte</option>}
          <option value="normal">normal</option>
          <option value="vacances">vacances</option>
        </select>
      </div>
      {dates.map((date) => (
        <DayRow
          key={date}
          label={dateLabel(date)}
          day={dayAt(date, days, templates)}
          onChange={(day) => save({ [date]: day })}
        />
      ))}
      <p className="total">
        Total {formatMinutes(total)} · écart{' '}
        <b className={deltaClass(total - WEEK_TARGET)}>{formatDelta(total - WEEK_TARGET)}</b>
      </p>
    </section>
  )
}
