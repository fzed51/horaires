import { dayMinutes, formatMinutes, type Days } from './time.ts'

export function toCsv(initial: number, days: Days): string {
  const rows = Object.keys(days)
    .sort()
    .map((date) => {
      const { kind, am, pm, extra = [], updated } = days[date]
      return [date, kind, am.start, am.end, am.pause, pm.start, pm.end, pm.pause,
        extra.map((slot) => `${slot.start}-${slot.end}`).join(' '),
        formatMinutes(dayMinutes(days[date])), updated ? 'oui' : '']
    })
  return [
    ['solde initial', formatMinutes(initial)],
    ['date', 'type', 'matin début', 'matin fin', 'matin coupure',
      'après-midi début', 'après-midi fin', 'après-midi coupure', 'suppléments', 'total', 'modifié'],
    ...rows,
  ]
    .map((row) => row.join(';'))
    .join('\n')
}

export function download(name: string, content: string) {
  // Le BOM permet aux tableurs de lire les accents.
  const url = URL.createObjectURL(new Blob(['\uFEFF', content], { type: 'text/csv' }))
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
  URL.revokeObjectURL(url)
}
