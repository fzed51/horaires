import { initializeApp } from 'firebase/app'
import { connectAuthEmulator, getAuth, GoogleAuthProvider } from 'firebase/auth'
import {
  connectFirestoreEmulator,
  initializeFirestore,
  memoryLocalCache,
  persistentLocalCache,
} from 'firebase/firestore'

// `vite --mode emulator` (npm run dev:emu) vise les émulateurs Docker (npm run emu).
export const EMULATOR = import.meta.env.MODE === 'emulator'

// Configuration web Firebase : elle identifie le projet et n'est pas secrète.
// La protection des données repose sur les règles de sécurité Firestore.
const app = initializeApp(
  EMULATOR
    ? // Le préfixe `demo-` garantit qu'aucun service réel n'est contacté.
      { apiKey: 'demo-key', authDomain: 'localhost', projectId: 'demo-horaires' }
    : {
        apiKey: 'AIzaSyDfKyFrwFWQuc_1q5HJRysma2BgK9-Y4iE',
        authDomain: 'horaires-fzed51.firebaseapp.com',
        projectId: 'horaires-fzed51',
        storageBucket: 'horaires-fzed51.firebasestorage.app',
        messagingSenderId: '409017713702',
        appId: '1:409017713702:web:2777829abb7cdced9992e7',
      },
)

export const auth = getAuth(app)
export const googleProvider = new GoogleAuthProvider()
// Cache local : l’application reste lisible sans réseau.
// En mode émulateur, le cache reste en mémoire : rien ne peut repartir vers la vraie base.
export const db = initializeFirestore(app, {
  localCache: EMULATOR ? memoryLocalCache() : persistentLocalCache(),
})

if (EMULATOR) {
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
  connectFirestoreEmulator(db, '127.0.0.1', 8080)
}
