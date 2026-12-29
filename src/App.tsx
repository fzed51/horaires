import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth'
import { useEffect, useState } from 'react'
import { auth, googleProvider } from './firebase.ts'
import { Planner } from './Planner.tsx'

export default function App() {
  // undefined : connexion en cours de vérification ; null : déconnecté.
  const [user, setUser] = useState<User | null>()
  const [error, setError] = useState('')

  useEffect(() => onAuthStateChanged(auth, setUser), [])

  const signIn = () =>
    signInWithPopup(auth, googleProvider).catch((e: Error) => setError(e.message))

  return (
    <main>
      <header>
        <h1>Horaires</h1>
        {user && <button onClick={() => signOut(auth)}>Se déconnecter</button>}
      </header>
      {error && <p role="alert">{error}</p>}
      {user === null && <button onClick={signIn}>Se connecter avec Google</button>}
      {user && <Planner key={user.uid} uid={user.uid} />}
    </main>
  )
}
