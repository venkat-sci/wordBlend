import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Heart, LockKeyhole, Star } from 'lucide-react'
import { LevelPanel } from './components/LevelPanel.jsx'
import { Lesson } from './components/Lesson.jsx'
import { LEVELS } from './data/levels.js'
import { loadProgress, saveProgress, freshLevel, advance, recycle, totalStars } from './lib/progress.js'
import './styles.css'

function App() {
  // Every level gets state up front; a brand-new visitor starts with all
  // queues fresh, so the active level is always safe to render.
  const [progress, setProgress] = useState(() => {
    const p = loadProgress()
    const levels = { ...p.levels }
    LEVELS.forEach((level, i) => {
      if (!levels[i]) levels[i] = freshLevel(level.words.length)
    })
    return { levels }
  })
  const [activeId, setActiveId] = useState(0)

  useEffect(() => {
    saveProgress(progress)
  }, [progress])

  const updateActive = (fn) => {
    setProgress((p) => ({
      ...p,
      levels: { ...p.levels, [activeId]: fn(p.levels[activeId]) },
    }))
  }

  const level = LEVELS[activeId]
  const state = progress.levels[activeId]
  const stars = totalStars(progress)

  // "Practice again": re-queue every word, reset done, but keep the stars
  // she already earned on this level (they're lifetime, like the original app).
  const restartActive = () => {
    updateActive((s) => ({
      ...s,
      queue: Array.from({ length: level.words.length }, (_, i) => i),
      done: 0,
    }))
  }

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="header-inner">
          <a className="brand" href="/" aria-label="Word Blend home">
            <span className="brand-icon">📖</span>
            <span>word<span>blend</span><small>little sounds, big adventures</small></span>
          </a>
          <div className="header-right">
            <span className="header-note">
              <Heart size={15} fill="currentColor" /> Made for little learners
            </span>
            <div className="star-pill">
              <Star size={18} fill="currentColor" />
              <strong>{stars}</strong>
              <span> stars</span>
            </div>
          </div>
        </div>
      </header>

      <main className="page">
        <div className="intro">
          <div className="eyebrow">✨ A LITTLE PRACTICE, A LOT OF MAGIC</div>
          <h1>Let's learn to <em>read!</em></h1>
          <p>Every big reader starts with a little sound.</p>
        </div>

        <div className="workspace">
          <LevelPanel
            levels={LEVELS}
            activeId={activeId}
            onPick={setActiveId}
            stars={stars}
          />

          <Lesson
            level={level}
            state={state}
            onAdvance={() => updateActive(advance)}
            onRecycle={() => updateActive(recycle)}
            onRestart={restartActive}
          />
        </div>

        <footer>
          <span>
            <LockKeyhole size={13} /> Progress stays on this device
          </span>
          <span className="footer-dot">•</span>
          <span>No login or saved recordings</span>
          <span className="footer-heart">
            Made with <Heart size={12} fill="currentColor" /> for growing minds
          </span>
        </footer>
      </main>

      <div className="bottom-decoration" aria-hidden="true">
        <span>✿</span>
        <span>✳</span>
        <span>✿</span>
      </div>
    </div>
  )
}

createRoot(document.getElementById('root')).render(<App />)
