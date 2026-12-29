import { useAuth } from '../context/auth-context.ts'

export function LoginPage() {
  const { user, error, signIn } = useAuth()

  return (
    <>
      {error && <p role="alert">{error}</p>}
      {user === null && <button className="main" onClick={signIn}>Se connecter avec Google</button>}
    </>
  )
}
