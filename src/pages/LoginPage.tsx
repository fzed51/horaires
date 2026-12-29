import { useAuth } from '../context/authContext.ts'

export function LoginPage() {
  const { user, error, signIn } = useAuth()

  return (
    <>
      {error && <p role="alert">{error}</p>}
      {user === null && <button onClick={signIn}>Se connecter avec Google</button>}
    </>
  )
}
