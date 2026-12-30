import { act, renderHook } from '@testing-library/react'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, test, vi } from 'vitest'
import { useAuth } from '../../src/context/auth-context.ts'
import { AuthProvider } from '../../src/context/AuthContext.tsx'

const fake = vi.hoisted(() => ({
  emulator: false,
  popups: 0,
  credentials: [] as string[],
}))

vi.mock('../../src/tools/firebase.ts', () => ({
  auth: 'auth',
  googleProvider: 'provider',
  get 'EMULATOR'() {
    return fake.emulator
  },
}))

vi.mock('firebase/auth', () => ({
  onAuthStateChanged: () => () => {},
  signOut: () => Promise.resolve(),
  signInWithPopup: () => {
    fake.popups++
    return Promise.resolve()
  },
  signInWithCredential: (_auth: string, credential: string) => {
    fake.credentials.push(credential)
    return Promise.resolve()
  },
  'GoogleAuthProvider': { credential: (idToken: string) => idToken },
}))

const Wrapper = ({ children }: { children: ReactNode }) => <AuthProvider>{children}</AuthProvider>

beforeEach(() => {
  fake.emulator = false
  fake.popups = 0
  fake.credentials = []
})

describe('AuthProvider', () => {
  test('en service, la connexion passe par le popup Google', () => {
    const { result } = renderHook(useAuth, { wrapper: Wrapper })
    act(() => result.current.signIn())
    expect(fake.popups).toBe(1)
    expect(fake.credentials).toEqual([])
  })

  test('avec l’émulateur, la connexion se fait sans popup, avec dev@example.com', () => {
    fake.emulator = true
    const { result } = renderHook(useAuth, { wrapper: Wrapper })
    act(() => result.current.signIn())
    expect(fake.popups).toBe(0)
    expect(fake.credentials).toHaveLength(1)
    expect(JSON.parse(fake.credentials[0])).toMatchObject({
      email: 'dev@example.com',
      'email_verified': true,
    })
  })
})
