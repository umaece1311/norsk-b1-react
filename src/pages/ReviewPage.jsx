import { useAppStore } from '../store/useAppStore'
import { useAuthStore } from '../store/useAuthStore'
import QuestionCard from '../components/QuestionCard'

export default function ReviewPage() {
  const { allQuestions, reviewMarked, toggleReview } = useAppStore()
  const { writeCloud } = useAuthStore()
  const qs = allQuestions().filter(q => reviewMarked[q.id])

  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
        <h2 className="text-2xl font-['Fraunces'] font-bold text-slate-800">🔄 Weekly Review</h2>
        {qs.length > 0 && (
          <button className="btn btn-gray btn-sm"
            onClick={() => {
              if (confirm('Clear all review marks?')) {
                qs.forEach(q => toggleReview(q.id))
                writeCloud()
              }
            }}>
            Clear All
          </button>
        )}
      </div>

      {qs.length === 0 ? (
        <div className="card text-center py-12 text-slate-400">
          <div className="text-4xl mb-2">🔖</div>
          <p className="font-semibold">No questions marked for review yet.</p>
          <p className="text-sm mt-1">Click "Add to Review" on any question card.</p>
        </div>
      ) : (
        <>
          <p className="text-sm text-slate-500 mb-4">{qs.length} question{qs.length!==1?'s':''} marked for review</p>
          {qs.map(q => <QuestionCard key={q.id} q={q} />)}
        </>
      )}
    </div>
  )
}
