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
