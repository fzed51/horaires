import {
  addDays, applyTemplate, dateLabel, dayAt, deltaClass, formatDelta, formatMinutes, isoWeek, WEEK_TARGET, weekday, weekKind, weekMinutes, workdays,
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
  const current = weekKind(dates, days, templates)

  return (
    <section>
      <div className="week-title">
        <h2>
          Semaine {isoWeek(monday)} <span>{monday.slice(0, 4)}</span>
        </h2>
        <select
          aria-label={`Type de la semaine ${isoWeek(monday)}`}
          value={current}
          onChange={(e) => save(applyTemplate(dates, e.target.value as Kind, days, templates))}
        >
          {current === 'mixte' && <option value="mixte" disabled>mixte</option>}
          <option value="normal">normal</option>
          <option value="vacances">vacances</option>
        </select>
      </div>
      {dates.map((date) => {
        const day = dayAt(date, days, templates)
        // Semaine mixte : le jour revient au template de son propre type.
        const kind = current === 'mixte' ? day.kind : current
        return (
          <DayRow
            key={date}
            label={dateLabel(date)}
            day={day}
            onChange={(next) => save({ [date]: { ...next, updated: true } })}
            onReset={day.updated ? () => save({ [date]: templates[kind][weekday(date)] }) : undefined}
          />
        )
      })}
      <p className="total">
        Total {formatMinutes(total)} · écart{' '}
        <b className={deltaClass(total - WEEK_TARGET)}>{formatDelta(total - WEEK_TARGET)}</b>
      </p>
    </section>
  )
}
