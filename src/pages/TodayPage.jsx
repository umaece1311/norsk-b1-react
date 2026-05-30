import { useMemo } from 'react'
import { useAppStore } from '../store/useAppStore'
import QuestionCard from '../components/QuestionCard'
import { isDayOff, todayKey } from '../lib/utils'

const DAY_NAMES = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat']
const MONTH_NAMES = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

function formatDate(d) {
  return `${DAY_NAMES[d.getDay()]} ${d.getDate()} ${MONTH_NAMES[d.getMonth()]}`
}

function WeekTracker({ answers, timestamps }) {
  const today = new Date()
  const days = Array.from({length:7}, (_,i) => {
    const d = new Date(today)
    d.setDate(today.getDate() - today.getDay() + i + 1) // Mon–Sun
    return d
  })

  return (
    <div className="card mb-4">
      <h3 className="font-['Fraunces'] text-base font-bold text-slate-800 mb-1">📅 This Week's Goal Tracker</h3>
      <p className="text-xs text-slate-500 mb-3">
        📝 Weekdays (Tue–Fri): Learn 1 Q/day &nbsp;·&nbsp; 📅 Weekend: Revision &nbsp;·&nbsp; 😴 Mon: Rest
      </p>
      <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
        {days.map(d => {
          const dow = d.getDay()
          const dayKey = d.toDateString()
          const isToday = d.toDateString() === today.toDateString()
          const isFuture = d > today
          const isOff = isDayOff(dow)
          const answered = Object.entries(timestamps||{}).some(
            ([_,ts]) => new Date(ts).toDateString() === dayKey && answers[_]?.trim()
          )

          let icon='', status='', bg=''
          if (isFuture)       { icon='⏳'; status='Upcoming';     bg='bg-slate-50 border-slate-200' }
          else if (isOff)     { icon=dow===1?'😴':'📅'; status=dow===1?'Rest day':'Revision'; bg='bg-amber-50 border-amber-200' }
          else if (answered)  { icon='✅'; status='Done!';         bg='bg-emerald-50 border-emerald-200' }
          else                { icon='❌'; status='Missed';        bg='bg-red-50 border-red-200' }

          return (
            <div key={dayKey} className={`border rounded-xl p-2 text-center text-xs transition-all
                                          ${bg} ${isToday ? 'ring-2 ring-blue-500' : ''}`}>
              <div className="font-semibold text-slate-500 mb-1">{formatDate(d)}</div>
              <div className="text-xl mb-0.5">{icon}</div>
              <div className="font-semibold text-slate-700">{status}</div>
              {isToday && <div className="mt-0.5 text-[0.6rem] bg-blue-600 text-white rounded-full px-1.5 py-0.5 inline-block">TODAY</div>}
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default function TodayPage() {
  const { allQuestions, todayIds, todayDate, setTodayIds, answers, status, timestamps, setActiveTab } = useAppStore()
  const qs = allQuestions()

  // Get or create today's questions
  const todayQs = useMemo(() => {
    const today = todayKey()
    if (todayDate === today && todayIds.length) {
      return todayIds.map(id => qs.find(q=>q.id===id)).filter(Boolean)
    }
    // Pick 5 random questions weighted toward 'new' and 'learning'
    const pool = qs.filter(q => status[q.id] !== 'done')
    const pick = pool.length >= 5 ? pool.sort(()=>Math.random()-0.5).slice(0,5) : pool
    const ids = pick.map(q=>q.id)
    setTodayIds(ids, today)
    return pick
  }, [todayDate])

  const done  = qs.filter(q=>answers[q.id]?.trim()).length
  const total = qs.length
  const pct   = total ? Math.round(done/total*100) : 0

  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
        <div>
          <h2 className="text-2xl font-['Fraunces'] font-bold text-slate-800">Today's Practice</h2>
          <div className="text-sm text-slate-400">{new Date().toLocaleDateString('en-GB',{weekday:'long',year:'numeric',month:'long',day:'numeric'})}</div>
        </div>
        <button className="btn btn-primary"
          onClick={() => { setTodayIds([], ''); useAppStore.getState().setTodayIds([],'')}}>
          🔀 New Questions
        </button>
      </div>

      <WeekTracker answers={answers} timestamps={timestamps} />

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 mb-4">
        {[
          { label: 'Answered ✅', val: done },
          { label: 'Remaining', val: total - done },
          { label: 'Progress', val: pct + '%' },
        ].map(s => (
          <div key={s.label} className="card text-center mb-0">
            <div className="font-['Fraunces'] text-3xl font-bold text-blue-600">{s.val}</div>
            <div className="text-xs text-slate-400 mt-1">{s.label}</div>
            {s.label === 'Progress' && (
              <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden mt-2">
                <div className="h-full bg-blue-600 rounded-full transition-all" style={{width:`${pct}%`}} />
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Today's questions */}
      {todayQs.length === 0 ? (
        <div className="card text-center py-10 text-slate-400">
          <div className="text-4xl mb-2">🎉</div>
          <p className="font-semibold">All questions answered!</p>
          <button className="btn btn-primary mt-4" onClick={() => setActiveTab('questions')}>
            Browse All Questions
          </button>
        </div>
      ) : (
        todayQs.map(q => <QuestionCard key={q.id} q={q} opts={{ showTimer: true }} />)
      )}
    </div>
  )
}
