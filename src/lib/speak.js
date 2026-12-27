import { soundText, blendText } from '../data/sounds.js'

// Recorded-voice swap point: a function (text, rate) => void that
// replaces TTS once real audio assets exist. No-op while unset.
let voiceOverride = null
export function setVoiceOverride(fn) {
  voiceOverride = fn
}

export function canSpeak() {
  return Boolean(voiceOverride) || ('speechSynthesis' in window && 'SpeechSynthesisUtterance' in window)
}

// Cancels any in-flight utterance first so two words never overlap.
// Returns false only when no speech backend is available at all.
export function speak(text, rate = 0.8) {
  if (voiceOverride) {
    voiceOverride(text, rate)
    return true
  }
  if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) return false
  window.speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.rate = rate
  utterance.lang = 'en-US'
  window.speechSynthesis.speak(utterance)
  return true
}

export function speakWord(word) {
  return speak(String(word).replace(/\.$/, ''), 0.75)
}

export function speakSounds(sounds) {
  return speak(blendText(sounds), 0.65)
}
