import { useState, useMemo } from 'react'
import { SENTENCES_B1 } from '../data/sentences'
import { CATS } from '../data/questions'
import { speak } from '../lib/tts'
import { translate } from '../lib/translation'

export default function StudyPage() {
  const [catFilter, setCatFilter] = useState('all')
  const [idx, setIdx] = useState(0)
  const [showEn, setShowEn] = useState(false)
  const [translating, setTranslating] = useState(false)
  const [translation, setTranslation] = useState(null)

  const sentences = useMemo(() =>
    catFilter === 'all' ? SENTENCES_B1 : SENTENCES_B1.filter(s => s.cat === catFilter),
    [catFilter]
  )

  const current = sentences[idx] || null

  function next() { setIdx(i => Math.min(i+1, sentences.length-1)); setShowEn(false); setTranslation(null) }
  function prev() { setIdx(i => Math.max(i-1, 0)); setShowEn(false); setTranslation(null) }

  async function doTranslate() {
    if (!current) return
    setTranslating(true)
    try {
      const r = await translate(current.no, 'no', 'en')
      setTranslation(r.text)
    } catch { setTranslation('Translation unavailable') }
    finally { setTranslating(false) }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h2 className="text-2xl font-['Fraunces'] font-bold text-slate-800 mb-2">🎓 Study Mode</h2>
      <p className="text-sm text-slate-500 mb-4">{sentences.length} sentence pairs for comprehensible input practice</p>

      {/* Category filter */}
      <div className="flex gap-2 flex-wrap mb-4 overflow-x-auto pb-1">
        <button onClick={() => { setCatFilter('all'); setIdx(0) }}
          className={`filter-chip shrink-0 ${catFilter==='all'?'active':''}`}>All</button>
        {CATS.map(c => (
          <button key={c.id} onClick={() => { setCatFilter(c.id); setIdx(0) }}
            className={`filter-chip shrink-0 ${catFilter===c.id?'active':''}`}>
            {c.emoji} {c.label}
          </button>
        ))}
      </div>

      {!current ? (
        <div className="card text-center py-10 text-slate-400">No sentences in this category.</div>
      ) : (
        <div className="card">
          {/* Progress */}
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-semibold text-slate-500">{idx+1} / {sentences.length}</span>
            <div className="flex-1 mx-4 h-1.5 bg-gray-100 rounded-full overflow-hidden">
              <div className="h-full bg-blue-600 rounded-full transition-all"
                style={{width:`${((idx+1)/sentences.length*100)}%`}} />
            </div>
          </div>

          {/* Question */}
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-3">
            <div className="text-xs font-bold text-blue-600 uppercase mb-2">🇳🇴 Question</div>
            <p className="font-['Fraunces'] text-lg text-slate-800 leading-relaxed">{current.q}</p>
            {current.qEn && <p className="text-sm text-blue-600 italic mt-1">{current.qEn}</p>}
          </div>

          {/* Answer */}
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 mb-4">
            <div className="text-xs font-bold text-emerald-600 uppercase mb-2">🇳🇴 Answer</div>
            <p className="text-base text-slate-800 leading-relaxed">{current.no}</p>
            {(showEn || translation) && (
              <p className="text-sm text-emerald-700 italic mt-2 border-t border-emerald-200 pt-2">
                {translation || current.en}
              </p>
            )}
          </div>

          {/* Actions */}
          <div className="flex flex-wrap gap-2">
            <button className="btn btn-ghost" onClick={() => speak(current.q)}>🔊 Question</button>
            <button className="btn btn-green" onClick={() => speak(current.no)}>🔊 Answer</button>
            <button className="btn btn-gray" onClick={() => setShowEn(s => !s)}>
              {showEn ? '🙈 Hide English' : '👁 Show English'}
            </button>
            <button className="btn btn-ghost" onClick={doTranslate} disabled={translating}>
              {translating ? '⏳' : '🌐 Translate'}
            </button>
          </div>

          {/* Nav */}
          <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100">
            <button className="btn btn-gray" onClick={prev} disabled={idx===0}>← Previous</button>
            <button className="btn btn-primary" onClick={next} disabled={idx===sentences.length-1}>Next →</button>
          </div>
        </div>
      )}
    </div>
  )
}
