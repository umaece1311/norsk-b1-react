import { useState, useEffect, useRef } from 'react'
import { useAppStore } from '../store/useAppStore'
import { useAuthStore } from '../store/useAuthStore'
import { translate } from '../lib/translation'
import { speak } from '../lib/tts'
import { showToast } from './Toast'
import { CAT_COLORS, wordSim } from '../lib/utils'

const EXAM_LABELS = { A: 'Type A', B: 'Type B', C: 'Type C' }

// ── Category badge ──────────────────────────────────────────────────────────
function CatBadge({ cat, label }) {
  const c = CAT_COLORS[cat] || { bg:'#f1f5f9', text:'#334155' }
  return (
    <span className="text-[0.68rem] font-semibold px-2 py-0.5 rounded-full uppercase tracking-wide"
      style={{ background: c.bg, color: c.text }}>
      {label}
    </span>
  )
}

// ── Translation panel ────────────────────────────────────────────────────────
function TransPanel({ q, myAnswer }) {
  const [tab, setTab] = useState('q')
  const [results, setResults] = useState({})
  const [loading, setLoading] = useState({})
  const [composeInput, setComposeInput] = useState('')
  const [composeResult, setComposeResult] = useState(null)

  async function doTranslate(key, text, from='no', to='en') {
    if (!text?.trim()) return
    if (results[key]) return
    setLoading(l => ({...l, [key]: true}))
    try {
      const r = await translate(text, from, to)
      setResults(p => ({...p, [key]: r}))
    } catch(e) {
      setResults(p => ({...p, [key]: { text: '❌ ' + e.message, api: '' }}))
    } finally {
      setLoading(l => ({...l, [key]: false}))
    }
  }

  function switchTab(t) {
    setTab(t)
    if (t === 'q')  doTranslate('q',  q.q)
    if (t === 'my') doTranslate('my', myAnswer)
    if (t === 'sa') doTranslate('sa', q.a)
  }

  // Auto-translate question on first open
  useEffect(() => { doTranslate('q', q.q) }, [])

  const tabs = [
    { key:'q',  label:'🇳🇴 Question' },
    { key:'my', label:'✏️ My Answer' },
    { key:'sa', label:'📖 Sample' },
    { key:'en', label:'🇬🇧→🇳🇴 Compose' },
  ]

  return (
    <div className="mt-3 border border-emerald-200 rounded-xl overflow-hidden">
      {/* Tabs */}
      <div className="flex bg-emerald-50 border-b border-emerald-200 overflow-x-auto">
        {tabs.map(t => (
          <button key={t.key} onClick={() => switchTab(t.key)}
            className={`flex-shrink-0 px-3.5 py-2.5 text-xs font-semibold border-b-2 transition-all
                        bg-transparent border-x-0 border-t-0 cursor-pointer min-h-[44px]
                        ${tab === t.key
                          ? 'border-emerald-600 text-emerald-800 bg-white'
                          : 'border-transparent text-emerald-700 hover:bg-emerald-100'}`}>
            {t.label}
          </button>
        ))}
      </div>
      {/* Body */}
      <div className="p-3 bg-white">
        {tab === 'en' ? (
          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold text-emerald-700">🇬🇧 Type English → get Norwegian</label>
            <textarea className="textarea text-sm min-h-[70px]"
              placeholder="Type anything in English…"
              value={composeInput} onChange={e => setComposeInput(e.target.value)} />
            <button className="btn btn-green btn-sm self-start"
              onClick={async () => {
                if (!composeInput.trim()) return
                setComposeResult({ text: '⏳ Translating…', api: '' })
                try {
                  const r = await translate(composeInput, 'en', 'no')
                  setComposeResult(r)
                } catch(e) { setComposeResult({ text: '❌ ' + e.message, api: '' }) }
              }}>
              🔄 Translate to Norwegian
            </button>
            {composeResult && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-2.5 text-sm text-emerald-800">
                {composeResult.text}
                {composeResult.api && <span className="text-xs text-slate-400 ml-2">via {composeResult.api}</span>}
              </div>
            )}
          </div>
        ) : (
          (() => {
            const src = tab==='q' ? q.q : tab==='my' ? myAnswer : q.a
            const key = tab
            if (!src) return <p className="text-slate-400 text-sm">Write your answer first.</p>
            return (
              <div className="grid md:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">🇳🇴 Norwegian</label>
                  <div className="bg-slate-50 rounded-lg p-2.5 text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">{src}</div>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">🇬🇧 English</label>
                  {loading[key]
                    ? <div className="bg-slate-50 rounded-lg p-2.5 text-sm text-slate-400 italic">⏳ Translating…</div>
                    : results[key]
                      ? <div className="bg-emerald-50 rounded-lg p-2.5 text-sm text-emerald-800 leading-relaxed italic whitespace-pre-wrap">
                          {results[key].text}
                          <span className="text-xs text-slate-400 ml-2 not-italic">via {results[key].api} · free</span>
                        </div>
                      : <button className="btn btn-green btn-sm" onClick={() => doTranslate(key, src)}>Translate</button>
                  }
                </div>
              </div>
            )
          })()
        )}
      </div>
    </div>
  )
}

