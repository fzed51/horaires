import { useAuth } from '../context/auth-context.ts'

export type Screen = '' | '#templates' | '#solde'

export function Header({ screen }: { screen: Screen }) {
  const { user, signOut } = useAuth()

  return (
    <header>
      <h1>
        <img src={`${import.meta.env.BASE_URL}logo.svg`} alt="" />
        Horaires
      </h1>
      {user && (
        <div className="actions">
          {screen ? (
            <a className="button" href="#">← Quinzaine</a>
          ) : (
            <>
              <a className="button" href="#templates">Templates</a>
              <a className="button" href="#solde">Solde et export</a>
            </>
          )}
          <button onClick={signOut}>Se déconnecter</button>
        </div>
      )}
    </header>
  )
}
