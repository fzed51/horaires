import { createContext, useContext } from 'react'
import type { Days, Templates } from '../tools/time.ts'

export type Settings = { initialBalance: number; templates: Templates }

export type Store = {
  /** AAAA-MM-JJ local */
  today: string
  settings: Settings | undefined
  days: Days | undefined
  error: string
  save: (next: Days) => void
  saveSettings: (next: Settings) => void
}

export const StoreContext = createContext<Store | null>(null)

export function useStoreContext(): Store {
  const value = useContext(StoreContext)
  if (!value) throw new Error('useStoreContext sans StoreProvider')
  return value
}
