import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithCredential,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth'
import { useEffect, useState, type ReactNode } from 'react'
import { auth, EMULATOR, googleProvider } from '../tools/firebase.ts'
import { AuthContext } from './auth-context.ts'

// Émulateur seulement : faux jeton Google, accepté tel quel par l'émulateur Auth.
// Le popup de l'émulateur ne marche pas à coup sûr, et ce jeton évite de ressaisir le compte.
// Une fonction, pour que le build de production la retire.
const emulatorToken = () =>
  JSON.stringify({ sub: 'dev', email: 'dev@example.com', 'email_verified': true })

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>()
  const [error, setError] = useState('')

  useEffect(() => onAuthStateChanged(auth, setUser), [])

  const value = {
    user,
    error,
    signIn: () => {
      const done = EMULATOR
        ? signInWithCredential(auth, GoogleAuthProvider.credential(emulatorToken()))
        : signInWithPopup(auth, googleProvider)
      done.catch((e: Error) => setError(e.message))
    },
    signOut: () => {
      signOut(auth)
    },
  }

  return <AuthContext value={value}>{children}</AuthContext>
}
