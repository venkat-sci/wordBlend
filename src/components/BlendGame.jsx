import React, { useCallback, useEffect, useRef, useState } from 'react'
import { Picture } from './Picture.jsx'
import { SlideIndicator } from './SlideIndicator.jsx'
import { speak, speakSounds, speakWord } from '../lib/speak.js'

// Decode-first: tap the sound tiles to hear each sound, then press
// "Blend it" to glide the indicator under every letter in time with the
// audio and hear the whole word. The picture stays a "?" until `solved`
// (set by the parent dock or a successful mic). Mic is optional: on a
// mic-less, denied, or http page the button reports gracefully and the
// parent ✓/↩ dock still completes the word (Review Focus #2).
export function BlendGame({ word, solved, onSolved }) {
  const wholeWord = word.sounds.length === 1 && word.sounds[0].length > 1
  const [tapped, setTapped] = useState([])
  const [phase, setPhase] = useState('idle') // idle | blending | done
  const [indicatorIndex, setIndicatorIndex] = useState(null)
  const [note, setNote] = useState('')
  const rowRef = useRef(null)
  const timers = useRef([])
  const recognition = useRef(null)

  // Clear timers when leaving the game
  const clearTimers = useCallback(() => {
    timers.current.forEach(clearTimeout)
    timers.current = []
  }, [])
  useEffect(() => clearTimers, [clearTimers])

  // New word (or level change): reset state, stop the recognizer
  useEffect(() => {
    setTapped([])
    setPhase('idle')
    setIndicatorIndex(null)
    setNote('')
    if (recognition.current) {
      recognition.current.onresult = null
      recognition.current.onend = null
      recognition.current.onerror = null
      try { recognition.current.abort() } catch { /* recognition may be gone */ }
      recognition.current = null
    }
    clearTimers()
    return clearTimers
  }, [word.word, clearTimers])

  // When the parent dock marks the word solved, reveal + stop blending
  useEffect(() => {
    if (solved) {
      clearTimers()
      setPhase('done')
    }
  }, [solved, clearTimers])

  const tapTile = (i) => {
    setTapped((prev) => (prev.includes(i) ? prev : [...prev, i]))
    setIndicatorIndex(i)
    if (!speakSounds([word.sounds[i]])) {
      setNote('No audio in this browser — say the sound out loud!')
    }
  }

  const blend = () => {
    if (phase !== 'idle') return
    clearTimers()
    setPhase('blending')
    setNote('Listen, then try it yourself!')
    // Per-letter glide in time with the audio (~650ms/letter heuristic).
    word.sounds.forEach((sound, i) => {
      timers.current.push(setTimeout(() => {
        setIndicatorIndex(i)
        speakSounds([sound])
      }, i * 650 + 150))
    })
    timers.current.push(setTimeout(() => {
      speakWord(word.word)
      setPhase('done')
      setIndicatorIndex(null)
      setNote('Now say the whole word!')
    }, word.sounds.length * 650 + 500))
  }

  const listen = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) {
      setNote('No microphone here — your grown-up can choose ✓ below.')
      return
    }
    if (recognition.current) {
      try { recognition.current.abort() } catch { /* already stopped */ }
      recognition.current = null
    }
    const request = new SpeechRecognition()
    recognition.current = request
    request.lang = 'en-US'
    request.maxAlternatives = 3
    request.continuous = false
    setNote('Listening… say the word out loud! 🎤')
    request.onresult = (event) => {
      const heard = (event.results[0][0].transcript || '').toLowerCase().replace(/[^a-z]/g, '')
      const target = word.word.toLowerCase().replace(/[^a-z]/g, '')
      if (heard === target) onSolved()
      else setNote(`I heard “${event.results[0][0].transcript}” — not quite! Grown-up ✓ still works below.`)
    }
    request.onerror = () => {
      if (recognition.current === request) setNote('Microphone hiccup — grown-up ✓ below always works.')
    }
    request.onend = () => {
      if (recognition.current === request) recognition.current = null
    }
    try {
      request.start()
    } catch {
      recognition.current = null
      setNote('Microphone did not start — grown-up ✓ below always works.')
    }
  }

  if (wholeWord) {
    // Level 10 sight words: one big word tile, no per-letter glide.
    return (
      <div className="word-block">
        <div className="section-kicker">READ IT WHOLE</div>
        <div className={`word sentence ${solved ? 'revealed-word' : 'hidden-word'}`}>
          {solved ? word.word : '?????'}
        </div>
        <div className="picture-row">
          <Picture src={`/images/${word.word}.webp`} emoji={word.pic} revealed={solved} />
        </div>
        <div className="lesson-actions">
          <button className="button button-coral" onClick={() => { speakWord(word.word); setNote('Listen, then say it yourself!') }}>
            Hear it
          </button>
          <button className="button button-teal" onClick={listen}>Try the mic</button>
        </div>
        {note && <p className="feedback">{note}</p>}
      </div>
    )
  }

  return (
    <div className="word-block">
      <div className="section-kicker">SOUNDS</div>
      <div className={`word ${solved ? '' : 'hidden-word'}`}>
        {solved ? word.word : word.word.replace(/[a-z]/gi, '?')}
      </div>
      <div className="tile-stage">
        <div className="tile-row" ref={rowRef}>
          {word.sounds.map((sound, i) => (
            <button
              key={i}
              type="button"
              className={`sound-tile ${tapped.includes(i) ? 'tapped' : ''}`}
              onClick={() => tapTile(i)}
            >
              {sound}
              {tapped.includes(i) && <Sparkle />}
            </button>
          ))}
        </div>
        <SlideIndicator rowRef={rowRef} activeIndex={indicatorIndex} />
      </div>
      <div className="picture-row">
        <Picture src={`/images/${word.word}.webp`} emoji={word.pic} revealed={solved} />
      </div>
      <div className="lesson-actions">
        <button className="button button-coral" onClick={blend} disabled={phase !== 'idle'}>
          {phase === 'blending' ? 'Blending…' : 'Blend it'}
        </button>
        <button className="button button-teal" onClick={listen}>Try the mic</button>
      </div>
      {note && <p className="feedback">{note}</p>}
    </div>
  )
}

function Sparkle() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6L5.6 18.4" />
    </svg>
  )
}
