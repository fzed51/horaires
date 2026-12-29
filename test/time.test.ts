import assert from 'node:assert/strict'
import { test } from 'node:test'
import { defaultTemplates as t } from '../src/tools/defaults.ts'
import {
  addDays, applyTemplate, balanceAt, dateLabel, dayAt, dayMinutes, deltaClass, formatDelta, formatMinutes, fortnightOf,
  halfMinutes, isoWeek, toMinutes, weekday, weekKind, weekMinutes, workdays,
} from '../src/tools/time.ts'

test('durées signées', () => {
  assert.equal(toMinutes('51:10'), 3070)
  assert.equal(toMinutes('-2:00'), -120)
  assert.equal(toMinutes('2h'), null)
  assert.equal(formatMinutes(-45), '-0:45')
})

test('coupure déduite, demi-journée incomplète à zéro', () => {
  assert.equal(halfMinutes({ start: '14:00', end: '17:30', pause: '00:15' }), 195)
  assert.equal(halfMinutes({ start: '14:00', end: '', pause: '' }), 0)
})

test('semaines et quinzaines', () => {
  assert.equal(isoWeek('2027-01-04'), 1)
  assert.equal(isoWeek('2026-12-28'), 53)
  assert.equal(fortnightOf('2026-12-29'), '2027-01-04')
  assert.equal(fortnightOf('2027-01-17'), '2027-01-04')
  assert.equal(fortnightOf('2027-01-18'), '2027-01-18')
})

test('une période à cheval sur deux quinzaines ignore les week-ends', () => {
  assert.deepEqual(workdays('2027-01-15', '2027-01-19'), ['2027-01-15', '2027-01-18', '2027-01-19'])
})

test('solde cumulé', () => {
  assert.equal(weekMinutes('2027-01-04', {}, t), 37 * 60)
  const longer = { ...t.normal[0], pm: { start: '13:30', end: '18:30', pause: '' } }
  assert.equal(balanceAt('2027-01-04', 3070, { '2027-01-11': longer }, t), 3130)
})

test('un créneau supplémentaire s’ajoute au total du jour', () => {
  const day = { ...t.normal[0], extra: [{ start: '20:00', end: '21:00', pause: '' }] }
  assert.equal(dayMinutes(day), dayMinutes(t.normal[0]) + 60)
})

test('appliquer un template conserve les jours modifiés', () => {
  const dates = workdays('2027-01-04', '2027-01-08')
  const days = { '2027-01-05': { ...t.normal[1], updated: true } }
  const applied = applyTemplate(dates, 'vacances', days, t)
  assert.equal(Object.keys(applied).length, 4)
  assert.equal('2027-01-05' in applied, false)
  assert.equal(weekKind(dates, { ...days, ...applied }, t), 'vacances')
})

test('appliquer un template écrit le bon jour de la semaine', () => {
  const applied = applyTemplate(['2027-01-04', '2027-01-08'], 'vacances', {}, t)
  assert.deepEqual(applied, { '2027-01-04': t.vacances[0], '2027-01-08': t.vacances[4] })
})

test('appliquer un template remplace un jour non modifié et ses suppléments', () => {
  const extra = [{ start: '20:00', end: '21:00', pause: '' }]
  const applied = applyTemplate(['2027-01-04'], 'normal', { '2027-01-04': { ...t.normal[0], extra } }, t)
  assert.deepEqual(applied['2027-01-04'], t.normal[0])
})

test('appliquer un template ne fait rien si tous les jours sont modifiés', () => {
  const days = { '2027-01-04': { ...t.normal[0], updated: true } }
  assert.deepEqual(applyTemplate(['2027-01-04'], 'vacances', days, t), {})
})

test('type d’une semaine', () => {
  const dates = workdays('2027-01-04', '2027-01-08')
  assert.equal(weekKind(dates, {}, t), 'normal')
  assert.equal(weekKind(dates, { '2027-01-05': t.vacances[1] }, t), 'mixte')
  // Un jour modifié ne compte pas tant qu’il reste des jours non modifiés.
  assert.equal(weekKind(dates, { '2027-01-05': { ...t.vacances[1], updated: true } }, t), 'normal')
})

test('type d’une semaine entièrement modifiée', () => {
  const dates = ['2027-01-04', '2027-01-05']
  const first = { ...t.vacances[0], updated: true }
  const same = { '2027-01-04': first, '2027-01-05': { ...t.vacances[1], updated: true } }
  assert.equal(weekKind(dates, same, t), 'vacances')
  const mixed = { '2027-01-04': first, '2027-01-05': { ...t.normal[1], updated: true } }
  assert.equal(weekKind(dates, mixed, t), 'mixte')
})

test('écarts signés', () => {
  assert.equal(formatDelta(45), '+0:45')
  assert.equal(formatDelta(-120), '-2:00')
  assert.equal(formatDelta(0), '0:00')
  assert.deepEqual([1, -1, 0].map(deltaClass), ['positive', 'negative', ''])
})

test('dates', () => {
  assert.equal(addDays('2027-12-31', 1), '2028-01-01')
  assert.equal(weekday('2027-01-04'), 0)
  assert.equal(weekday('2027-01-10'), 6)
  assert.equal(dateLabel('2027-01-04'), 'lundi 4 janv.')
})

test('un jour non enregistré reprend le template normal', () => {
  assert.equal(dayAt('2027-01-08', {}, t), t.normal[4])
  assert.equal(dayAt('2027-01-08', { '2027-01-08': t.vacances[0] }, t), t.vacances[0])
})
