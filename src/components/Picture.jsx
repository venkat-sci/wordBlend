import React, { useState } from 'react'

// Shows `emoji` underneath; an <img> fades in on load and unmounts on error
// so a 404 never shows a broken-image icon (Review Focus #1).
// When `revealed` is false, render a neutral "?" placeholder box instead
// ("picture hidden until decoded" in Blend It).
export function Picture({ src, emoji, revealed }) {
  const [loaded, setLoaded] = useState(false)
  const [broken, setBroken] = useState(false)

  if (!revealed) {
    return (
      <div className="picture picture-placeholder" aria-label="hidden picture">
        <span>?</span>
      </div>
    )
  }

  return (
    <div className="picture">
      <span className="picture-emoji" aria-hidden="true">
        {emoji}
      </span>
      {!broken && (
        <img
          src={src}
          alt=""
          className={loaded ? 'loaded' : undefined}
          onLoad={() => setLoaded(true)}
          onError={() => setBroken(true)}
        />
      )}
    </div>
  )
}
