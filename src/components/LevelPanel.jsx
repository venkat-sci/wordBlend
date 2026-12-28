import React from 'react'
import { ArrowRight } from 'lucide-react'

// Level panel: shows the level list with active level highlighted and total stars.
export function LevelPanel({ levels, activeId, onPick, stars }) {
  return (
    <aside className="level-panel">
      <div className="panel-heading">
        <div>
          <span className="section-kicker">YOUR READING JOURNEY</span>
          <h2>Pick a level</h2>
        </div>
        <span className="heading-sparkle">✳</span>
      </div>
      <nav className="levels" aria-label="Reading levels">
        {levels.map((level, index) => {
          const isActive = index === activeId
          return (
            <button
              key={level.id}
              className={`level-button ${isActive ? 'active' : ''}`}
              aria-current={isActive ? 'step' : undefined}
              onClick={() => onPick(index)}
            >
              <span className="level-icon">{level.icon}</span>
              <span className="level-copy">
                <strong>Level {index + 1}</strong>
                <small>{level.name}</small>
              </span>
              <ArrowRight className="level-arrow" size={17} />
            </button>
          )
        })}
      </nav>
      <div className="level-tip">
        <span>💡</span>
        <p>
          <strong>Little tip!</strong>
          <br />
          Go at your own pace. Every sound is a step forward!
        </p>
      </div>
    </aside>
  )
}