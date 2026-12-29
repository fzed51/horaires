import { useState } from 'react'
import { BalanceExport } from '../components/BalanceExport.tsx'
import { FortnightNav } from '../components/FortnightNav.tsx'
import { RangeForm } from '../components/RangeForm.tsx'
import { TemplateEditor } from '../components/TemplateEditor.tsx'
import { WeekSection } from '../components/WeekSection.tsx'
import { useStoreContext } from '../context/storeContext.ts'
import { addDays, balanceAt, deltaClass, formatDelta, fortnightOf } from '../tools/time.ts'

export function PlannerPage() {
  const { today, settings, days, error, save, saveSettings } = useStoreContext()
  const [fortnight, setFortnight] = useState(() => fortnightOf(today))

  if (error) return <p role="alert">Erreur : {error}</p>
  if (!settings || !days) return <p>Chargement…</p>

  const { templates, initialBalance } = settings
  const balance = balanceAt(fortnight, initialBalance, days, templates)

  return (
    <>
      <FortnightNav fortnight={fortnight} today={today} onChange={setFortnight} />

      <p className="balance">
        <span>Solde à la fin de la quinzaine</span>
        <strong className={deltaClass(balance)}>{formatDelta(balance)}</strong>
      </p>

      {[fortnight, addDays(fortnight, 7)].map((monday) => (
        <WeekSection key={monday} monday={monday} days={days} templates={templates} save={save} />
      ))}

      <RangeForm templates={templates} save={save} />

      {(['normal', 'vacances'] as const).map((kind) => (
        <TemplateEditor
          key={kind}
          kind={kind}
          week={templates[kind]}
          onChange={(week) =>
            saveSettings({ ...settings, templates: { ...templates, [kind]: week } })
          }
        />
      ))}

      <BalanceExport today={today} settings={settings} days={days} saveSettings={saveSettings} />
    </>
  )
}
