import React, { useEffect, useMemo, useRef, useState } from 'react'
import { BlendGame } from './BlendGame.jsx'
import { BuildGame } from './BuildGame.jsx'
import { SentenceGame } from './SentenceGame.jsx'
import { ParentDock } from './ParentDock.jsx'
import { RotateCcw } from 'lucide-react'
import { LEVELS } from '../data/levels.js'

// Mode chips for switching between Blend/Build/Sentence modes within a level.
function ModeChips({ modes, activeMode, onChange }) {
  if (modes.length <= 1) return null
  return (
    <div className="mode-chips">
      {modes.map((mode) => (
        <button
          key={mode}
          className={`mode-chip ${activeMode === mode ? 'active' : ''}`}
          onClick={() => onChange(mode)}
        >
          {mode === 'blend' ? 'Blend' : mode === 'build' ? 'Build' : 'Sentence'}
        </button>
      ))}
    </div>
  )
}

// Lesson: renders the active game based on mode, with mode chips and parent dock.
// Level 1 has only 'blend' mode; levels 5,6,7,10 have 'sentence' mode.
// One shared queue per level: completing the word in ANY mode earns the star.
export function Lesson({ level, state, onAdvance, onRecycle, onRestart }) {
  const [mode, setMode] = useState('blend')
  const [solved, setSolved] = useState(false)
  const solvedRef = useRef(false) // guards against a double-advance (mic ✓ + parent ✓ in the same word)
  const advanceTimer = useRef(null) // delayed advance so the "solved" reveal stays on screen

  const levelNumber = LEVELS.indexOf(level) + 1
  const turn = state.queue[0] ?? 'done' // changes on every advance/recycle: new sentence attempt

  // Switching levels: start back in blend mode (the shared queue carries over).
  useEffect(() => {
    setMode('blend')
  }, [level.id])

  // New word (or level): clear the solved state and any pending advance.
  useEffect(() => {
    if (advanceTimer.current) clearTimeout(advanceTimer.current)
    solvedRef.current = false
    setSolved(false)
  }, [level.id, state.queue[0], state.queue.length])

  // Determine available modes for this level
  const availableModes = useMemo(() => level.modes || ['blend'], [level])

  // Current word or sentence based on mode
  const currentWord = level.words[state.queue[0]]
  const isSentenceMode = mode === 'sentence'
  const currentSentence = isSentenceMode ? level.sentences?.[0] : null

  // Any ✓ (parent dock or the mic) reveals the word for a beat, then earns
  // the star and moves to the next word in the queue. In sentence mode the
  // beat lasts until the karaoke read-out finishes, so the glide under each
  // word is the reward before the next attempt starts.
  const markSolved = () => {
    if (solvedRef.current) return
    solvedRef.current = true
    setSolved(true)
    const KARAOKE_BEAT = 850 // same beat SentenceGame uses for the glide
    const delay = isSentenceMode && currentSentence
      ? 250 + currentSentence.words.length * KARAOKE_BEAT + 650
      : 1200
    advanceTimer.current = setTimeout(() => onAdvance(), delay)
  }

  const handleAgain = () => {
    // Cancel any pending reveal-advance; recycling wins.
    if (advanceTimer.current) clearTimeout(advanceTimer.current)
    advanceTimer.current = null
    onRecycle()
  }

  const isEmpty = state.queue.length === 0
  const total = level.words.length

  if (isEmpty) {
    return (
      <section className="lesson" aria-label="Reading practice">
        <div className="lesson-top">
          <span className="lesson-label">
            <span className="lesson-label-dot" />
            LEVEL COMPLETE
          </span>
          <span className="lesson-count">{state.done} / {total} completed</span>
        </div>
        <div className="progress-track" role="progressbar" aria-label="Level progress" aria-valuenow={state.done} aria-valuemin="0" aria-valuemax={total}>
          <div className="progress-fill" style={{ width: `${state.done / total * 100}%` }} />
        </div>
        <div className="complete">
          <div className="illustration">
            <span className="picture">🏆</span>
          </div>
          <span className="section-kicker">YOU DID IT!</span>
          <h2>Level complete!</h2>
          <p>Look how far you've come, superstar. Pick another level to keep going!</p>
          <button className="button button-coral" onClick={onRestart}>
            <RotateCcw size={18} /> Practice again
          </button>
        </div>
      </section>
    )
  }

  let game
  if (isSentenceMode && currentSentence) {
    game = <SentenceGame level={level} turn={turn} solved={solved} onSolved={markSolved} />
  } else if (mode === 'build') {
    game = <BuildGame word={currentWord} solved={solved} onSolved={markSolved} />
  } else {
    game = <BlendGame word={currentWord} solved={solved} onSolved={markSolved} />
  }

  return (
    <section className="lesson" aria-label="Reading practice">
      <div className="lesson-top">
        <span className="lesson-label">
          <span className="lesson-label-dot" />
          LEVEL {levelNumber}
        </span>
        <span className="lesson-count">
          {state.done} <span>/ {total} completed</span>
        </span>
      </div>
      <div className="progress-track" role="progressbar" aria-label="Level progress" aria-valuenow={state.done} aria-valuemin="0" aria-valuemax={total}>
        <div className="progress-fill" style={{ width: `${state.done / total * 100}%` }} />
      </div>

      {game}

      <ModeChips
        modes={availableModes}
        activeMode={mode}
        onChange={setMode}
      />

      <ParentDock onCheck={markSolved} onAgain={handleAgain} disabled={solved} />
    </section>
  )
}