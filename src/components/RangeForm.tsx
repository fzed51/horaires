import { useState } from 'react'
import { applyTemplate, START, workdays, type Days, type Kind, type Templates } from '../tools/time.ts'

type Props = {
  days: Days
  templates: Templates
  save: (next: Days) => void
}

export function RangeForm({ days, templates, save }: Props) {
  const [range, setRange] = useState({ from: '', to: '', kind: 'vacances' as Kind })
  const [message, setMessage] = useState('')

  const applyRange = () => {
    const dates = workdays(range.from, range.to)
    const next = applyTemplate(dates, range.kind, days, templates)
    save(next)
    const replaced = Object.keys(next).length
    const kept = dates.length - replaced
    setMessage(
      `${replaced} jour(s) remplacé(s) par le template ${range.kind}.` +
        (kept ? ` ${kept} jour(s) modifié(s) conservé(s).` : ''),
    )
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
