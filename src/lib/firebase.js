import { initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

const firebaseConfig = {
  apiKey:            'AIzaSyDMxtJKeqlSeBFEnIXm1sX-LrzXKWr_JUI',
  authDomain:        'norsk-b1-tracker-1f540.firebaseapp.com',
  projectId:         'norsk-b1-tracker-1f540',
  storageBucket:     'norsk-b1-tracker-1f540.firebasestorage.app',
  messagingSenderId: '592682952498',
  appId:             '1:592682952498:web:0a55586e643cb64f69192b',
}

export const OWNER_EMAIL = 'umaece1311@gmail.com'

const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)
export const db   = getFirestore(app)
export const googleProvider = new GoogleAuthProvider()
