import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { BASE_QS } from '../data/questions'

const STORAGE_KEY = 'norsk-b1-state'

export const useAppStore = create(
  persist(
    (set, get) => ({
      // ── User progress ──────────────────────────────────────────────
      answers:      {},   // id → string
      status:       {},   // id → 'new'|'learning'|'done'
      timestamps:   {},   // id → ISO string
      reviewMarked: {},   // id → true
      favourites:   {},   // id → true
      customQs:     [],
      vocab:        {},
      hiddenQBIds:  [],

      // ── Today practice ─────────────────────────────────────────────
      todayIds:  [],
      todayDate: '',

      // ── UI filters ─────────────────────────────────────────────────
      activeCat:        'all',
      activeExamType:   'all',
      activeStatus:     'all',
      activeTab:        'today',

      // ── API key (not persisted — stored separately) ─────────────────
      apiKey: '',

      // ── Derived ────────────────────────────────────────────────────
      allQuestions: () => [...BASE_QS, ...(get().customQs || [])],

      // ── Actions ────────────────────────────────────────────────────
      setAnswer: (id, text) => set(s => ({
        answers:    { ...s.answers,    [id]: text },
        timestamps: { ...s.timestamps, [id]: new Date().toISOString() },
        status:     text.trim() && s.status[id] !== 'done'
                      ? { ...s.status, [id]: 'done' }
                      : s.status,
      })),

      setStatus: (id, st) => set(s => ({
        status:     { ...s.status,     [id]: st },
        timestamps: { ...s.timestamps, [id]: new Date().toISOString() },
      })),

      toggleReview: (id) => set(s => {
        const next = { ...s.reviewMarked }
        if (next[id]) delete next[id]
        else next[id] = true
        return { reviewMarked: next }
      }),

      toggleFavourite: (id) => set(s => {
        const next = { ...s.favourites }
        if (next[id]) delete next[id]
        else next[id] = true
        return { favourites: next }
      }),

      addCustomQ: (q) => set(s => {
        const maxId = Math.max(...s.allQuestions().map(x => x.id), 0)
        return { customQs: [...(s.customQs || []), { ...q, id: maxId + 1 }] }
      }),

      updateCustomQ: (id, data) => set(s => ({
        customQs: (s.customQs || []).map(q => q.id === id ? { ...q, ...data } : q),
      })),

      deleteCustomQ: (id) => set(s => ({
        customQs: (s.customQs || []).filter(q => q.id !== id),
      })),

      setTodayIds: (ids, date) => set({ todayIds: ids, todayDate: date }),

      setFilter: (key, val) => set({ [key]: val }),

      setActiveTab: (tab) => set({ activeTab: tab }),

      setApiKey: (key) => {
        localStorage.setItem('norsk-b1-apikey', key)
        set({ apiKey: key })
      },

      loadApiKey: () => {
        const key = localStorage.getItem('norsk-b1-apikey') || ''
        set({ apiKey: key })
      },

      mergeCloudState: (remote) => set(s => {
        const local = ['activeCat','activeExamType','activeStatus','apiKey','todayDate','todayIds']
        const merged = { ...s, ...remote }
        local.forEach(k => { if (s[k] !== undefined) merged[k] = s[k] })
        merged.apiKey = s.apiKey
        return merged
      }),

      getCloudSaveData: () => {
        const s = get()
        const skip = new Set(['activeCat','activeExamType','activeStatus','apiKey','todayDate','todayIds','activeTab'])
        return Object.fromEntries(Object.entries(s).filter(([k,v]) => !skip.has(k) && typeof v !== 'function'))
      },

      // vocab helpers
      addVocabWord: (word, data) => set(s => ({ vocab: { ...s.vocab, [word]: data } })),
      deleteVocabWord: (word) => set(s => {
        const v = { ...s.vocab }; delete v[word]; return { vocab: v }
      }),
      cycleVocabStatus: (word) => set(s => {
        const cycle = { learning: 'reviewing', reviewing: 'known', known: 'learning' }
        const cur = s.vocab[word] || {}
        return { vocab: { ...s.vocab, [word]: { ...cur, status: cycle[cur.status] || 'reviewing' } } }
      }),
    }),
    {
      name: STORAGE_KEY,
      partialize: (s) => {
        const skip = new Set(['apiKey', 'activeTab'])
        return Object.fromEntries(Object.entries(s).filter(([k,v]) => !skip.has(k) && typeof v !== 'function'))
      },
    }
  )
)
