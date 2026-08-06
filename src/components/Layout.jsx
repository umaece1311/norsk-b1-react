import { useState } from 'react'
import { useAuthStore } from '../store/useAuthStore'
import { useAppStore } from '../store/useAppStore'
import { CATS } from '../data/questions'
import { CAT_COLORS } from '../lib/utils'

const NAV_ITEMS = [
  { tab: 'today',     label: 'Today',     icon: '📅' },
  { tab: 'questions', label: 'Questions', icon: '📚' },
  { tab: 'examguide', label: 'Exam Guide',icon: '🎓' },
  { tab: 'study',     label: 'Study',     icon: '🎓' },
  { tab: 'review',    label: 'Review',    icon: '🔄' },
  { tab: 'favourites',label: 'Favourites',icon: '⭐' },
  { tab: 'progress',  label: 'Progress',  icon: '📊' },
  { tab: 'vocab',     label: 'Vocabulary',icon: '📖' },
  { tab: 'add',       label: 'Add Q',     icon: '➕' },
]

const MOBILE_NAV = [
  { tab: 'today',     icon: '📅', label: 'Today' },
  { tab: 'questions', icon: '📚', label: 'Questions' },
  { tab: 'study',     icon: '🎓', label: 'Study' },
  { tab: 'vocab',     icon: '📖', label: 'Vocab' },
]

