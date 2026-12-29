import type { User } from 'firebase/auth'
import { createContext, useContext } from 'react'

export type Auth = {
  // undefined : connexion en cours de vérification ; null : déconnecté.
  user: User | null | undefined
  error: string
  signIn: () => void
  signOut: () => void
}

export const AuthContext = createContext<Auth | null>(null)

export function useAuth(): Auth {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth sans AuthProvider')
  return value
}
