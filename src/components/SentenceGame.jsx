import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { SlideIndicator } from './SlideIndicator.jsx'
import { speak } from '../lib/speak.js'

// Sentence Builder: the level's sentence is split into word tokens (the end
// punctuation included). She taps the shuffled word tiles into the slots in
// order, then "Check!" — if the row matches, the sentence is read out loud
// while the indicator glides under each word (karaoke) and the star is
// earned. A wrong check is gentle ("so close", no penalty): tiles stay in
// place so she can swap, and the parent ↩ dock (Task 7) can recycle the
// level. The bank order is seeded by the sentence so a re-render never
// reshuffles mid-attempt. Mic is not part of this game.
//
// `turn` is the shared-queue head index; it changes every time a word is
// advanced or recycled, so the board resets per attempt even though the
// same sentence repeats until the queue empties.
export function SentenceGame({ level, turn, solved, onSolved }) {
  const sentence = level.sentences[0]
  const tokens = sentence.words
  const n = tokens.length
  const [placed, setPlaced] = useState(Array(n).fill(null)) // slot -> token index | null
  const [indicatorIndex, setIndicatorIndex] = useState(null)
  const [phase, setPhase] = useState('idle') // idle | reading
  const [note, setNote] = useState('')
  const rowRef = useRef(null)
  const timers = useRef([])
  const userRevealed = useRef(false) // true once the child's Check played karaoke this turn

  // Stable, sentence-seeded bank order: re-renders keep the same tile order.
  const bankOrder = useMemo(() => seededShuffle(n, hashString(sentence.target)), [n, sentence.target])

  const clearTimers = useCallback(() => {
    timers.current.forEach(clearTimeout)
    timers.current = []
  }, [])
  useEffect(() => clearTimers, [clearTimers])

  // New attempt (word advanced/recycled, or level changed): reset the board.
  useEffect(() => {
    setPlaced(Array(n).fill(null))
    setIndicatorIndex(null)
    setPhase('idle')
    setNote('')
    userRevealed.current = false
    clearTimers()
    return clearTimers
  }, [turn, level.id, n, clearTimers])

  // Parent dock marked the sentence solved: reveal the row and play the
  // karaoke read-out — but only if the child's own Check hasn't already
  // played it this turn (onSolved is not called here; the star was earned
  // by the dock's advance()).
  useEffect(() => {
    if (!solved || userRevealed.current) return
    clearTimers()
    setPlaced(tokens.map((_, i) => i))
    setIndicatorIndex(null)
    setPhase('reading')
    setNote('')
    speak(sentence.target, 0.75)
    const beat = 850
    tokens.forEach((_, i) => {
      timers.current.push(setTimeout(() => setIndicatorIndex(i), 250 + i * beat))
    })
    timers.current.push(
      setTimeout(() => {
        setIndicatorIndex(null)
        setPhase('idle')
      }, 250 + tokens.length * beat + 400)
    )
  }, [solved, userRevealed, clearTimers, tokens, speak, sentence.target])

  const bankTokens = bankOrder.filter((i) => !placed.includes(i))

  const placeToken = (tokenIndex) => {
    if (solved || phase !== 'idle') return
    const slot = placed.indexOf(null)
    if (slot === -1) return
    const next = [...placed]
    next[slot] = tokenIndex
    setPlaced(next)
    setIndicatorIndex(slot)
    // Speak the word; skip pure-punctuation tokens like "."
    if (tokens[tokenIndex].trim() !== '.') {
      if (!speak(tokens[tokenIndex], 0.85)) setNote('No audio in this browser — say the word out loud!')
    }
  }

  const returnSlot = (slot) => {
    if (solved || phase !== 'idle' || placed[slot] === null) return
    const next = [...placed]
    next[slot] = null
    setPlaced(next)
    setIndicatorIndex(null)
  }

  const check = () => {
    if (solved || phase !== 'idle') return
    if (placed.some((v) => v === null)) {
      setNote('Fill every slot, then check!')
      return
    }
    if (placed.every((v, i) => v === i)) {
      // Child's own success: play the karaoke read-out, mark it so the
      // parent-dock effect below doesn't replay it, then earn the star.
      clearTimers()
      setPhase('reading')
      setNote('')
      userRevealed.current = true
      speak(sentence.target, 0.75)
      const beat = 850
      tokens.forEach((_, i) => {
        timers.current.push(setTimeout(() => setIndicatorIndex(i), 250 + i * beat))
      })
      timers.current.push(
        setTimeout(() => {
          setIndicatorIndex(null)
          setPhase('idle')
          onSolved()
        }, 250 + tokens.length * beat + 400)
      )
    } else {
      setIndicatorIndex(null)
      setNote('So close! Swap a word and check again. 💪')
    }
  }

  if (n === 0) return null

  return (
    <div className="word-block">
      <div className="section-kicker">SENTENCE BUILDER</div>
      <div className={`word sentence ${solved ? 'revealed-word' : 'hidden-word'}`}>
        {solved ? sentence.target : sentence.target.replace(/[A-Za-z]/g, '?')}
      </div>
      <div className="tile-stage">
        <div className="tile-row slot-row sent" ref={rowRef}>
          {tokens.map((_, i) => {
            const token = placed[i]
            const karaoke = phase === 'reading' && indicatorIndex === i
            return (
              <button
                key={i}
                type="button"
                className={`slot word-token ${token !== null ? 'filled' : ''} ${karaoke ? 'karaoke' : ''}`}
                onClick={() => returnSlot(i)}
              >
                {token !== null ? tokens[token] : '·'}
              </button>
            )
          })}
        </div>
        <SlideIndicator rowRef={rowRef} activeIndex={indicatorIndex} />
      </div>
      <div className="tile-row bank-row">
        {bankTokens.map((i) => (
          <button key={i} type="button" className="sound-tile word-tile" onClick={() => placeToken(i)}>
            {tokens[i]}
          </button>
        ))}
      </div>
      <div className="lesson-actions">
        <button className="button button-coral" onClick={check} disabled={phase === 'reading' || solved}>
          {phase === 'reading' ? 'Reading…' : solved ? 'Looking good!' : 'Check!'}
        </button>
      </div>
      {note && <p className="feedback">{note}</p>}
    </div>
  )
}

// FNV-1a hash → 32-bit seed.
function hashString(str) {
  let h = 0x811c9dc5
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 0x01000197)
  }
  return h >>> 0
}

// Deterministic Fisher–Yates seeded by `seed`; same seed → same order.
function seededShuffle(length, seed) {
  let a = seed >>> 0
  const rnd = () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  const arr = Array.from({ length }, (_, i) => i)
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}
