import { addDays, fortnightOf, START } from '../tools/time.ts'

type Props = {
  fortnight: string
  today: string
  onChange: (fortnight: string) => void
}

export function FortnightNav({ fortnight, today, onChange }: Props) {
  return (
    <nav>
      <button disabled={fortnight === START} onClick={() => onChange(addDays(fortnight, -14))}>
        ← Précédente
      </button>
      <button className="main" onClick={() => onChange(fortnightOf(today))}>Aujourd’hui</button>
      <button onClick={() => onChange(addDays(fortnight, 14))}>Suivante →</button>
    </nav>
  )
}
