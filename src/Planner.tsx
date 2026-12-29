import { useState } from 'react'
import { DayRow } from './DayRow.tsx'
import { download, toCsv } from './export.ts'
import { useStore } from './store.ts'
import {
  addDays, balanceAt, dayAt, formatMinutes, fortnightOf, isoWeek, START, toMinutes,
  WEEK_TARGET, weekday, weekMinutes, workdays, type Kind,
} from './time.ts'

const dateLabel = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString('fr-FR', {
    weekday: 'long', day: 'numeric', month: 'short', timeZone: 'UTC',
  })

const dayNames = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi']

export function Planner({ uid }: { uid: string }) {
  const [today] = useState(() => new Date().toLocaleDateString('sv-SE')) // AAAA-MM-JJ local
  const { settings, days, error, save, saveSettings } = useStore(uid, today)
  const [fortnight, setFortnight] = useState(() => fortnightOf(today))
  const [range, setRange] = useState({ from: '', to: '', kind: 'vacances' as Kind })
  const [message, setMessage] = useState('')

  if (error) return <p role="alert">Erreur : {error}</p>
  if (!settings || !days) return <p>Chargement…</p>

  const { templates, initialBalance } = settings

  const applyRange = () => {
    const dates = workdays(range.from, range.to)
    save(Object.fromEntries(dates.map((d) => [d, templates[range.kind][weekday(d)]])))
    setMessage(`${dates.length} jour(s) remplacé(s) par le template ${range.kind}.`)
  }

  return (
    <>
      <nav>
        <button disabled={fortnight === START} onClick={() => setFortnight(addDays(fortnight, -14))}>
          ← Précédente
        </button>
        <button onClick={() => setFortnight(fortnightOf(today))}>Aujourd’hui</button>
        <button onClick={() => setFortnight(addDays(fortnight, 14))}>Suivante →</button>
      </nav>

      <p className="balance">
        Solde à la fin de la quinzaine :{' '}
        <strong>{formatMinutes(balanceAt(fortnight, initialBalance, days, templates))}</strong>
      </p>

      {[fortnight, addDays(fortnight, 7)].map((monday) => {
        const total = weekMinutes(monday, days, templates)
        const dates = workdays(monday, addDays(monday, 4))
        const kinds = new Set(dates.map((d) => dayAt(d, days, templates).kind))
        const weekKind = kinds.size === 1 ? [...kinds][0] : 'mixte'
        return (
          <section key={monday}>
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
              Total {formatMinutes(total)} · écart {formatMinutes(total - WEEK_TARGET)}
            </p>
          </section>
        )
      })}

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
          <button disabled={!range.from || !range.to || range.to < range.from} onClick={applyRange}>
            Appliquer
          </button>
        </div>
        <p>{message}</p>
      </details>

      {(['normal', 'vacances'] as const).map((kind) => (
        <details key={kind}>
          <summary>Template {kind}</summary>
          {templates[kind].map((day, index) => (
            <DayRow
              key={dayNames[index]}
              label={dayNames[index]}
              day={day}
              onChange={(next) =>
                saveSettings({
                  ...settings,
                  templates: { ...templates, [kind]: templates[kind].with(index, next) },
                })
              }
            />
          ))}
        </details>
      ))}

      <details>
        <summary>Solde initial et export</summary>
        <div className="form">
          <label>
            Solde au {dateLabel(START)} (h:mm)
            <input
              key={initialBalance}
              defaultValue={formatMinutes(initialBalance)}
              onBlur={(e) => {
                const value = toMinutes(e.target.value)
                if (value === null) e.target.value = formatMinutes(initialBalance)
                else saveSettings({ ...settings, initialBalance: value })
              }}
            />
          </label>
          <button onClick={() => download(`horaires-${today}.csv`, toCsv(initialBalance, days))}>
            Exporter en CSV
          </button>
        </div>
      </details>
    </>
  )
}
