import { useState, useEffect } from 'react'
import { useAppStore } from '../store/useAppStore'
import { useAuthStore } from '../store/useAuthStore'
import QuestionCard from '../components/QuestionCard'
import { speakQueue } from '../lib/tts'
import { downloadQAPdf } from '../lib/pdf'

export default function FavouritesPage() {
  const { allQuestions, favourites, answers, toggleFavourite } = useAppStore()
  const { writeCloud } = useAuthStore()
  const qs = allQuestions().filter(q => favourites[q.id])

  const [playing, setPlaying] = useState(false)
  const [playingIdx, setPlayingIdx] = useState(-1)
  const [controller, setController] = useState(null)

  useEffect(() => () => controller?.stop(), [controller])

  function playAll() {
    const texts = qs.flatMap(q => [q.q, answers[q.id] || q.a || ''])
    const ctrl = speakQueue(texts, {
      onIndex: (i) => setPlayingIdx(Math.floor(i / 2)),
      onDone: () => { setPlaying(false); setPlayingIdx(-1) },
    })
    setController(ctrl)
    setPlaying(true)
  }

  function stopPlaying() {
    controller?.stop()
    setPlaying(false)
    setPlayingIdx(-1)
  }

  function downloadPdf() {
    downloadQAPdf(
      qs.map(q => ({ q: q.q, a: answers[q.id] || q.a || '' })),
      { title: '⭐ Norsk B1 — Favourites', filename: 'norsk-b1-favourites.pdf' }
    )
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
        <h2 className="text-2xl font-['Fraunces'] font-bold text-slate-800">⭐ Favourites</h2>
        {qs.length > 0 && (
          <div className="flex gap-2 flex-wrap">
            {playing
              ? <button className="btn btn-danger btn-sm" onClick={stopPlaying}>⏹ Stop</button>
              : <button className="btn btn-green btn-sm" onClick={playAll}>▶ Play All</button>
            }
            <button className="btn btn-ghost btn-sm" onClick={downloadPdf}>⬇ Download PDF</button>
            <button className="btn btn-gray btn-sm"
              onClick={() => {
                if (confirm('Remove all favourites?')) {
                  qs.forEach(q => toggleFavourite(q.id))
                  writeCloud()
                }
              }}>
              Clear All
            </button>
          </div>
        )}
      </div>

      {qs.length === 0 ? (
        <div className="card text-center py-12 text-slate-400">
          <div className="text-4xl mb-2">⭐</div>
          <p className="font-semibold">No favourite questions yet.</p>
          <p className="text-sm mt-1">Click the ☆ star on any question card to add it here.</p>
        </div>
      ) : (
        <>
          <p className="text-sm text-slate-500 mb-4">{qs.length} favourite question{qs.length!==1?'s':''}</p>
          {qs.map((q, i) => (
            <div key={q.id} className={playingIdx === i ? 'ring-2 ring-emerald-400 rounded-2xl' : ''}>
              <QuestionCard q={q} />
            </div>
          ))}
        </>
      )}
    </div>
  )
}
