export function speak(text, lang = 'nb-NO', rate = 0.85) {
  if (!text) return
  window.speechSynthesis.cancel()
  const utt = new SpeechSynthesisUtterance(text)
  utt.lang = lang
  utt.rate = rate
  const voices = window.speechSynthesis.getVoices()
  const norVoice = voices.find(v => v.lang.startsWith('nb') || v.lang.startsWith('no'))
  if (norVoice) utt.voice = norVoice
  window.speechSynthesis.speak(utt)
}

export function stopSpeech() {
  window.speechSynthesis.cancel()
}

// Speaks a list of texts back-to-back. Returns a controller with a stop() method.
export function speakQueue(texts, { lang = 'nb-NO', rate = 0.85, onIndex, onDone } = {}) {
  window.speechSynthesis.cancel()
  const queue = texts.filter(Boolean)
  let cancelled = false
  const voices = window.speechSynthesis.getVoices()
  const norVoice = voices.find(v => v.lang.startsWith('nb') || v.lang.startsWith('no'))

  function playAt(i) {
    if (cancelled) return
    if (i >= queue.length) { onDone?.(); return }
    onIndex?.(i)
    const utt = new SpeechSynthesisUtterance(queue[i])
    utt.lang = lang
    utt.rate = rate
    if (norVoice) utt.voice = norVoice
    utt.onend = () => playAt(i + 1)
    utt.onerror = () => playAt(i + 1)
    window.speechSynthesis.speak(utt)
  }

  playAt(0)

  return {
    stop() {
      cancelled = true
      window.speechSynthesis.cancel()
    },
  }
}
