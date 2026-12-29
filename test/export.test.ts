import assert from 'node:assert/strict'
import { test } from 'node:test'
import { defaultTemplates as t } from '../src/tools/defaults.ts'
import { toCsv } from '../src/tools/export.ts'

test('l’export commence par le solde initial et les titres', () => {
  const [balance, header] = toCsv(-120, {}).split('\n')
  assert.equal(balance, 'solde initial;-2:00')
  assert.equal(header.split(';').at(-1), 'modifié')
})

test('les jours sont exportés par date, avec suppléments et marque « modifié »', () => {
  const extra = [{ start: '20:00', end: '21:00', pause: '' }]
  const rows = toCsv(0, {
    '2027-01-05': { ...t.normal[1], extra, updated: true },
    '2027-01-04': t.vacances[0],
  }).split('\n').slice(2)
  assert.deepEqual(rows, [
    '2027-01-04;vacances;08:30;12:00;;13:30;17:30;;;7:30;',
    '2027-01-05;normal;08:30;12:00;;13:30;17:30;;20:00-21:00;8:30;oui',
  ])
})
