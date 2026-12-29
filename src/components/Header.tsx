import { useAuth } from '../context/authContext.ts'

export function Header() {
  const { user, signOut } = useAuth()

  return (
    <header>
      <h1>Horaires</h1>
      {user && <button onClick={signOut}>Se déconnecter</button>}
    </header>
  )
}
