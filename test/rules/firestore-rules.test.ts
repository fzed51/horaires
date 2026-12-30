// Ces tests demandent l'émulateur Firestore : `npm run emu`, puis `npm run test:rules`.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { after, afterEach, before, describe, it } from 'node:test'
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing'
import { doc, getDoc, setDoc } from 'firebase/firestore'

const EMAIL = 'dev@example.com'
// RULES_FILE permet de vérifier les cas « refusé » contre des règles ouvertes.
const RULES_FILE = process.env.RULES_FILE ?? 'firestore.rules'
const RULES = readFileSync(RULES_FILE, 'utf8').replaceAll('EMAIL_AUTORISE', EMAIL)

let env: RulesTestEnvironment

before(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-horaires-rules',
    firestore: { rules: RULES, host: '127.0.0.1', port: 8080 },
  })
})

afterEach(() => env.clearFirestore())
after(() => env.cleanup())

const owner = () => env.authenticatedContext('u1', { email: EMAIL, 'email_verified': true }).firestore()

describe('règles Firestore', () => {
  it('le propriétaire lit et écrit users/{uid}', async () => {
    const db = owner()
    await assertSucceeds(setDoc(doc(db, 'users/u1'), { initialBalance: 0 }))
    const snap = await assertSucceeds(getDoc(doc(db, 'users/u1')))
    assert.equal(snap.data()?.initialBalance, 0)
  })

  it('le propriétaire lit et écrit users/{uid}/days/{date}', async () => {
    const db = owner()
    await assertSucceeds(setDoc(doc(db, 'users/u1/days/2027-01-04'), { kind: 'normal' }))
    await assertSucceeds(getDoc(doc(db, 'users/u1/days/2027-01-04')))
  })

  it('refuse un utilisateur non connecté', async () => {
    const db = env.unauthenticatedContext().firestore()
    await assertFails(getDoc(doc(db, 'users/u1')))
    await assertFails(setDoc(doc(db, 'users/u1'), { initialBalance: 0 }))
  })

  it('refuse un autre uid', async () => {
    const db = env.authenticatedContext('u2', { email: EMAIL, 'email_verified': true }).firestore()
    await assertFails(getDoc(doc(db, 'users/u1')))
    await assertFails(setDoc(doc(db, 'users/u1/days/2027-01-04'), { kind: 'normal' }))
  })

  it('refuse une autre adresse', async () => {
    const db = env
      .authenticatedContext('u1', { email: 'autre@example.com', 'email_verified': true })
      .firestore()
    await assertFails(getDoc(doc(db, 'users/u1')))
    await assertFails(setDoc(doc(db, 'users/u1'), { initialBalance: 0 }))
  })

  it('refuse une adresse non vérifiée', async () => {
    const db = env.authenticatedContext('u1', { email: EMAIL, 'email_verified': false }).firestore()
    await assertFails(getDoc(doc(db, 'users/u1')))
    await assertFails(setDoc(doc(db, 'users/u1'), { initialBalance: 0 }))
  })

  it('refuse une collection hors de users/', async () => {
    const db = owner()
    await assertFails(getDoc(doc(db, 'autre/x')))
    await assertFails(setDoc(doc(db, 'autre/x'), { a: 1 }))
  })
})
