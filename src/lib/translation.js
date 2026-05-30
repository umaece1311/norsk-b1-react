const cache = {}

async function fetchWithTimeout(url, ms = 7000) {
  const ctrl = new AbortController()
  const t = setTimeout(() => ctrl.abort(), ms)
  try {
    const r = await fetch(url, { signal: ctrl.signal })
    clearTimeout(t)
    return r
  } catch (e) { clearTimeout(t); throw e }
}

function decodeHtml(text) {
  const el = document.createElement('textarea')
  el.innerHTML = text
  return el.value
}

async function translateChunk(text, from, to) {
  const key = `${from}|${to}|${text}`
  if (cache[key]) return { text: cache[key], api: 'cache' }

  // 1. Google (unofficial)
  try {
    const sl = from === 'no' ? 'nb' : from
    const tl = to   === 'no' ? 'nb' : to
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sl}&tl=${tl}&dt=t&q=${encodeURIComponent(text)}`
    const r = await fetchWithTimeout(url, 7000)
    const d = JSON.parse(await r.text())
    if (Array.isArray(d?.[0])) {
      const t = d[0].map(s => s?.[0] || '').join('')
      if (t.trim()) { cache[key] = decodeHtml(t); return { text: cache[key], api: 'Google' } }
    }
  } catch {}

  // 2. MyMemory
  try {
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${from}|${to}`
    const r = await fetchWithTimeout(url, 8000)
    const d = await r.json()
    const t = d.responseData?.translatedText || ''
    if (d.responseStatus === 200 && t && !t.includes('QUERY LENGTH')) {
      cache[key] = decodeHtml(t); return { text: cache[key], api: 'MyMemory' }
    }
  } catch {}

  throw new Error('Translation unavailable — try again.')
}

export async function translate(text, from = 'no', to = 'en') {
  if (!text?.trim()) throw new Error('No text to translate.')
  const key = `${from}|${to}|${text}`
  if (cache[key]) return { text: cache[key], api: 'cache' }

  const MAX = 450
  if (text.length <= MAX) return translateChunk(text, from, to)

  const sentences = text.match(/[^.!?]+[.!?]*/g) || [text]
  const chunks = []
  let cur = ''
  for (const s of sentences) {
    if ((cur + s).length <= MAX) { cur += s }
    else { if (cur.trim()) chunks.push(cur.trim()); cur = s }
  }
  if (cur.trim()) chunks.push(cur.trim())

  const parts = []
  let lastApi = 'MyMemory'
  for (const c of chunks) {
    const res = await translateChunk(c, from, to)
    parts.push(res.text); lastApi = res.api
    await new Promise(r => setTimeout(r, 150))
  }
  const combined = parts.join(' ')
  cache[key] = combined
  return { text: combined, api: lastApi }
}
