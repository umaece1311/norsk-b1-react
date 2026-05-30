import { useState, useEffect, useRef } from 'react'
import { formatTime } from '../lib/utils'

const EXAM_PARTS = [
  {
    key: 'A',
    title: 'Oppgave A — Describe & Tell',
    time: 150,
    color: 'blue',
    desc: 'You describe a picture or tell about yourself and your daily life.',
    tips: [
      'Use present tense to describe what you see',
      'Include location words: til venstre, i bakgrunnen',
      'Describe people, actions, settings',
      'Aim for 4–6 sentences, ~2 min',
    ],
    example: 'På bildet ser jeg en mann og en kvinne. De sitter på en kafé og drikker kaffe. I bakgrunnen er det mange mennesker.',
  },
  {
    key: 'B',
    title: 'Oppgave B — Discussion',
    time: 360,
    color: 'violet',
    desc: 'You discuss a topic with the examiner. Show you can argue and explain.',
    tips: [
      'Use connectors: fordi, men, dessuten, for eksempel',
      'Give your opinion: Jeg mener at… / Jeg synes at…',
      'Ask back: Hva synes du om det?',
      'Use past + present + future tenses',
    ],
    example: 'Jeg mener at klimaendringer er et viktig problem. Fordi vi bruker for mye fossilt drivstoff. Dessuten produserer vi for mye avfall.',
  },
  {
    key: 'C',
    title: 'Oppgave C — Opinion / Argument',
    time: 240,
    color: 'emerald',
    desc: 'You give your opinion on a statement or picture and support it with arguments.',
    tips: [
      'Start with a clear position: Jeg er enig / uenig fordi…',
      'Give 2–3 supporting arguments',
      'Use: Jeg tror at… / Et eksempel er…',
      'Conclude: Alt i alt mener jeg at…',
    ],
    example: 'Jeg er enig i at teknologi gjør livet enklere. Et eksempel er at vi kan jobbe hjemmefra. Men vi bør også møtes ansikt til ansikt.',
  },
]

function Timer({ seconds }) {
  const [remaining, setRemaining] = useState(seconds)
  const [running, setRunning] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    if (running) {
      ref.current = setInterval(() => {
        setRemaining(r => { if (r <= 1) { setRunning(false); clearInterval(ref.current); return 0 } return r-1 })
      }, 1000)
    } else clearInterval(ref.current)
    return () => clearInterval(ref.current)
  }, [running])

  const pct = Math.round((remaining / seconds) * 100)
  const color = remaining > seconds*0.5 ? '#2563eb' : remaining > seconds*0.2 ? '#d97706' : '#dc2626'

  return (
    <div className="flex items-center gap-3 mt-4 p-3 bg-slate-50 rounded-xl">
      <span className="font-['Fraunces'] text-2xl font-bold" style={{color}}>{formatTime(remaining)}</span>
      <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
        <div className="h-full rounded-full transition-all" style={{width:`${pct}%`, background:color}} />
      </div>
      <div className="flex gap-2">
        <button className="btn btn-primary btn-sm" onClick={() => setRunning(r => !r)}>
          {running ? '⏸' : '▶'}
        </button>
        <button className="btn btn-gray btn-sm" onClick={() => { setRunning(false); setRemaining(seconds) }}>↺</button>
      </div>
    </div>
  )
}

export default function ExamGuidePage() {
  return (
    <div className="max-w-2xl mx-auto">
      <h2 className="text-2xl font-['Fraunces'] font-bold text-slate-800 mb-1">🎓 Exam Guide</h2>
      <p className="text-sm text-slate-500 mb-6">Norsk B1 oral exam — 3 parts with practice timers</p>

      <div className="flex flex-col gap-5">
        {EXAM_PARTS.map(part => (
          <div key={part.key} className="card border border-gray-100">
            <div className="flex items-start gap-3 mb-3">
              <span className={`text-sm font-bold px-3 py-1 rounded-full bg-${part.color}-100 text-${part.color}-700`}>
                Type {part.key}
              </span>
              <div>
                <h3 className="font-['Fraunces'] font-bold text-slate-800">{part.title}</h3>
                <p className="text-sm text-slate-500 mt-0.5">{part.desc}</p>
              </div>
            </div>

            <div className="bg-slate-50 rounded-xl p-3 mb-3">
              <div className="text-xs font-bold text-slate-500 uppercase mb-2">💡 Tips</div>
              <ul className="flex flex-col gap-1">
                {part.tips.map((t,i) => (
                  <li key={i} className="text-sm text-slate-700 flex gap-2">
                    <span className="text-blue-400">•</span> {t}
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 mb-3">
              <div className="text-xs font-bold text-emerald-600 uppercase mb-1">📝 Example</div>
              <p className="text-sm text-slate-700 italic leading-relaxed">{part.example}</p>
            </div>

            <Timer seconds={part.time} />
          </div>
        ))}
      </div>
    </div>
  )
}
