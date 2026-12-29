import { Header } from './components/Header.tsx'
import { useAuth } from './context/authContext.ts'
import { StoreProvider } from './context/StoreContext.tsx'
import { LoginPage } from './pages/LoginPage.tsx'
import { PlannerPage } from './pages/PlannerPage.tsx'

export default function App() {
  const { user } = useAuth()

  return (
    <>
      <Header />
      <main>
        {user ? (
          <StoreProvider key={user.uid} uid={user.uid}>
            <PlannerPage />
          </StoreProvider>
        ) : (
          <LoginPage />
        )}
      </main>
    </>
  )
}
