import { useAppStore } from '../store/useAppStore'
import { CATS } from '../data/questions'
import { CAT_COLORS } from '../lib/utils'

export default function ProgressPage() {
  const { allQuestions, answers, status } = useAppStore()
  const qs = allQuestions()
  const total = qs.length
  const done  = qs.filter(q => answers[q.id]?.trim()).length
  const pct   = total ? Math.round(done/total*100) : 0

  const byStatus = {
    done:     qs.filter(q => (status[q.id]||'new')==='done').length,
    learning: qs.filter(q => (status[q.id]||'new')==='learning').length,
    new:      qs.filter(q => (status[q.id]||'new')==='new').length,
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h2 className="text-2xl font-['Fraunces'] font-bold text-slate-800 mb-4">📊 Progress</h2>

      {/* Overall */}
      <div className="card mb-4">
        <div className="flex items-center gap-4 mb-3">
          <div className="font-['Fraunces'] text-4xl font-bold text-blue-600">{pct}%</div>
          <div className="flex-1">
            <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
              <div className="h-full bg-blue-600 rounded-full transition-all" style={{width:`${pct}%`}} />
            </div>
            <div className="text-xs text-slate-400 mt-1">{done} of {total} questions answered</div>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3 text-center">
          {[
            { label:'✅ Done',     val: byStatus.done,     color:'text-emerald-600' },
            { label:'📖 Learning', val: byStatus.learning,  color:'text-blue-600' },
            { label:'🆕 New',     val: byStatus.new,       color:'text-amber-600' },
          ].map(s => (
            <div key={s.label} className="bg-slate-50 rounded-xl p-3">
              <div className={`text-2xl font-bold font-['Fraunces'] ${s.color}`}>{s.val}</div>
              <div className="text-xs text-slate-500 mt-0.5">{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* By category */}
      <h3 className="font-semibold text-slate-700 mb-3">By Category</h3>
      <div className="flex flex-col gap-2">
        {CATS.map(cat => {
          const catQs  = qs.filter(q => q.cat === cat.id)
          const catDone = catQs.filter(q => answers[q.id]?.trim()).length
          const catPct  = catQs.length ? Math.round(catDone/catQs.length*100) : 0
          const colors  = CAT_COLORS[cat.id] || { bg:'#f1f5f9', dot:'#94a3b8' }
          return (
            <div key={cat.id} className="card mb-0 flex items-center gap-3">
              <span className="text-lg">{cat.emoji}</span>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between text-sm font-medium text-slate-700 mb-1">
                  <span>{cat.label}</span>
                  <span className="text-slate-400">{catDone}/{catQs.length}</span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full rounded-full transition-all" style={{width:`${catPct}%`,background:colors.dot}} />
                </div>
              </div>
              <span className="text-sm font-bold text-slate-600 w-9 text-right">{catPct}%</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
