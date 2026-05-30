import { useState, useMemo } from 'react'
import { useAppStore } from '../store/useAppStore'
import { CATS } from '../data/questions'
import QuestionCard from '../components/QuestionCard'
import { CAT_COLORS } from '../lib/utils'

export default function QuestionsPage() {
  const { allQuestions, activeCat, activeExamType, activeStatus, setFilter, answers, status } = useAppStore()
  const [search, setSearch] = useState('')

  const qs = allQuestions()

  const filtered = useMemo(() => {
    return qs.filter(q => {
      if (activeCat !== 'all' && q.cat !== activeCat) return false
      if (activeExamType !== 'all' && q.examType !== activeExamType) return false
      const st = status[q.id] || 'new'
      if (activeStatus !== 'all' && st !== activeStatus) return false
      if (search.trim()) {
        const s = search.toLowerCase()
        if (!q.q.toLowerCase().includes(s) && !(q.a||'').toLowerCase().includes(s)) return false
      }
      return true
    })
  }, [qs, activeCat, activeExamType, activeStatus, search, status])

  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 mb-4">
        <h2 className="text-2xl font-['Fraunces'] font-bold text-slate-800">All Questions</h2>
        <input className="input sm:w-56 ml-auto"
          placeholder="🔍 Search questions…"
          value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {/* Category filters */}
      <div className="flex gap-2 flex-wrap mb-2">
        {[{id:'all',label:'All',emoji:''},...CATS].map(c => (
          <button key={c.id}
            onClick={() => setFilter('activeCat', c.id)}
            className={`filter-chip ${activeCat === c.id ? 'active' : ''}`}>
            {c.emoji} {c.label || 'All'}
          </button>
        ))}
      </div>

      {/* Exam type + status filters */}
      <div className="flex gap-2 flex-wrap mb-4 items-center">
        <span className="text-xs font-bold text-slate-400">Exam:</span>
        {['all','A','B','C'].map(t => (
          <button key={t} onClick={() => setFilter('activeExamType', t)}
            className={`filter-chip ${activeExamType === t ? 'active' : ''}`}>
            {t === 'all' ? 'All' : `Type ${t}`}
          </button>
        ))}
        <span className="text-xs font-bold text-slate-400 ml-2">Status:</span>
        {['all','new','learning','done'].map(s => (
          <button key={s} onClick={() => setFilter('activeStatus', s)}
            className={`filter-chip ${activeStatus === s ? 'active' : ''}`}>
            {s === 'all' ? 'All' : s.charAt(0).toUpperCase()+s.slice(1)}
          </button>
        ))}
      </div>

      <div className="text-xs text-slate-400 mb-3">{filtered.length} question{filtered.length!==1?'s':''}</div>

      {filtered.length === 0
        ? <div className="card text-center py-10 text-slate-400">No questions match your filters.</div>
        : filtered.map(q => <QuestionCard key={q.id} q={q} />)
      }
    </div>
  )
}
