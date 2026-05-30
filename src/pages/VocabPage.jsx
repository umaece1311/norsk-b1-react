import { useState } from 'react'
import { useAppStore } from '../store/useAppStore'
import { useAuthStore } from '../store/useAuthStore'
import { translate } from '../lib/translation'
import { speak } from '../lib/tts'
import { showToast } from '../components/Toast'

const STATUS_LABELS = { learning:'📖 Learning', reviewing:'🔄 Reviewing', known:'✅ Known' }
const STATUS_COLORS = { learning:'bg-blue-100 text-blue-700', reviewing:'bg-amber-100 text-amber-700', known:'bg-emerald-100 text-emerald-700' }

export default function VocabPage() {
  const { vocab, addVocabWord, deleteVocabWord, cycleVocabStatus } = useAppStore()
  const { writeCloud } = useAuthStore()
  const [newWord, setNewWord] = useState('')
  const [adding, setAdding] = useState(false)
  const [filter, setFilter] = useState('all')

  const words = Object.entries(vocab || {})
  const filtered = filter === 'all' ? words : words.filter(([,v]) => v.status === filter)

  async function addWord() {
    if (!newWord.trim()) return
    const w = newWord.trim().toLowerCase()
    if (vocab[w]) { showToast('Word already in list!'); return }
    setAdding(true)
    try {
      const res = await translate(w, 'no', 'en')
      addVocabWord(w, { en: res.text, status: 'learning', added: new Date().toISOString(), source: 'manual' })
      writeCloud()
      setNewWord('')
      showToast(`✅ Added: ${w} → ${res.text}`)
    } catch { showToast('❌ Could not translate. Try again.') }
    finally { setAdding(false) }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h2 className="text-2xl font-['Fraunces'] font-bold text-slate-800 mb-4">📖 Vocabulary</h2>

      {/* Add word */}
      <div className="card mb-4 flex gap-2">
        <input className="input flex-1" placeholder="Add Norwegian word…"
          value={newWord}
          onChange={e => setNewWord(e.target.value)}
          onKeyDown={e => e.key==='Enter' && addWord()} />
        <button className="btn btn-primary" onClick={addWord} disabled={adding}>
          {adding ? '⏳' : '+ Add'}
        </button>
      </div>

      {/* Filter */}
      <div className="flex gap-2 flex-wrap mb-4">
        {['all','learning','reviewing','known'].map(f => (
          <button key={f} onClick={() => setFilter(f)} className={`filter-chip ${filter===f?'active':''}`}>
            {f==='all' ? `All (${words.length})` : STATUS_LABELS[f]}
          </button>
        ))}
      </div>

      {/* Word list */}
      {filtered.length === 0 ? (
        <div className="card text-center py-10 text-slate-400">
          <div className="text-3xl mb-2">📚</div>
          <p>No vocabulary words yet. Add words from question cards or type above.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {filtered.map(([word, data]) => (
            <div key={word} className="card mb-0 flex items-center gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-semibold text-slate-800">{word}</span>
                  <span className="text-sm text-slate-500 italic">{data.en}</span>
                </div>
                {data.source && <div className="text-xs text-slate-400 mt-0.5">from: {data.source}</div>}
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button className="btn btn-ghost btn-sm" onClick={() => speak(word)}>🔊</button>
                <button
                  onClick={() => { cycleVocabStatus(word); writeCloud() }}
                  className={`btn btn-sm border-0 ${STATUS_COLORS[data.status||'learning'] || 'bg-gray-100 text-gray-600'}`}>
                  {STATUS_LABELS[data.status] || '📖 Learning'}
                </button>
                <button className="btn btn-danger btn-sm"
                  onClick={() => { deleteVocabWord(word); writeCloud(); showToast('🗑 Removed') }}>
                  🗑
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
