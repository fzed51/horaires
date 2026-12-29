// Calculs purs : durées, dates et solde. Aucune dépendance à React ou Firebase.

export type Half = { start: string; end: string; pause: string }
export type Kind = 'normal' | 'vacances'
export type Day = { am: Half; pm: Half; extra?: Half[]; kind: Kind; updated?: boolean }
export type Templates = Record<Kind, Day[]>
export type Days = Record<string, Day>

/** Premier lundi suivi par l'application. */
export const START = '2027-01-04'
/** Durée hebdomadaire de référence, en minutes. */
export const WEEK_TARGET = 37 * 60

/** « 8:15 » ou « -2:00 » en minutes ; null si le texte est invalide. */
export function toMinutes(text: string): number | null {
  const match = /^(-?)(\d+):([0-5]\d)$/.exec(text.trim())
  if (!match) return null
  const value = Number(match[2]) * 60 + Number(match[3])
  return match[1] ? -value : value
}

export function formatMinutes(minutes: number): string {
  const abs = Math.abs(minutes)
  const sign = minutes < 0 ? '-' : ''
  return `${sign}${Math.floor(abs / 60)}:${String(abs % 60).padStart(2, '0')}`
}

/** Écart avec son signe : « +0:45 », « -2:00 », « 0:00 ». */
export const formatDelta = (minutes: number) =>
  `${minutes > 0 ? '+' : ''}${formatMinutes(minutes)}`

/** Classe CSS selon le signe d'un écart. */
export const deltaClass = (minutes: number) =>
  minutes > 0 ? 'positive' : minutes < 0 ? 'negative' : ''

export function halfMinutes({ start, end, pause }: Half): number {
  const from = toMinutes(start)
  const to = toMinutes(end)
  if (from === null || to === null) return 0
  return to - from - (toMinutes(pause) ?? 0)
}

export const dayMinutes = (day: Day) =>
  [day.am, day.pm, ...(day.extra ?? [])].reduce((sum, slot) => sum + halfMinutes(slot), 0)

// Les dates sont des chaînes AAAA-MM-JJ calculées en UTC, sans effet du changement d'heure.
export function addDays(date: string, count: number): string {
  const value = new Date(`${date}T00:00:00Z`)
  value.setUTCDate(value.getUTCDate() + count)
  return value.toISOString().slice(0, 10)
}

const daysBetween = (from: string, to: string) =>
  Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000)

/** 0 = lundi … 6 = dimanche. */
export const weekday = (date: string) => (new Date(`${date}T00:00:00Z`).getUTCDay() + 6) % 7

export function isoWeek(date: string): number {
  const thursday = addDays(date, 3 - weekday(date))
  return Math.floor(daysBetween(`${thursday.slice(0, 4)}-01-01`, thursday) / 7) + 1
}

/** Lundi de début de la quinzaine qui contient la date (jamais avant START). */
export function fortnightOf(date: string): string {
  const index = Math.max(0, Math.floor(daysBetween(START, date) / 14))
  return addDays(START, index * 14)
}

/** Jours ouvrés (lundi à vendredi) entre deux dates incluses, à partir de START. */
export function workdays(from: string, to: string): string[] {
  const result: string[] = []
  for (let date = from < START ? START : from; date <= to; date = addDays(date, 1)) {
    if (weekday(date) < 5) result.push(date)
  }
  return result
}

/** Un jour non enregistré reprend le template normal. */
export const dayAt = (date: string, days: Days, templates: Templates): Day =>
  days[date] ?? templates.normal[weekday(date)]

/** Jours à écrire pour appliquer un template : les jours modifiés à la main sont conservés. */
export const applyTemplate = (dates: string[], kind: Kind, days: Days, templates: Templates): Days =>
  Object.fromEntries(
    dates.filter((d) => !days[d]?.updated).map((d) => [d, templates[kind][weekday(d)]]),
  )

/** Template suivi par une semaine, d'après ses jours non modifiés s'il en reste. */
export function weekKind(dates: string[], days: Days, templates: Templates): Kind | 'mixte' {
  const all = dates.map((d) => dayAt(d, days, templates))
  const untouched = all.filter((day) => !day.updated)
  const kinds = new Set((untouched.length ? untouched : all).map((day) => day.kind))
  return kinds.size === 1 ? [...kinds][0] : 'mixte'
}

export const weekMinutes = (monday: string, days: Days, templates: Templates) =>
  workdays(monday, addDays(monday, 4)).reduce(
    (sum, date) => sum + dayMinutes(dayAt(date, days, templates)),
    0,
  )

/** Solde cumulé à la fin de la quinzaine donnée. */
export function balanceAt(
  fortnight: string,
  initial: number,
  days: Days,
  templates: Templates,
): number {
  let balance = initial
  for (let monday = START; monday <= addDays(fortnight, 7); monday = addDays(monday, 7)) {
    balance += weekMinutes(monday, days, templates) - WEEK_TARGET
  }
  return balance
}

/** « lundi 4 janv. » */
export const dateLabel = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString('fr-FR', {
    weekday: 'long', day: 'numeric', month: 'short', timeZone: 'UTC',
  })
