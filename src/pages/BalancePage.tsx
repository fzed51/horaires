import { useStoreContext } from '../context/store-context.ts'
import { download, toCsv } from '../tools/export.ts'
import { dateLabel, formatMinutes, START, toMinutes } from '../tools/time.ts'

export function BalancePage() {
  const { today, settings, days, error, saveSettings } = useStoreContext()

  if (error) return <p role="alert">Erreur : {error}</p>
  if (!settings || !days) return <p>Chargement…</p>

  const { initialBalance } = settings

  return (
    <section>
      <div className="week-title">
        <h2>Solde initial et export</h2>
      </div>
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
    </section>
  )
}
