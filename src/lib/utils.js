export function escapeHtml(t = '') {
  return t.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
}

export function cn(...classes) {
  return classes.filter(Boolean).join(' ')
}

export const CAT_COLORS = {
  'about-me':  { dot: '#9d174d', bg: '#fce7f3', text: '#9d174d' },
  family:      { dot: '#5b21b6', bg: '#ede9fe', text: '#5b21b6' },
  work:        { dot: '#92400e', bg: '#fef3c7', text: '#92400e' },
  school:      { dot: '#1e40af', bg: '#dbeafe', text: '#1e40af' },
  health:      { dot: '#065f46', bg: '#d1fae5', text: '#065f46' },
  daily:       { dot: '#9a3412', bg: '#ffedd5', text: '#9a3412' },
  hobbies:     { dot: '#166534', bg: '#f0fdf4', text: '#166534' },
  travel:      { dot: '#155e75', bg: '#cffafe', text: '#155e75' },
  food:        { dot: '#713f12', bg: '#fef9c3', text: '#713f12' },
  society:     { dot: '#334155', bg: '#f1f5f9', text: '#334155' },
  friends:     { dot: '#6b21a8', bg: '#fdf4ff', text: '#6b21a8' },
  situations:  { dot: '#7c2d12', bg: '#fff7ed', text: '#7c2d12' },
  opinions:    { dot: '#0c4a6e', bg: '#f0f9ff', text: '#0c4a6e' },
}

export const EXAM_TIMES = { A: 150, B: 360, C: 240 }

export function formatTime(secs) {
  const m = Math.floor(secs / 60)
  const s = secs % 60
  return `${m}:${s.toString().padStart(2,'0')}`
}

export function isDayOff(dow) {
  return [0, 1, 6].includes(dow) // Sun, Mon, Sat
}

export function todayKey() {
  return new Date().toDateString()
}

export function wordSim(a, b) {
  if (a === b) return 1
  if (!a || !b) return 0
  const m = a.length, n = b.length
  const dp = Array.from({length:m+1}, (_,i) =>
    Array.from({length:n+1}, (_,j) => j===0?i:i===0?j:0))
  for (let i=1;i<=m;i++)
    for (let j=1;j<=n;j++)
      dp[i][j] = a[i-1]===b[j-1] ? dp[i-1][j-1] : 1+Math.min(dp[i-1][j],dp[i][j-1],dp[i-1][j-1])
  return 1 - dp[m][n]/Math.max(m,n)
}
