import { collection, doc, onSnapshot, setDoc, writeBatch } from 'firebase/firestore'
import { useEffect, useState, type ReactNode } from 'react'
import { defaultTemplates } from '../tools/defaults.ts'
import { db } from '../tools/firebase.ts'
import { addDays, fortnightOf, START, weekday, workdays, type Days } from '../tools/time.ts'
import { StoreContext, type Settings } from './store-context.ts'

function useStore(uid: string, today: string) {
  const [settings, setSettings] = useState<Settings>()
  const [days, setDays] = useState<Days>()
  // Vrai quand les jours viennent du serveur, et pas seulement du cache local.
  const [synced, setSynced] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const fail = (e: Error) => setError(e.message)
    const userDoc = doc(db, 'users', uid)
    const options = { includeMetadataChanges: true }
    const stopSettings = onSnapshot(userDoc, options, (snapshot) => {
      if (snapshot.exists()) setSettings(snapshot.data() as Settings)
      else if (!snapshot.metadata.fromCache) {
        setDoc(userDoc, { initialBalance: 0, templates: defaultTemplates }).catch(fail)
      }
    }, fail)
    const stopDays = onSnapshot(collection(userDoc, 'days'), options, (snapshot) => {
      setDays(Object.fromEntries(snapshot.docs.map((d) => [d.id, d.data()])) as Days)
      if (!snapshot.metadata.fromCache) setSynced(true)
    }, fail)
    return () => {
      stopSettings()
      stopDays()
    }
  }, [uid])

  // Fige les jours jusqu'à la fin de la quinzaine en cours : modifier un
  // template ne doit pas réécrire le passé. Uniquement après lecture du serveur,
  // pour ne jamais écraser une saisie absente du cache.
  useEffect(() => {
    if (!synced || !settings || !days || today < START) return
    const missing = workdays(START, addDays(fortnightOf(today), 11)).filter((d) => !days[d])
    for (let i = 0; i < missing.length; i += 400) {
      const batch = writeBatch(db)
      for (const date of missing.slice(i, i + 400)) {
        batch.set(doc(db, 'users', uid, 'days', date), settings.templates.normal[weekday(date)])
      }
      batch.commit().catch((e: Error) => setError(e.message))
    }
  }, [synced, settings, days, today, uid])

  const save = (next: Days) => {
    const entries = Object.entries(next)
    for (let i = 0; i < entries.length; i += 400) {
      const batch = writeBatch(db)
      for (const [date, day] of entries.slice(i, i + 400)) {
        batch.set(doc(db, 'users', uid, 'days', date), day)
      }
      batch.commit().catch((e: Error) => setError(e.message))
    }
  }

  const saveSettings = (next: Settings) => {
    setDoc(doc(db, 'users', uid), next).catch((e: Error) => setError(e.message))
  }

  return { settings, days, error, save, saveSettings }
}

export function StoreProvider({ uid, children }: { uid: string; children: ReactNode }) {
  const [today] = useState(() => new Date().toLocaleDateString('sv-SE')) // AAAA-MM-JJ local
  const store = useStore(uid, today)
  return <StoreContext value={{ today, ...store }}>{children}</StoreContext>
}
