import { act, renderHook } from '@testing-library/react'
import type { ReactNode } from 'react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { useStoreContext } from '../../src/context/store-context.ts'
import { StoreProvider } from '../../src/context/StoreContext.tsx'
import { defaultTemplates as t } from '../../src/tools/defaults.ts'
import { addDays, workdays, type Days } from '../../src/tools/time.ts'

type Listener = { next: (snapshot: unknown) => void; fail: (error: Error) => void }
type Batch = { writes: [string, unknown][] }

// Faux Firestore : une référence est son chemin, les écritures sont notées.
const fake = vi.hoisted(() => ({
  listeners: {} as Record<string, Listener>,
  stopped: [] as string[],
  batches: [] as Batch[],
  docs: [] as [string, unknown][],
  failure: null as Error | null,
}))

vi.mock('../../src/tools/firebase.ts', () => ({ db: 'db' }))

vi.mock('firebase/firestore', () => {
  const path = (parent: string, ...parts: string[]) =>
    [...(parent === 'db' ? [] : [parent]), ...parts].join('/')
  const commit = () => (fake.failure ? Promise.reject(fake.failure) : Promise.resolve())
  return {
    doc: path,
    collection: path,
    onSnapshot: (ref: string, _options: unknown, next: Listener['next'], fail: Listener['fail']) => {
      fake.listeners[ref] = { next, fail }
      return () => fake.stopped.push(ref)
    },
    setDoc: (ref: string, data: unknown) => {
      fake.docs.push([ref, data])
      return commit()
    },
    writeBatch: () => {
      const batch: Batch = { writes: [] }
      fake.batches.push(batch)
      return { set: (ref: string, data: unknown) => batch.writes.push([ref, data]), commit }
    },
  }
})

beforeEach(() => {
  fake.listeners = {}
  fake.stopped = []
  fake.batches = []
  fake.docs = []
  fake.failure = null
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2027, 0, 6, 12))
})

afterEach(() => {
  vi.useRealTimers()
})

const store = () =>
  renderHook(useStoreContext, {
    wrapper: ({ children }: { children: ReactNode }) => <StoreProvider uid="u1">{children}</StoreProvider>,
  })

const settings = { initialBalance: 60, templates: t }
const sendSettings = (data: typeof settings | null, fromCache = false) =>
  act(async () => {
    fake.listeners['users/u1'].next({ exists: () => data !== null, data: () => data, metadata: { fromCache } })
  })
const sendDays = (days: Days, fromCache = false) =>
  act(async () => {
    const docs = Object.entries(days).map(([id, day]) => ({ id, data: () => day }))
    fake.listeners['users/u1/days'].next({ docs, metadata: { fromCache } })
  })
const written = () => fake.batches.flatMap((batch) => batch.writes)

describe('lecture', () => {
  test('publie les réglages et les jours reçus', async () => {
    const { result } = store()
    expect(result.current.today).toBe('2027-01-06')
    await sendSettings(settings, true)
    await sendDays({ '2027-01-04': t.vacances[0] }, true)
    expect(result.current.settings).toEqual(settings)
    expect(result.current.days).toEqual({ '2027-01-04': t.vacances[0] })
  })

  test('crée les réglages d’un nouveau compte, après réponse du serveur seulement', async () => {
    store()
    await sendSettings(null, true)
    expect(fake.docs).toEqual([])
    await sendSettings(null)
    expect(fake.docs).toEqual([['users/u1', { initialBalance: 0, templates: t }]])
  })

  test('arrête les deux écoutes au démontage', () => {
    store().unmount()
    expect(fake.stopped).toEqual(['users/u1', 'users/u1/days'])
  })
})

describe('jours figés', () => {
  test('rien n’est écrit depuis le seul cache', async () => {
    store()
    await sendSettings(settings, true)
    await sendDays({}, true)
    expect(written()).toEqual([])
  })

  test('écrit les jours manquants jusqu’à la fin de la quinzaine, sans toucher aux autres', async () => {
    store()
    await sendSettings(settings)
    await sendDays({ '2027-01-05': t.vacances[1] })
    const expected = workdays('2027-01-04', '2027-01-15').filter((d) => d !== '2027-01-05')
    expect(written().map(([path]) => path)).toEqual(expected.map((d) => `users/u1/days/${d}`))
    expect(written()[0][1]).toEqual(t.normal[0])
  })

  test('rien n’est écrit avant le premier jour suivi', async () => {
    vi.setSystemTime(new Date(2027, 0, 3, 12))
    store()
    await sendSettings(settings)
    await sendDays({})
    expect(written()).toEqual([])
  })

  test('découpe en lots de 400', async () => {
    vi.setSystemTime(new Date(2029, 0, 8, 12))
    store()
    await sendSettings(settings)
    await sendDays({})
    const sizes = fake.batches.map((batch) => batch.writes.length)
    expect(sizes).toEqual([400, 130])
  })
})

describe('écriture', () => {
  const many = () =>
    Object.fromEntries(Array.from({ length: 401 }, (_, i) => [addDays('2027-01-04', i), t.normal[0]]))

  test('enregistre les jours par lots de 400', () => {
    const { result } = store()
    act(() => result.current.save(many()))
    expect(fake.batches.map((batch) => batch.writes.length)).toEqual([400, 1])
    expect(written()[0]).toEqual(['users/u1/days/2027-01-04', t.normal[0]])
  })

  test('enregistre les réglages', () => {
    const { result } = store()
    act(() => result.current.saveSettings(settings))
    expect(fake.docs).toEqual([['users/u1', settings]])
  })

  test.each(['save', 'saveSettings'] as const)('remonte l’erreur de %s', async (name) => {
    fake.failure = new Error('refusé')
    const { result } = store()
    await act(async () => {
      if (name === 'save') result.current.save({ '2027-01-04': t.normal[0] })
      else result.current.saveSettings(settings)
    })
    expect(result.current.error).toBe('refusé')
  })

  test('remonte l’erreur de lecture', () => {
    const { result } = store()
    act(() => fake.listeners['users/u1/days'].fail(new Error('interdit')))
    expect(result.current.error).toBe('interdit')
  })
})
