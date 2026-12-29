import { useState, useSyncExternalStore } from 'react'
import { Header } from './components/Header.tsx'
import { useAuth } from './context/authContext.ts'
import { useStoreContext } from './context/storeContext.ts'
import { StoreProvider } from './context/StoreContext.tsx'
import { LoginPage } from './pages/LoginPage.tsx'
import { PlannerPage } from './pages/PlannerPage.tsx'
import { TemplatesPage } from './pages/TemplatesPage.tsx'
import { fortnightOf } from './tools/time.ts'

// L'écran suit l'adresse : le bouton « retour » fonctionne, sans routeur.
const subscribeHash = (onChange: () => void) => {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

// La quinzaine affichée est gardée ici pour la retrouver au retour des templates.
function Screens({ onTemplates }: { onTemplates: boolean }) {
  const { today } = useStoreContext()
  const [fortnight, setFortnight] = useState(() => fortnightOf(today))

  if (onTemplates) return <TemplatesPage />
  return <PlannerPage fortnight={fortnight} onFortnightChange={setFortnight} />
}

export default function App() {
  const { user } = useAuth()
  const onTemplates = useSyncExternalStore(subscribeHash, () => location.hash === '#templates')

  return (
    <>
      <Header onTemplates={onTemplates} />
      <main>
        {user ? (
          <StoreProvider key={user.uid} uid={user.uid}>
            <Screens onTemplates={onTemplates} />
          </StoreProvider>
        ) : (
          <LoginPage />
        )}
      </main>
    </>
  )
}
