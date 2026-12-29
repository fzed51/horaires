import { useState, useSyncExternalStore } from 'react'
import { Header, type Screen } from './components/Header.tsx'
import { useAuth } from './context/auth-context.ts'
import { useStoreContext } from './context/store-context.ts'
import { StoreProvider } from './context/StoreContext.tsx'
import { BalancePage } from './pages/BalancePage.tsx'
import { LoginPage } from './pages/LoginPage.tsx'
import { PlannerPage } from './pages/PlannerPage.tsx'
import { TemplatesPage } from './pages/TemplatesPage.tsx'
import { fortnightOf } from './tools/time.ts'

// L'écran suit l'adresse : le bouton « retour » fonctionne, sans routeur.
const subscribeHash = (onChange: () => void) => {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

// La quinzaine affichée est gardée ici pour la retrouver au retour des autres écrans.
function Screens({ screen }: { screen: Screen }) {
  const { today } = useStoreContext()
  const [fortnight, setFortnight] = useState(() => fortnightOf(today))

  if (screen === '#templates') return <TemplatesPage />
  if (screen === '#solde') return <BalancePage />
  return <PlannerPage fortnight={fortnight} onFortnightChange={setFortnight} />
}

export default function App() {
  const { user } = useAuth()
  const screen = useSyncExternalStore(subscribeHash, (): Screen =>
    location.hash === '#templates' || location.hash === '#solde' ? location.hash : '',
  )

  return (
    <>
      <Header screen={screen} />
      <main>
        {user ? (
          <StoreProvider key={user.uid} uid={user.uid}>
            <Screens screen={screen} />
          </StoreProvider>
        ) : (
          <LoginPage />
        )}
      </main>
    </>
  )
}
