import { useState } from 'react'
import { useAppStore } from '../store/useAppStore'
import { useAuthStore } from '../store/useAuthStore'
import { CATS } from '../data/questions'
import { showToast } from '../components/Toast'

export default function AddPage() {
  const { customQs, addCustomQ, updateCustomQ, deleteCustomQ } = useAppStore()
  const { writeCloud } = useAuthStore()
  const [editing, setEditing] = useState(null) // null | question id
  const [form, setForm] = useState({ q:'', a:'', cat:'about-me', examType:'A' })

  function submit() {
    if (!form.q.trim()) { showToast('Please enter a question.'); return }
    if (editing !== null) {
      updateCustomQ(editing, form)
      showToast('✅ Question updated!')
      setEditing(null)
    } else {
      addCustomQ(form)
      showToast('✅ Question added!')
    }
    writeCloud()
    setForm({ q:'', a:'', cat:'about-me', examType:'A' })
  }

  function startEdit(q) {
    setEditing(q.id)
    setForm({ q: q.q, a: q.a||'', cat: q.cat, examType: q.examType||'A' })
    window.scrollTo({ top:0, behavior:'smooth' })
  }

  function cancel() {
    setEditing(null)
    setForm({ q:'', a:'', cat:'about-me', examType:'A' })
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h2 className="text-2xl font-['Fraunces'] font-bold text-slate-800 mb-4">
        {editing !== null ? '✏️ Edit Question' : '➕ Add Custom Question'}
      </h2>

      <div className="card mb-6">
        <div className="flex gap-3 mb-3 flex-wrap">
          <div className="flex-1 min-w-[140px]">
            <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Category</label>
            <select className="input" value={form.cat} onChange={e => setForm(f=>({...f,cat:e.target.value}))}>
              {CATS.map(c => <option key={c.id} value={c.id}>{c.emoji} {c.label}</option>)}
            </select>
          </div>
          <div className="min-w-[110px]">
            <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Exam Type</label>
            <select className="input" value={form.examType} onChange={e => setForm(f=>({...f,examType:e.target.value}))}>
              {['A','B','C'].map(t => <option key={t} value={t}>Type {t}</option>)}
            </select>
          </div>
        </div>
        <div className="mb-3">
          <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Question (Norwegian)</label>
          <textarea className="textarea" placeholder="Kan du fortelle litt om deg selv?"
            value={form.q} onChange={e => setForm(f=>({...f,q:e.target.value}))} />
        </div>
        <div className="mb-4">
          <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Sample Answer (optional)</label>
          <textarea className="textarea" placeholder="Jeg heter… og bor i…"
            value={form.a} onChange={e => setForm(f=>({...f,a:e.target.value}))} />
        </div>
        <div className="flex gap-2">
          <button className="btn btn-primary" onClick={submit}>
            {editing !== null ? '💾 Save Changes' : 'Add Question'}
          </button>
          {editing !== null && <button className="btn btn-gray" onClick={cancel}>Cancel</button>}
        </div>
      </div>

      {/* Custom question list */}
      {customQs.length > 0 && (
        <>
          <h3 className="font-semibold text-slate-700 mb-3">My Custom Questions ({customQs.length})</h3>
          <div className="flex flex-col gap-2">
            {customQs.map(q => (
              <div key={q.id} className="card mb-0 flex items-start gap-3">
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-semibold text-blue-600 mb-1">#{q.id} · Type {q.examType}</div>
                  <p className="text-sm text-slate-700 leading-relaxed">{q.q}</p>
                </div>
                <div className="flex gap-1.5 shrink-0">
                  <button className="btn btn-ghost btn-sm" onClick={() => startEdit(q)}>✏️ Edit</button>
                  <button className="btn btn-danger btn-sm"
                    onClick={() => { if(confirm('Delete?')){ deleteCustomQ(q.id); writeCloud(); showToast('🗑 Deleted') } }}>
                    🗑
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
