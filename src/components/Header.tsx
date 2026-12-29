import { useAuth } from '../context/authContext.ts'

export function Header({ onTemplates }: { onTemplates: boolean }) {
  const { user, signOut } = useAuth()

  return (
    <header>
      <h1>
        <img src={`${import.meta.env.BASE_URL}logo.svg`} alt="" />
        Horaires
      </h1>
      {user && (
        <div className="actions">
          <a className="button" href={onTemplates ? '#' : '#templates'}>
            {onTemplates ? '← Quinzaine' : 'Templates'}
          </a>
          <button onClick={signOut}>Se déconnecter</button>
        </div>
      )}
    </header>
  )
}
