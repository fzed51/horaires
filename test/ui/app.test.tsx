import { act, fireEvent, render, screen } from '@testing-library/react'
import type { User } from 'firebase/auth'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, test, vi } from 'vitest'
import App from '../../src/App.tsx'
import { AuthContext, type Auth } from '../../src/context/auth-context.ts'
import type { Store } from '../../src/context/store-context.ts'
import { defaultTemplates as t } from '../../src/tools/defaults.ts'
import * as csv from '../../src/tools/export.ts'

const state = vi.hoisted(() => ({ store: {} as Store }))

// Le vrai StoreProvider ouvre Firestore : il est remplacé par un faux.
vi.mock('../../src/context/StoreContext.tsx', async () => {
  const { StoreContext } = await import('../../src/context/store-context.ts')
  return {
    StoreProvider: ({ children }: { children: ReactNode }) => (
      <StoreContext value={state.store}>{children}</StoreContext>
    ),
  }
})

beforeEach(() => {
  state.store = {
    today: '2027-01-06',
    settings: { initialBalance: 60, templates: t },
    days: {},
    error: '',
    save: vi.fn(),
    saveSettings: vi.fn(),
  }
})

const app = (auth: Partial<Auth> = {}) => {
  const value: Auth = {
    user: { uid: 'u1' } as User,
    error: '',
    signIn: vi.fn(),
    signOut: vi.fn(),
    ...auth,
  }
  render(<AuthContext value={value}><App /></AuthContext>)
  return value
}
const goTo = (hash: string) =>
  act(async () => {
    location.hash = hash
    window.dispatchEvent(new Event('hashchange'))
  })

describe('connexion', () => {
  test('déconnecté : propose la connexion Google', () => {
    const { signIn } = app({ user: null })
    fireEvent.click(screen.getByRole('button', { name: 'Se connecter avec Google' }))
    expect(signIn).toHaveBeenCalled()
    expect(screen.queryByRole('button', { name: 'Se déconnecter' })).toBeNull()
  })

  test('vérification en cours : aucun bouton', () => {
    app({ user: undefined })
    expect(screen.queryByRole('button')).toBeNull()
  })

  test('affiche l’erreur de connexion', () => {
    app({ user: null, error: 'popup fermée' })
    expect(screen.getByRole('alert').textContent).toBe('popup fermée')
  })

  test('connecté : permet de se déconnecter', () => {
    const { signOut } = app()
    fireEvent.click(screen.getByRole('button', { name: 'Se déconnecter' }))
    expect(signOut).toHaveBeenCalled()
  })
})

describe('écrans', () => {
  test('la quinzaine montre le solde et deux semaines', () => {
    app()
    expect(screen.getByText('Solde à la fin de la quinzaine').nextElementSibling?.textContent).toBe('+1:00')
    expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual(['Semaine 1 2027', 'Semaine 2 2027'])
  })

  test('la quinzaine affichée est gardée au retour d’un autre écran', async () => {
    app()
    fireEvent.click(screen.getByRole('button', { name: 'Suivante →' }))
    await goTo('#templates')
    expect(screen.getByRole('link', { name: '← Quinzaine' })).toBeTruthy()
    await goTo('')
    expect(screen.getByRole('heading', { name: 'Semaine 3 2027' })).toBeTruthy()
  })

  test('un template modifié est enregistré sans marque « modifié »', async () => {
    app()
    await goTo('#templates')
    fireEvent.change(screen.getAllByLabelText('début')[0], { target: { value: '09:00' } })
    const [settings] = vi.mocked(state.store.saveSettings).mock.calls[0]
    expect(settings.templates.normal[0].am.start).toBe('09:00')
    expect(settings.templates.normal[0].updated).toBeUndefined()
    expect(settings.templates.vacances).toBe(t.vacances)
  })

  test('enregistre le solde initial, refuse une saisie invalide', async () => {
    app()
    await goTo('#solde')
    const input = screen.getByRole<HTMLInputElement>('textbox')
    const type = (value: string) => {
      fireEvent.change(input, { target: { value } })
      fireEvent.blur(input)
    }
    type('2h')
    expect(input.value).toBe('1:00')
    expect(state.store.saveSettings).not.toHaveBeenCalled()
    type('-2:30')
    expect(state.store.saveSettings).toHaveBeenLastCalledWith({ initialBalance: -150, templates: t })
  })

  test('exporte en CSV', async () => {
    const download = vi.spyOn(csv, 'download').mockImplementation(() => {})
    app()
    await goTo('#solde')
    fireEvent.click(screen.getByRole('button', { name: 'Exporter en CSV' }))
    expect(download).toHaveBeenCalledWith('horaires-2027-01-06.csv', csv.toCsv(60, {}))
  })

  test.each(['', '#templates', '#solde'])('écran « %s » : chargement', (hash) => {
    state.store = { ...state.store, settings: undefined }
    location.hash = hash
    app()
    expect(screen.getByText('Chargement…')).toBeTruthy()
  })

  test.each(['', '#templates', '#solde'])('écran « %s » : affiche l’erreur', (hash) => {
    state.store = { ...state.store, error: 'hors ligne' }
    location.hash = hash
    app()
    expect(screen.getByRole('alert').textContent).toBe('Erreur : hors ligne')
  })
})
