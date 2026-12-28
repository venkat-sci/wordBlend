import React from 'react'
import { Check, RotateCcw } from 'lucide-react'

// Parent dock: always visible, two buttons for grown-ups to check progress.
// "Got it!" → onCheck, "Try later" → onAgain. Both disabled when no current word.
export function ParentDock({ onCheck, onAgain, disabled }) {
  return (
    <section className="grownup">
      <div className="grownup-icon">💌</div>
      <div className="grownup-copy">
        <div className="grownup-title">
          A little note for grown-ups <span>♥</span>
        </div>
        <p>Listen to your little one read, then let us know how they did. Words that need a little more practice will come back later.</p>
      </div>
      <div className="grownup-actions">
        <button className="parent-button parent-correct" onClick={onCheck} disabled={disabled}>
          <Check size={17} strokeWidth={3} /> Got it!
        </button>
        <button className="parent-button parent-again" onClick={onAgain} disabled={disabled}>
          <RotateCcw size={16} /> Try later
        </button>
      </div>
    </section>
  )
}