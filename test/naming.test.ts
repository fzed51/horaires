import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { test } from 'node:test'

const OXLINT = resolve('node_modules/oxlint/bin/oxlint')
const CONFIG = resolve('.oxlintrc.json')

/** Lance oxlint sur un fichier jetable et renvoie les messages de nommage. */
function lint(name: string, code: string): string[] {
  const dir = mkdtempSync(join(tmpdir(), 'naming-'))
  try {
    writeFileSync(join(dir, name), code)
    const { stdout } = spawnSync(process.execPath, [OXLINT, '-c', CONFIG, '-f', 'json', name], {
      cwd: dir,
      encoding: 'utf8',
    })
    const { diagnostics } = JSON.parse(stdout) as { diagnostics: { code: string; message: string }[] }
    return diagnostics.filter((d) => d.code.startsWith('naming')).map((d) => d.message)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}

const ACCEPTED: [string, string, string][] = [
  ['une constante', 'a.ts', 'export const TRY_NUMBER = 5\nexport const WEEK = 37 * 60'],
  ['une fonction et ses variables', 'a.ts', 'export function addOne(baseValue: number) {\n  let nextValue = baseValue\n  const step = 1\n  return nextValue + step\n}'],
  ['des propriétés et des méthodes', 'a.ts', "export type Shape = { apiKey: string; readAll(): void }\nexport const api = { apiKey: String(1), readAll() {}, 'Content-Type': 'x' }"],
  ['une classe', 'TimeSheet.ts', 'export class TimeSheet {\n  totalMinutes = 0\n  addDay() {}\n}'],
  ['un composant', 'DayRow.tsx', 'export function DayRow() {\n  const slot = () => <b />\n  return slot()\n}'],
  ['un contexte React', 'a-context.ts', "import { createContext } from 'react'\nexport const AuthContext = createContext(null)"],
  ['un fichier en kebab-case', 'store-context.ts', 'export const value = String(1)'],
  ['un test nommé comme le fichier testé', 'DayRow.test.tsx', 'export const value = String(1)'],
]

const REJECTED: [string, string, string, RegExp][] = [
  ['une constante en camelCase', 'a.ts', 'export const tryNumber = 5', /tryNumber.*NOM_DE_CONSTANTE/],
  ['une variable en UPPER_CASE', 'a.ts', 'export let TRY_NUMBER = 5', /TRY_NUMBER.*camelCase/],
  ['une variable locale en snake_case', 'a.ts', 'export function run() {\n  const my_value = 1\n  return my_value\n}', /my_value.*camelCase/],
  ['un paramètre en PascalCase', 'a.ts', 'export const run = (Value: number) => Value', /Value.*camelCase/],
  ['une fonction en PascalCase', 'a.ts', 'export function AddOne() {}', /AddOne.*camelCase/],
  ['une méthode en PascalCase', 'a.ts', 'export const api = { ReadAll() {} }', /ReadAll.*camelCase/],
  ['une propriété en snake_case', 'a.ts', 'export type Shape = { api_key: string }', /api_key.*camelCase/],
  ['une classe en camelCase', 'TimeSheet.ts', 'export class timeSheet {}', /timeSheet.*PascalCase/],
  ['un type en camelCase', 'a.ts', 'export type shape = string', /shape.*PascalCase/],
  ['un composant en camelCase', 'DayRow.tsx', 'export function dayRow() {\n  return <b />\n}', /dayRow.*PascalCase/],
  ['un fichier de composant en kebab-case', 'day-row.tsx', 'export function DayRow() {\n  return <b />\n}', /day-row\.tsx.*PascalCase/],
  ['un fichier de classe en kebab-case', 'time-sheet.ts', 'export class TimeSheet {}', /time-sheet\.ts.*PascalCase/],
  ['un fichier sans classe en camelCase', 'storeContext.ts', 'export const value = String(1)', /storeContext\.ts.*kebab-case/],
]

for (const [label, name, code] of ACCEPTED) {
  test(`nommage : accepte ${label}`, () => assert.deepEqual(lint(name, code), []))
}

for (const [label, name, code, expected] of REJECTED) {
  test(`nommage : refuse ${label}`, () => assert.match(lint(name, code).join('\n'), expected))
}