export default function Layout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [moreOpen, setMoreOpen] = useState(false)
  const { user, signIn, signOut, syncDot, isOwner } = useAuthStore()
  const { activeTab, setActiveTab, setFilter, activeCat, allQuestions, answers, timestamps, reviewMarked, favourites } = useAppStore()

  const qs = allQuestions()
  const total = qs.length
  const done  = qs.filter(q => answers[q.id]?.trim()).length
  const reviewCount = Object.values(reviewMarked).filter(Boolean).length
  const favouritesCount = Object.values(favourites).filter(Boolean).length

  const oneWeekAgo = new Date(Date.now() - 7*24*60*60*1000).toISOString()
  const streak = (() => {
    const days = new Set(Object.values(timestamps||{}).map(ts => new Date(ts).toDateString()))
    let s=0, d=new Date()
    while(days.has(d.toDateString())){s++;d.setDate(d.getDate()-1)}
    return s
  })()

  const syncColor = { idle:'#94a3b8', pending:'#f59e0b', ok:'#22c55e', err:'#ef4444' }[syncDot]

  function goTo(tab) {
    setActiveTab(tab)
    setSidebarOpen(false)
    setMoreOpen(false)
  }

  return (
    <div className="flex flex-col min-h-screen">
      {/* ── Topbar ── */}
      <header className="bg-[#1a2235] text-white sticky top-0 z-[200] min-h-[52px] flex items-center gap-2.5 px-4">
        <button onClick={() => setSidebarOpen(o => !o)}
          className="md:hidden bg-transparent border-0 text-white text-2xl p-1 rounded cursor-pointer min-w-[44px] min-h-[44px] flex items-center justify-center">
          ☰
        </button>
        <div className="font-['Fraunces'] font-bold text-base whitespace-nowrap shrink-0">
          🇳🇴 Norsk B1 Tracker
        </div>
        <div className="hidden md:flex gap-1.5 flex-wrap items-center flex-1">
          <span className="chip">{total} questions</span>
          <span className="chip">{done} done</span>
          <span className="chip">{streak} day streak</span>
        </div>
        <div className="ml-auto flex items-center gap-2 shrink-0">
          <span className="hidden sm:flex text-xs font-bold px-2 py-1 rounded-full border border-emerald-300/50 bg-emerald-900/30 text-emerald-300 whitespace-nowrap">
            🌐 Translate · 🎤 Record — FREE
          </span>
          <span title={syncDot === 'ok' ? 'Synced' : syncDot}
            style={{background: syncColor}}
            className="w-2.5 h-2.5 rounded-full shrink-0 transition-colors duration-300" />
        </div>
      </header>

      <div className="flex flex-1 min-h-0">
        {/* ── Sidebar backdrop (mobile) ── */}
        {sidebarOpen && (
          <div className="fixed inset-0 bg-black/45 z-[299] md:hidden" onClick={() => setSidebarOpen(false)} />
        )}

        {/* ── Sidebar ── */}
        <aside className={`
          fixed top-0 left-0 h-full w-60 bg-white border-r border-gray-200 flex flex-col z-[300]
          transition-transform duration-300 ease-in-out overflow-y-auto pt-4 pb-6 px-3
          md:sticky md:top-[52px] md:h-[calc(100vh-52px)] md:translate-x-0
          ${sidebarOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'}
        `}>
          {/* Auth button */}
          <div className="bg-[#1a2235] rounded-xl p-2.5 mb-3 flex items-center gap-2">
            <span style={{background: syncColor}} className="w-2 h-2 rounded-full shrink-0 transition-colors" />
            {user ? (
              <button onClick={signOut}
                className="flex-1 flex items-center gap-2 bg-transparent border-0 text-left cursor-pointer">
                {user.photoURL && <img src={user.photoURL} className="w-6 h-6 rounded-full" alt="" />}
                <span className="text-xs text-emerald-300 font-semibold truncate">
                  {user.displayName?.split(' ')[0]} · Sign out
                </span>
              </button>
            ) : (
              <button onClick={signIn}
                className="flex-1 bg-blue-600 text-white border-0 rounded-lg px-2.5 py-1.5 text-xs font-semibold cursor-pointer text-left">
                ☁ Sign in to sync
              </button>
            )}
          </div>

          <div className="section-label">Navigation</div>

          {NAV_ITEMS.map(n => (
            <button key={n.tab}
              onClick={() => goTo(n.tab)}
              className={`nav-btn ${activeTab === n.tab ? 'active' : ''}`}>
              {n.icon} {n.label}
              {n.tab === 'questions' && <span className="ml-auto text-[0.68rem] font-bold px-1.5 py-0.5 rounded-full bg-black/10">{total}</span>}
              {n.tab === 'review' && reviewCount > 0 && <span className="ml-auto text-[0.68rem] font-bold px-1.5 py-0.5 rounded-full bg-black/10">{reviewCount}</span>}
              {n.tab === 'favourites' && favouritesCount > 0 && <span className="ml-auto text-[0.68rem] font-bold px-1.5 py-0.5 rounded-full bg-black/10">{favouritesCount}</span>}
            </button>
          ))}
          {isOwner && (
            <button onClick={() => goTo('admin')}
              className={`nav-btn mt-2 border-t border-gray-100 pt-2 ${activeTab === 'admin' ? 'active' : ''}`}>
              🔒 Access Manager
            </button>
          )}

          <div className="section-label">Categories</div>

          <button onClick={() => { setFilter('activeCat','all'); goTo('questions') }}
            className={`cat-btn ${activeCat === 'all' ? 'active' : ''}`}>
            <span className="w-2 h-2 rounded-full bg-slate-400 shrink-0" />
            All
            <span className="ml-auto text-[0.68rem] text-slate-400 font-semibold">{total}</span>
          </button>
          {CATS.map(cat => {
            const count = qs.filter(q => q.cat === cat.id).length
            const color = CAT_COLORS[cat.id]?.dot || '#94a3b8'
            return (
              <button key={cat.id}
                onClick={() => { setFilter('activeCat', cat.id); goTo('questions') }}
                className={`cat-btn ${activeCat === cat.id ? 'active' : ''}`}>
                <span className="w-2 h-2 rounded-full shrink-0" style={{background: color}} />
                {cat.emoji} {cat.label}
                <span className="ml-auto text-[0.68rem] text-slate-400 font-semibold">{count}</span>
              </button>
            )
          })}
        </aside>

        {/* ── Main content ── */}
        <main className="flex-1 min-w-0 p-4 md:p-5 pb-24 md:pb-6 overflow-y-auto">
          {children}
        </main>
      </div>

      {/* ── Mobile bottom nav ── */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-[150]
                      pb-safe shadow-[0_-2px_12px_rgba(0,0,0,0.08)]">
        <div className="flex justify-around">
          {MOBILE_NAV.map(n => (
            <button key={n.tab} onClick={() => goTo(n.tab)}
              className={`flex flex-col items-center justify-center gap-0.5 flex-1 py-2 min-h-[56px]
                          bg-transparent border-0 cursor-pointer text-[0.6rem] font-semibold transition-colors
                          ${activeTab === n.tab ? 'text-blue-600' : 'text-slate-400'}`}>
              <span className="text-xl leading-none">{n.icon}</span>
              <span>{n.label}</span>
            </button>
          ))}
          <button onClick={() => setMoreOpen(o => !o)}
            className={`flex flex-col items-center justify-center gap-0.5 flex-1 py-2 min-h-[56px]
                        bg-transparent border-0 cursor-pointer text-[0.6rem] font-semibold transition-colors
                        ${moreOpen ? 'text-blue-600' : 'text-slate-400'}`}>
            <span className="text-xl leading-none">⋯</span>
            <span>More</span>
          </button>
        </div>
      </nav>

      {/* ── More drawer ── */}
      {moreOpen && <>
        <div className="fixed inset-0 bg-black/40 z-[398] md:hidden" onClick={() => setMoreOpen(false)} />
        <div className="fixed bottom-0 left-0 right-0 bg-white rounded-t-2xl z-[399] md:hidden
                        shadow-[0_-4px_24px_rgba(0,0,0,0.12)] pb-safe">
          <div className="w-9 h-1 bg-gray-200 rounded mx-auto mt-3 mb-3" />
          <div className="px-4 pb-4 flex flex-col gap-1">
            {[
              {tab:'review',    label: reviewCount > 0 ? `🔄 Weekly Review (${reviewCount})` : '🔄 Weekly Review'},
              {tab:'favourites',label: favouritesCount > 0 ? `⭐ Favourites (${favouritesCount})` : '⭐ Favourites'},
              {tab:'progress',  label:'📊 Progress'},
              {tab:'examguide', label:'🎓 Exam Guide'},
              {tab:'add',       label:'➕ Add Question'},
              ...(isOwner ? [{tab:'admin', label:'🔒 Access Manager'}] : []),
            ].map(n => (
              <button key={n.tab} onClick={() => goTo(n.tab)}
                className={`flex items-center gap-3 w-full bg-transparent border-0 rounded-xl px-3 py-3.5
                            text-sm font-medium cursor-pointer text-left min-h-[48px] transition-colors
                            hover:bg-slate-50 ${activeTab === n.tab ? 'text-blue-600 font-semibold' : 'text-gray-700'}`}>
                {n.label}
              </button>
            ))}
          </div>
        </div>
      </>}
    </div>
  )
}
