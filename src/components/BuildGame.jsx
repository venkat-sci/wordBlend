import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Picture } from './Picture.jsx'
import { SlideIndicator } from './SlideIndicator.jsx'
import { speakWord, speakSounds } from '../lib/speak.js'

// Hear → spell: "Hear it" speaks the whole word, then she places the
// shuffled sound tiles into empty slots in order. A filled slot returns
// its tile to the bank. When every slot is filled: correct sequence →
// reveal the picture + star via onSolved(); wrong → a gentle shake and the
// tiles return to the bank, try again. The bank order is seeded by the word
// so a re-render never reshuffles mid-attempt. Mic is not part of this game
// — the parent ✓/↩ dock (Task 7) is the guaranteed path.
export function BuildGame({ word, solved, onSolved }) {
  const n = word.sounds.length
  const [placed, setPlaced] = useState(Array(n).fill(null)) // slot -> tile index | null
  const [indicatorIndex, setIndicatorIndex] = useState(null)
  const [shake, setShake] = useState(false)
  const [note, setNote] = useState('')
  const rowRef = useRef(null)
  const timers = useRef([])

  // Stable, word-seeded bank order: re-renders keep the same tile order.
  const bankOrder = useMemo(() => seededShuffle(n, hashWord(word.word)), [n, word.word])

  const clearTimers = useCallback(() => {
    timers.current.forEach(clearTimeout)
    timers.current = []
  }, [])
  useEffect(() => clearTimers, [clearTimers])

  // New word (or level change): reset the board.
  useEffect(() => {
    setPlaced(Array(n).fill(null))
    setIndicatorIndex(null)
    setShake(false)
    setNote('')
    clearTimers()
    return clearTimers
  }, [word.word, n, clearTimers])

  // Parent dock marks the word solved: settle into the revealed state.
  useEffect(() => {
    if (solved) {
      clearTimers()
      setPlaced(word.sounds.map((_, i) => i))
      setIndicatorIndex(null)
      setShake(false)
    }
  }, [solved, clearTimers, word.sounds])

  const bankTiles = bankOrder.filter((i) => !placed.includes(i))

  const placeTile = (tileIndex) => {
    if (solved) return
    const slot = placed.indexOf(null)
    if (slot === -1) return
    const next = [...placed]
    next[slot] = tileIndex
    setPlaced(next)
    setIndicatorIndex(slot)
    if (!speakSounds([word.sounds[tileIndex]])) setNote('No audio in this browser — say the sound out loud!')

    if (next.every((v) => v !== null)) {
      if (next.every((v, i) => v === i)) {
        setNote('')
        onSolved()
      } else {
        setIndicatorIndex(null)
        setShake(true)
        timers.current.push(
          setTimeout(() => {
            setPlaced(Array(n).fill(null))
            setShake(false)
            setNote('Not quite — listen once more and try!')
          }, 500)
        )
      }
    }
  }

  const returnSlot = (slot) => {
    if (solved || placed[slot] === null) return
    const next = [...placed]
    next[slot] = null
    setPlaced(next)
    setIndicatorIndex(null)
  }

  const hear = () => {
    setNote('Listen, then build it!')
    speakWord(word.word)
  }

  return (
    <div className="word-block">
      <div className="section-kicker">BUILD IT</div>
      <div className={`word ${solved ? 'revealed-word' : 'hidden-word'}`}>
        {solved ? word.word : word.word.replace(/[a-z]/gi, '?')}
      </div>
      <div className="tile-stage">
        <div className={`tile-row slot-row ${shake ? 'shake' : ''}`} ref={rowRef}>
          {word.sounds.map((_, i) => {
            const tile = placed[i]
            return (
              <button
                key={i}
                type="button"
                className={`slot ${tile !== null ? 'filled' : ''}`}
                onClick={() => returnSlot(i)}
              >
                {tile !== null ? word.sounds[tile] : ''}
              </button>
            )
          })}
        </div>
        <SlideIndicator rowRef={rowRef} activeIndex={indicatorIndex} />
      </div>
      <div className="tile-row bank-row">
        {bankTiles.map((i) => (
          <button key={i} type="button" className="sound-tile" onClick={() => placeTile(i)}>
            {word.sounds[i]}
          </button>
        ))}
      </div>
      <div className="picture-row">
        <Picture src={`/images/${word.word}.webp`} emoji={word.pic} revealed={solved} />
      </div>
      <div className="lesson-actions">
        <button className="button button-coral" onClick={hear}>Hear it</button>
      </div>
      {note && <p className="feedback">{note}</p>}
    </div>
  )
}

// FNV-1a hash → 32-bit seed.
function hashWord(str) {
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
