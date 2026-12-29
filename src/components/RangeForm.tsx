import { useState } from 'react'
import { START, weekday, workdays, type Days, type Kind, type Templates } from '../tools/time.ts'

type Props = {
  templates: Templates
  save: (next: Days) => void
}

export function RangeForm({ templates, save }: Props) {
  const [range, setRange] = useState({ from: '', to: '', kind: 'vacances' as Kind })
  const [message, setMessage] = useState('')

  const applyRange = () => {
    const dates = workdays(range.from, range.to)
    save(Object.fromEntries(dates.map((d) => [d, templates[range.kind][weekday(d)]])))
    setMessage(`${dates.length} jour(s) remplacé(s) par le template ${range.kind}.`)
  }

  return (
    <details>
      <summary>Appliquer un template sur une période</summary>
      <div className="form">
        <label>
          du
          <input type="date" min={START} value={range.from}
            onChange={(e) => setRange({ ...range, from: e.target.value })} />
        </label>
        <label>
          au
          <input type="date" min={range.from || START} value={range.to}
            onChange={(e) => setRange({ ...range, to: e.target.value })} />
        </label>
        <select aria-label="Template" value={range.kind}
          onChange={(e) => setRange({ ...range, kind: e.target.value as Kind })}>
          <option value="vacances">vacances</option>
          <option value="normal">normal</option>
        </select>
        <button className="main" disabled={!range.from || !range.to || range.to < range.from} onClick={applyRange}>
          Appliquer
        </button>
      </div>
      <p>{message}</p>
    </details>
  )
}
