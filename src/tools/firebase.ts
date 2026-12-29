import { initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider } from 'firebase/auth'
import { initializeFirestore, persistentLocalCache } from 'firebase/firestore'

// Configuration web Firebase : elle identifie le projet et n'est pas secrète.
// La protection des données repose sur les règles de sécurité Firestore.
const app = initializeApp({
  apiKey: 'AIzaSyDfKyFrwFWQuc_1q5HJRysma2BgK9-Y4iE',
  authDomain: 'horaires-fzed51.firebaseapp.com',
  projectId: 'horaires-fzed51',
  storageBucket: 'horaires-fzed51.firebasestorage.app',
  messagingSenderId: '409017713702',
  appId: '1:409017713702:web:2777829abb7cdced9992e7',
})

export const auth = getAuth(app)
export const googleProvider = new GoogleAuthProvider()
// Cache local : l’application reste lisible sans réseau.
export const db = initializeFirestore(app, { localCache: persistentLocalCache() })
