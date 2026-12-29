import type { Settings } from '../context/storeContext.ts'
import { download, toCsv } from '../tools/export.ts'
import { dateLabel, formatMinutes, START, toMinutes, type Days } from '../tools/time.ts'

type Props = {
  today: string
  settings: Settings
  days: Days
  saveSettings: (next: Settings) => void
}

export function BalanceExport({ today, settings, days, saveSettings }: Props) {
  const { initialBalance } = settings

  return (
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
  )
}
