import { create } from 'zustand'
import {
  signInWithPopup, signOut, onAuthStateChanged,
} from 'firebase/auth'
import {
  doc, getDoc, setDoc, serverTimestamp,
} from 'firebase/firestore'
import { auth, db, googleProvider, OWNER_EMAIL } from '../lib/firebase'
import { useAppStore } from './useAppStore'

// gate states: loading | signin | checking | request | pending | denied | off
export const useAuthStore = create((set, get) => ({
  user:      null,
  gate:      'loading',
  syncDot:   'idle',   // idle | pending | ok | err
  isOwner:   false,

  init: () => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      set({ user })
      if (user) {
        useAppStore.getState().loadApiKey()
        get().checkAccess(user)
      } else {
        set({ gate: 'signin', isOwner: false, syncDot: 'idle' })
      }
    })
    // fallback: show signin after 5s if Firebase doesn't resolve
    const t = setTimeout(() => {
      if (get().gate === 'loading') set({ gate: 'signin' })
    }, 5000)
    return () => { unsub(); clearTimeout(t) }
  },

  signIn: () => signInWithPopup(auth, googleProvider).catch(console.error),
  signOut: () => signOut(auth),

  checkAccess: async (user) => {
    if (user.email === OWNER_EMAIL) {
      set({ gate: 'off', isOwner: true })
      get().loadCloud(user.uid)
      return
    }
    set({ gate: 'checking' })
    try {
      const accessDoc = await getDoc(doc(db, 'accessList', user.uid))
      if (accessDoc.exists() && accessDoc.data().status === 'active') {
        set({ gate: 'off' })
        get().loadCloud(user.uid)
        return
      }
      const reqDoc = await getDoc(doc(db, 'accessRequests', user.uid))
      if (reqDoc.exists()) {
        const st = reqDoc.data().status
        if (st === 'pending')  { set({ gate: 'pending' });  return }
        if (st === 'approved') { set({ gate: 'off' }); get().loadCloud(user.uid); return }
        if (st === 'rejected') { set({ gate: 'denied' });   return }
      }
      set({ gate: 'request' })
    } catch {
      set({ gate: 'request' })
    }
  },

  submitAccessRequest: async () => {
    const user = get().user
    if (!user) return
    await setDoc(doc(db, 'accessRequests', user.uid), {
      email: user.email, displayName: user.displayName || '',
      photoURL: user.photoURL || '',
      requestedAt: serverTimestamp(), status: 'pending',
    })
    set({ gate: 'pending' })
  },

  loadCloud: async (uid) => {
    set({ syncDot: 'pending' })
    try {
      const snap = await getDoc(doc(db, 'users', uid, 'data', 'state'))
      if (snap.exists()) {
        useAppStore.getState().mergeCloudState(snap.data())
      } else {
        await get().writeCloud(uid)
      }
      set({ syncDot: 'ok' })
      setTimeout(() => set({ syncDot: 'idle' }), 3000)
    } catch {
      set({ syncDot: 'err' })
    }
  },

  // Serializes concurrent writeCloud() calls so saves triggered from different
  // question cards can't race and overwrite each other out of order.
  _writeChain: Promise.resolve(),

  writeCloud: (uid) => {
    const run = async () => {
      uid = uid || get().user?.uid
      if (!uid) return
      set({ syncDot: 'pending' })
      try {
        const data = useAppStore.getState().getCloudSaveData()
        await setDoc(doc(db, 'users', uid, 'data', 'state'), data, { merge: true })
        set({ syncDot: 'ok' })
        setTimeout(() => set({ syncDot: 'idle' }), 3000)
      } catch (e) {
        console.error('writeCloud failed:', e)
        set({ syncDot: 'err' })
        throw e
      }
    }
    const chain = get()._writeChain.then(run, run)
    set({ _writeChain: chain.catch(() => {}) })
    return chain
  },
}))
