import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth'
import { useEffect, useState, type ReactNode } from 'react'
import { auth, googleProvider } from '../tools/firebase.ts'
import { AuthContext } from './auth-context.ts'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>()
  const [error, setError] = useState('')

  useEffect(() => onAuthStateChanged(auth, setUser), [])

  const value = {
    user,
    error,
    signIn: () => {
      signInWithPopup(auth, googleProvider).catch((e: Error) => setError(e.message))
    },
    signOut: () => {
      signOut(auth)
    },
  }

  return <AuthContext value={value}>{children}</AuthContext>
}
