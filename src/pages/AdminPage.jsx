import { useState, useEffect } from 'react'
import { collection, getDocs, doc, updateDoc, setDoc, serverTimestamp } from 'firebase/firestore'
import { db } from '../lib/firebase'
import { useAuthStore } from '../store/useAuthStore'
import { showToast } from '../components/Toast'

export default function AdminPage() {
  const { isOwner } = useAuthStore()
  const [requests, setRequests]   = useState([])
  const [active, setActive]       = useState([])
  const [loading, setLoading]     = useState(true)

  async function load() {
    setLoading(true)
    const [reqSnap, accSnap] = await Promise.all([
      getDocs(collection(db, 'accessRequests')),
      getDocs(collection(db, 'accessList')),
    ])
    setRequests(reqSnap.docs.map(d => ({ uid:d.id, ...d.data() })))
    setActive(accSnap.docs.map(d => ({ uid:d.id, ...d.data() })))
    setLoading(false)
  }

  useEffect(() => { if (isOwner) load() }, [isOwner])

  async function approve(uid) {
    await updateDoc(doc(db,'accessRequests',uid), { status:'approved' })
    const req = requests.find(r=>r.uid===uid)
    if (req) {
      await setDoc(doc(db,'accessList',uid), {
        email:req.email, displayName:req.displayName||'', photoURL:req.photoURL||'',
        grantedAt: serverTimestamp(), status:'active'
      })
    }
    showToast('✅ Access granted!'); load()
  }

  async function reject(uid) {
    await updateDoc(doc(db,'accessRequests',uid), { status:'rejected' })
    showToast('❌ Request rejected'); load()
  }

  async function revoke(uid) {
    await updateDoc(doc(db,'accessList',uid), { status:'revoked' })
    showToast('🔒 Access revoked'); load()
  }

  async function restore(uid) {
    await updateDoc(doc(db,'accessList',uid), { status:'active' })
    showToast('✅ Access restored'); load()
  }

  if (!isOwner) return <div className="card text-center py-10 text-slate-400">Access denied.</div>

  const pending  = requests.filter(r=>r.status==='pending')
  const approved = active.filter(r=>r.status==='active')
  const revoked  = active.filter(r=>r.status==='revoked')

  return (
    <div className="max-w-2xl mx-auto">
      <h2 className="text-2xl font-['Fraunces'] font-bold text-slate-800 mb-4">🔒 Access Manager</h2>

      {loading && <div className="text-center py-8 text-slate-400">Loading…</div>}

      {/* Pending requests */}
      {pending.length > 0 && (
        <div className="mb-5">
          <h3 className="font-semibold text-amber-700 mb-2">⏳ Pending ({pending.length})</h3>
          {pending.map(r => (
            <div key={r.uid} className="card mb-2 flex items-center gap-3">
              {r.photoURL && <img src={r.photoURL} className="w-9 h-9 rounded-full shrink-0" alt="" />}
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-sm text-slate-800">{r.displayName||'—'}</div>
                <div className="text-xs text-slate-500">{r.email}</div>
              </div>
              <button className="btn btn-green btn-sm" onClick={() => approve(r.uid)}>✅ Approve</button>
              <button className="btn btn-danger btn-sm" onClick={() => reject(r.uid)}>❌ Reject</button>
            </div>
          ))}
        </div>
      )}

      {/* Active users */}
      {approved.length > 0 && (
        <div className="mb-5">
          <h3 className="font-semibold text-emerald-700 mb-2">✅ Active ({approved.length})</h3>
          {approved.map(r => (
            <div key={r.uid} className="card mb-2 flex items-center gap-3">
              {r.photoURL && <img src={r.photoURL} className="w-9 h-9 rounded-full shrink-0" alt="" />}
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-sm text-slate-800">{r.displayName||'—'}</div>
                <div className="text-xs text-slate-500">{r.email}</div>
              </div>
              <button className="btn btn-danger btn-sm" onClick={() => revoke(r.uid)}>Revoke</button>
            </div>
          ))}
        </div>
      )}

      {/* Revoked */}
      {revoked.length > 0 && (
        <div>
          <h3 className="font-semibold text-slate-500 mb-2">🚫 Revoked ({revoked.length})</h3>
          {revoked.map(r => (
            <div key={r.uid} className="card mb-2 flex items-center gap-3 opacity-60">
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-sm text-slate-800">{r.displayName||'—'}</div>
                <div className="text-xs text-slate-500">{r.email}</div>
              </div>
              <button className="btn btn-green btn-sm" onClick={() => restore(r.uid)}>Restore</button>
            </div>
          ))}
        </div>
      )}

      {!loading && pending.length===0 && approved.length===0 && (
        <div className="card text-center py-10 text-slate-400">No access requests yet.</div>
      )}
    </div>
  )
}