// ── Pronunciation panel ──────────────────────────────────────────────────────
function PronPanel({ q, myAnswer }) {
  const [recording, setRecording] = useState(false)
  const [status, setStatus] = useState('Click ⏺ Start Recording, then speak in Norwegian')
  const [result, setResult] = useState(null)
  const [audioUrl, setAudioUrl] = useState(null)
  const stateRef = useRef({})

  async function startRec() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    let stream
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }) }
    catch { setStatus('❌ Microphone access denied.'); return }

    stateRef.current = { chunks:[], transcript:'', hasSR:!!SR }
    const mr = new MediaRecorder(stream, {
      mimeType: MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : 'audio/ogg'
    })
    stateRef.current.mr = mr
    stateRef.current.stream = stream

    mr.ondataavailable = e => { if(e.data.size>0) stateRef.current.chunks.push(e.data) }
    mr.onstop = () => {
      stream.getTracks().forEach(t=>t.stop())
      const blob = new Blob(stateRef.current.chunks, { type: mr.mimeType })
      setAudioUrl(URL.createObjectURL(blob))
      stateRef.current._audioReady = true
      tryShowResult()
    }
    mr.start(100)

    if (SR) {
      const rec = new SR()
      rec.lang='nb-NO'; rec.continuous=true; rec.interimResults=true
      stateRef.current.rec = rec
      rec.onresult = e => {
        let fin='', interim=''
        for(let i=e.resultIndex;i<e.results.length;i++){
          const t=e.results[i][0].transcript
          if(e.results[i].isFinal) fin+=t+' '; else interim+=t
        }
        stateRef.current.transcript += fin
        setStatus('🔴 ' + (stateRef.current.transcript + interim).trim() + '…')
      }
      rec.onend = () => { stateRef.current._recEnded=true; tryShowResult() }
      rec.onerror = e => { if(e.error!=='no-speech') setStatus('⚠️ ' + e.error) }
      rec.start()
    }
    setRecording(true)
    setResult(null)
    setStatus('🔴 Recording… speak your answer in Norwegian')
  }

  function tryShowResult() {
    const p = stateRef.current
    if (!p._audioReady) return
    if (p.hasSR && !p._recEnded) return
    if (p.transcript) showResult(p.transcript)
    else setStatus('⚠️ No speech detected. Try speaking closer to the mic.')
  }

  function stopRec() {
    const p = stateRef.current
    if (p.mr?.state !== 'inactive') p.mr.stop()
    setTimeout(() => { try { p.rec?.stop() } catch {} }, 300)
    setRecording(false)
    setStatus('⏳ Processing…')
  }

  function showResult(spoken) {
    const ref = (myAnswer?.trim() || q.a || '').toLowerCase()
    const clean = w => w.replace(/[.,!?;:«»""'']/g,'').trim()
    const refWords   = ref.split(/\s+/).filter(Boolean).map(clean).filter(Boolean)
    const spokenWords = spoken.trim().toLowerCase().split(/\s+/).filter(Boolean).map(clean).filter(Boolean)

    const matchedRef = new Set(), matchedSpk = new Set()
    spokenWords.forEach((sw,si) => {
      const idx = refWords.findIndex((rw,ri)=>!matchedRef.has(ri)&&wordSim(sw,rw)>=0.8)
      if(idx>=0){matchedRef.add(idx);matchedSpk.add(si)}
    })

    const score = refWords.length ? Math.round(matchedRef.size/refWords.length*100) : 0
    const missed = refWords.filter((_,i)=>!matchedRef.has(i))
    setStatus('✅ Analysis complete!')
    setResult({ score, spoken, refWords, spokenWords, matchedRef, matchedSpk, missed })
  }

  const scoreColor = result
    ? (result.score>=80 ? '#16a34a' : result.score>=55 ? '#d97706' : '#dc2626')
    : '#2563eb'

  return (
    <div className="mt-3 bg-violet-50 border border-violet-200 rounded-xl p-4">
      <h4 className="text-sm font-bold text-violet-700 mb-3">
        🎤 Pronunciation Check <span className="font-normal text-violet-500">(free · no API key)</span>
      </h4>
      <div className="flex gap-2 flex-wrap mb-3">
        {!recording
          ? <button className="btn btn-green" onClick={startRec}>⏺ Start Recording</button>
          : <button className="btn btn-danger" onClick={stopRec}>⏹ Stop &amp; Analyse</button>
        }
        <button className="btn btn-ghost" onClick={() => speak(myAnswer || q.a || q.q)}>
          🔊 Hear Pronunciation
        </button>
      </div>
      <div className="text-sm text-slate-500 mb-2">{status}</div>
      {audioUrl && (
        <audio controls src={audioUrl} className="w-full rounded-lg mb-3" />
      )}
      {result && (
        <div className="bg-white rounded-xl p-3 border border-violet-100">
          <div className="flex items-center gap-3 mb-3">
            <span className="font-['Fraunces'] text-3xl font-bold" style={{color:scoreColor}}>{result.score}%</span>
            <div className="flex-1">
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div className="h-full rounded-full transition-all" style={{width:`${result.score}%`,background:scoreColor}} />
              </div>
              <div className="text-xs text-slate-400 mt-1">{result.matchedRef.size} of {result.refWords.length} words recognised</div>
            </div>
          </div>
          <div className="text-xs bg-slate-50 rounded-lg p-2 mb-2 text-slate-600">
            <strong>You said:</strong> {result.spoken}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {result.refWords.map((w,i) => (
              <span key={i} className={`text-xs px-2 py-0.5 rounded-full font-medium ${result.matchedRef.has(i) ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-700'}`}>
                {result.matchedRef.has(i) ? '✅' : '❌'} {w}
              </span>
            ))}
            {result.spokenWords.map((w,i) => !result.matchedSpk.has(i) && (
              <span key={'e'+i} className="text-xs px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 font-medium">🔸 {w}</span>
            ))}
          </div>
          {result.missed.length>0 && (
            <div className="mt-2 text-xs text-red-600 bg-red-50 rounded-lg p-2">
              <strong>Missed:</strong> {result.missed.join(', ')}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// ── Main QuestionCard ────────────────────────────────────────────────────────
export default function QuestionCard({ q, opts = {} }) {
  const { answers, status, reviewMarked, favourites, setAnswer, setStatus, toggleReview, toggleFavourite } = useAppStore()
  const { writeCloud } = useAuthStore()

  const [showTrans, setShowTrans]     = useState(false)
  const [showPron, setShowPron]       = useState(false)
  const [showSample, setShowSample]   = useState(false)
  const [localAnswer, setLocalAnswer] = useState(answers[q.id] || '')
  const autoSaveRef = useRef(null)

  // Sync local answer if cloud data loads after initial render
  useEffect(() => {
    if (answers[q.id] !== undefined && answers[q.id] !== localAnswer) {
      setLocalAnswer(answers[q.id])
    }
  }, [answers[q.id]])

  const qStatus = status[q.id] || 'new'
  const inReview = !!reviewMarked[q.id]
  const isFavourite = !!favourites[q.id]
  const catColors = CAT_COLORS[q.cat] || { bg:'#f1f5f9', text:'#334155' }

  function onAnswerChange(text) {
    setLocalAnswer(text)
    clearTimeout(autoSaveRef.current)
    autoSaveRef.current = setTimeout(() => {
      setAnswer(q.id, text)
      writeCloud()
    }, 1500)
  }

  async function saveNow() {
    setAnswer(q.id, localAnswer)
    try {
      await writeCloud()
      showToast('💾 Saved!')
    } catch {
      showToast('⚠️ Saved locally — cloud sync failed')
    }
  }

  return (
    <div className="card border border-gray-100">
      {/* Header */}
      <div className="flex items-start gap-2 mb-3 flex-wrap">
        <CatBadge cat={q.cat} label={`${q.cat.replace('-',' ')}`} />
        {q.examType && (
          <span className="badge bg-slate-100 text-slate-600">{EXAM_LABELS[q.examType]}</span>
        )}
        <span className="text-xs text-slate-400 font-mono">#{q.id}</span>
        <button
          onClick={() => { toggleFavourite(q.id); writeCloud() }}
          title={isFavourite ? 'Remove from Favourites' : 'Add to Favourites'}
          className="ml-auto bg-transparent border-0 text-xl leading-none cursor-pointer p-0">
          {isFavourite ? '⭐' : '☆'}
        </button>
      </div>

      <p className="font-['Fraunces'] text-base leading-relaxed text-slate-800 mb-3">{q.q}</p>

      {/* Status row */}
      <div className="flex gap-2 flex-wrap mb-3">
        <span className="text-xs text-slate-400 self-center">Status:</span>
        {['new','learning','done'].map(st => (
          <button key={st}
            onClick={() => { setStatus(q.id, st); writeCloud() }}
            className={`status-btn ${qStatus === st ? `active-${st}` : ''}`}>
            {st === 'new' ? '🆕 New' : st === 'learning' ? '📖 Learning' : '✅ Done'}
          </button>
        ))}
      </div>

      {/* Answer textarea */}
      <textarea className="textarea"
        placeholder="Write your answer in Norwegian…"
        value={localAnswer}
        onChange={e => onAnswerChange(e.target.value)} />

      {/* Action row — always immediately below textarea, nothing between */}
      <div className="flex flex-wrap gap-2 mt-3">
        <button className="btn btn-primary" onClick={saveNow}>💾 Save</button>
        <button className="btn btn-ghost" onClick={() => setShowTrans(s => !s)}>
          🌐 {showTrans ? 'Hide' : 'Translate'}
        </button>
        <button className="btn btn-ghost" onClick={() => speak(q.q)}>🔊 Question</button>
        <button className="btn btn-ghost" onClick={() => speak(localAnswer || q.a || '')}>🔊 Answer</button>
        <button className="btn btn-green" onClick={() => setShowPron(s => !s)}>
          🎤 {showPron ? 'Hide' : 'Pronunciation'}
        </button>
        <button
          onClick={() => { toggleReview(q.id); writeCloud() }}
          className={`btn ${inReview ? 'btn-amber' : 'btn-gray'}`}>
          🔖 {inReview ? 'In Review' : 'Add to Review'}
        </button>
      </div>

      {/* Sample answer — below action row so it never overlaps buttons */}
      {q.a && (
        <div className="mt-3 border border-slate-200 rounded-xl">
          <button onClick={() => setShowSample(s => !s)}
            className="flex items-center gap-2 w-full px-3 py-2.5 bg-slate-50 hover:bg-slate-100
                       text-sm font-medium text-slate-600 cursor-pointer border-0 rounded-xl text-left transition-colors">
            <span>📖 PDF Sample Answer</span>
            <span className="ml-auto text-slate-400">{showSample ? '▲' : '▼'}</span>
          </button>
          {showSample && (
            <div className="px-3 pb-3 pt-1 text-sm text-slate-700 leading-relaxed border-t border-slate-200">
              {q.a}
            </div>
          )}
        </div>
      )}

      {showTrans && <TransPanel q={q} myAnswer={localAnswer} />}
      {showPron  && <PronPanel  q={q} myAnswer={localAnswer} />}
    </div>
  )
}
