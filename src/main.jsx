import React, { useCallback, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { ArrowRight, Check, Heart, LockKeyhole, Mic, RotateCcw, Sparkles, Star, Volume2 } from 'lucide-react'
import './styles.css'

const SOUND = {
  s: 'sss', a: 'ah', t: 'tuh', p: 'puh', i: 'ih', n: 'nnn', m: 'mmm', d: 'duh',
  c: 'kuh', k: 'kuh', e: 'eh', r: 'rrr', h: 'huh', b: 'buh', f: 'fff', l: 'lll',
  o: 'o', g: 'guh', u: 'uh', sh: 'shh', ch: 'ch', th: 'th', ck: 'kuh',
  ai: 'ay', ee: 'ee', oa: 'oh', ar: 'ar', or: 'or', tr: 'tr', st: 'st',
  a_e: 'ay', i_e: 'eye', o_e: 'oh',
}

const LEVELS = [
  {
    name: 'Sounds', subtitle: 'Meet the sounds', icon: '🌱',
    words: [['s', '🐍'], ['a', '🍎'], ['t', '🐢'], ['p', '🐷'], ['i', '🐛'], ['n', '🥜'], ['m', '🌙'], ['d', '🐶']]
      .map(([word, pic]) => ({ word, pic, sounds: [word] })),
  },
  {
    name: 'CVC words', subtitle: 'Put sounds together', icon: '☀️',
    words: [
      { word: 'cat', sounds: ['c', 'a', 't'], pic: '🐱' }, { word: 'map', sounds: ['m', 'a', 'p'], pic: '🗺️' },
      { word: 'pin', sounds: ['p', 'i', 'n'], pic: '📌' }, { word: 'sun', sounds: ['s', 'u', 'n'], pic: '☀️' },
      { word: 'dog', sounds: ['d', 'o', 'g'], pic: '🐶' }, { word: 'bed', sounds: ['b', 'e', 'd'], pic: '🛏️' },
      { word: 'pig', sounds: ['p', 'i', 'g'], pic: '🐷' }, { word: 'bus', sounds: ['b', 'u', 's'], pic: '🚌' },
    ],
  },
  {
    name: 'sh ch th ck', subtitle: 'Sounds that team up', icon: '🌼',
    words: [
      { word: 'fish', sounds: ['f', 'i', 'sh'], pic: '🐟' }, { word: 'duck', sounds: ['d', 'u', 'ck'], pic: '🦆' },
      { word: 'chip', sounds: ['ch', 'i', 'p'], pic: '🍟' }, { word: 'ship', sounds: ['sh', 'i', 'p'], pic: '🚢' },
      { word: 'bath', sounds: ['b', 'a', 'th'], pic: '🛁' }, { word: 'sock', sounds: ['s', 'o', 'ck'], pic: '🧦' },
      { word: 'shop', sounds: ['sh', 'o', 'p'], pic: '🏪' }, { word: 'thin', sounds: ['th', 'i', 'n'], pic: '📏' },
    ],
  },
  {
    name: 'Long vowels', subtitle: 'Stretch those sounds', icon: '🌈',
    words: [
      { word: 'cake', sounds: ['c', 'a_e', 'k'], pic: '🍰' }, { word: 'bike', sounds: ['b', 'i_e', 'k'], pic: '🚲' },
      { word: 'rain', sounds: ['r', 'ai', 'n'], pic: '🌧️' }, { word: 'tree', sounds: ['tr', 'ee'], pic: '🌳' },
      { word: 'boat', sounds: ['b', 'oa', 't'], pic: '⛵' }, { word: 'train', sounds: ['tr', 'ai', 'n'], pic: '🚂' },
      { word: 'star', sounds: ['st', 'ar'], pic: '⭐' }, { word: 'corn', sounds: ['c', 'or', 'n'], pic: '🌽' },
    ],
  },
  {
    name: 'Sentences', subtitle: 'Read a little more', icon: '🚀',
    words: [
      { word: 'The fish can swim.', sounds: ['th', 'e'], pic: '🐟' },
      { word: 'I see a red bus.', sounds: ['r', 'e', 'd'], pic: '🚌' },
      { word: 'The cat is on the mat.', sounds: ['c', 'a', 't'], pic: '🐱' },
      { word: 'We can ride a bike.', sounds: ['b', 'i_e', 'k'], pic: '🚲' },
    ],
  },
]

const STORAGE_KEY = 'sound-steps-progress'

function initialProgress() {
  const fallback = { level: 0, stars: 0, queue: LEVELS[0].words.map((_, i) => i), done: 0 }
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    if (saved && Number.isInteger(saved.level) && LEVELS[saved.level] &&
      Number.isInteger(saved.stars) && saved.stars >= 0 && Number.isInteger(saved.done) &&
      saved.done >= 0 && Array.isArray(saved.queue) &&
      saved.queue.length + saved.done === LEVELS[saved.level].words.length &&
      new Set(saved.queue).size === saved.queue.length &&
      saved.queue.every((index) => Number.isInteger(index) && index >= 0 && index < LEVELS[saved.level].words.length)) {
      return saved
    }
    return fallback
  } catch (error) {
    console.warn('Could not read saved progress:', error)
    return fallback
  }
}

function speak(text, rate = 0.8) {
  if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) return false
  window.speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.rate = rate
  utterance.lang = 'en-US'
  window.speechSynthesis.speak(utterance)
  return true
}

function App() {
  const [progress, setProgress] = useState(initialProgress)
  const [message, setMessage] = useState('Tap each sound to hear it')
  const [tapped, setTapped] = useState([])
  const [busy, setBusy] = useState(false)
  const [storageError, setStorageError] = useState(false)
  const timer = useRef(null)
  const recognition = useRef(null)
  const currentRef = useRef(null)
  const level = LEVELS[progress.level]
  const current = level.words[progress.queue[0]]
  currentRef.current = current
  const total = level.words.length

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress))
      setStorageError(false)
    } catch (error) {
      console.warn('Could not save progress:', error)
      setStorageError(true)
    }
  }, [progress])

  const stopActivities = useCallback(() => {
    clearTimeout(timer.current)
    if (recognition.current) {
      recognition.current.onresult = null
      recognition.current.onerror = null
      recognition.current.onend = null
      recognition.current.abort()
      recognition.current = null
    }
    if ('speechSynthesis' in window) window.speechSynthesis.cancel()
  }, [])

  useEffect(() => () => stopActivities(), [stopActivities])

  function startLevel(index) {
    stopActivities()
    setProgress((previous) => ({
      level: index,
      stars: previous.stars,
      queue: LEVELS[index].words.map((_, i) => i),
      done: 0,
    }))
    setTapped([])
    setBusy(false)
    setMessage('Tap each sound to hear it')
  }

  function playSound(sound, index) {
    setTapped((previous) => previous.includes(index) ? previous : [...previous, index])
    if (!speak(SOUND[sound] || sound, 0.65)) {
      setMessage('Audio is not available in this browser. Try saying the sound out loud!')
    }
  }

  function blend() {
    if (!current) return
    stopActivities()
    if (!speak(current.sounds.map((sound) => SOUND[sound] || sound).join(' … '), 0.6)) {
      setMessage('Audio is not available in this browser. Try blending the sounds out loud!')
      return
    }
    timer.current = setTimeout(() => speak(current.word.replace(/\.$/, ''), 0.75), current.sounds.length * 650)
    setMessage('Listen closely, then try it yourself!')
  }

  function advance(correct) {
    if (!current || busy) return
    stopActivities()
    setBusy(true)
    setMessage(correct ? 'Wonderful reading! You earned a star! ⭐' : 'No problem! This one will come back. 💪')
    if (correct) speak('Yes! Great reading!')
    timer.current = setTimeout(() => {
      setProgress((previous) => ({
        ...previous,
        queue: correct ? previous.queue.slice(1) : [...previous.queue.slice(1), previous.queue[0]],
        done: previous.done + (correct ? 1 : 0),
        stars: previous.stars + (correct ? 1 : 0),
      }))
      setTapped([])
      setBusy(false)
      setMessage('Tap each sound to hear it')
    }, correct ? 900 : 700)
  }

  function listen() {
    if (!current || busy) return
    stopActivities()
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) {
      setMessage('Read it out loud, then ask your grown-up to choose below.')
      return
    }
    const request = new SpeechRecognition()
    recognition.current = request
    request.lang = 'en-US'
    setMessage('Listening… read it out loud! 🎤')
    request.onresult = (event) => {
      const heard = (event.results[0][0].transcript || '').toLowerCase()
      const target = currentRef.current?.word.toLowerCase().replace(/[^a-z ]/g, '').trim()
      if (target && heard.replace(/[^a-z ]/g, '').trim() === target) advance(true)
      else setMessage(`I heard “${heard}” — try again, or ask your grown-up below.`)
    }
    request.onerror = () => setMessage('The microphone didn’t work. Ask your grown-up to choose below.')
    request.onend = () => { if (recognition.current === request) recognition.current = null }
    try {
      request.start()
    } catch (error) {
      console.warn('Could not start speech recognition:', error)
      recognition.current = null
      setMessage('The microphone didn’t start. Ask your grown-up to choose below.')
    }
  }

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="header-inner">
          <a className="brand" href="/" aria-label="Sound Steps home">
            <span className="brand-icon">🦉</span>
            <span>sound<span>steps</span><small>little sounds, big adventures</small></span>
          </a>
          <div className="header-right">
            <span className="header-note"><Heart size={15} fill="currentColor" /> Made for little learners</span>
            <div className="star-pill"><Star size={18} fill="currentColor" /><strong>{progress.stars}</strong><span> stars</span></div>
          </div>
        </div>
      </header>

      <main className="page">
        <div className="intro">
          <div className="eyebrow"><Sparkles size={15} /> A LITTLE PRACTICE, A LOT OF MAGIC</div>
          <h1>Let’s learn to <em>read!</em></h1>
          <p>Every big reader starts with a little sound.</p>
        </div>

        <div className="workspace">
          <aside className="level-panel">
            <div className="panel-heading"><div><span className="section-kicker">YOUR READING JOURNEY</span><h2>Pick a level</h2></div><span className="heading-sparkle">✳</span></div>
            <nav className="levels" aria-label="Reading levels">
              {LEVELS.map((item, index) => (
                <button key={item.name} className={`level-button ${progress.level === index ? 'active' : ''}`}
                  aria-current={progress.level === index ? 'step' : undefined} onClick={() => startLevel(index)}>
                  <span className="level-icon">{item.icon}</span>
                  <span className="level-copy"><strong>Level {index + 1}</strong><small>{item.name}</small></span>
                  <ArrowRight className="level-arrow" size={17} />
                </button>
              ))}
            </nav>
            <div className="level-tip"><span>💡</span><p><strong>Little tip!</strong><br />Go at your own pace. Every sound is a step forward!</p></div>
          </aside>

          <section className="lesson" aria-label="Reading practice">
            <div className="lesson-top">
              <span className="lesson-label"><span className="lesson-label-dot" /> LEVEL {progress.level + 1} <span className="label-divider">/</span> {level.name.toUpperCase()}</span>
              <span className="lesson-count">{progress.done} <span>/ {total} completed</span></span>
            </div>
            <div className="progress-track" role="progressbar" aria-label="Level progress" aria-valuenow={progress.done} aria-valuemin="0" aria-valuemax={total}>
              <div className="progress-fill" style={{ width: `${progress.done / total * 100}%` }} />
            </div>

            {current ? (
              <>
                <div className="illustration" aria-hidden="true">
                  <span className="doodle doodle-one">✦</span><span className="doodle doodle-two">✳</span>
                  <span className="picture">{current.pic}</span>
                  <span className="doodle doodle-three">✧</span><span className="doodle doodle-four">✦</span>
                </div>
                <div className="word-block">
                  <span className="section-kicker">LET’S SOUND IT OUT</span>
                  <h2 className={current.word.length > 12 ? 'word sentence' : 'word'}>{current.word}</h2>
                  <p>Tap the sounds, then blend them together.</p>
                </div>
                <div className="sound-tiles" aria-label="Sound tiles">
                  {current.sounds.map((sound, index) => (
                    <button className={`sound-tile ${tapped.includes(index) ? 'tapped' : ''}`} key={`${sound}-${index}`}
                      onClick={() => playSound(sound, index)} disabled={busy} aria-label={`Hear sound ${sound.replace('_', ' ')}`}>
                      {sound}<Volume2 size={15} />
                    </button>
                  ))}
                </div>
                <div className="sound-hint"><span>☝️</span> Tap each sound to hear it</div>
                <div className="lesson-actions">
                  <button className="button button-coral" onClick={blend} disabled={busy}><Volume2 size={19} /> Blend it</button>
                  <button className="button button-teal" onClick={listen} disabled={busy}><Mic size={19} /> I read it!</button>
                </div>
              </>
            ) : (
              <div className="complete">
                <div className="illustration"><span className="picture">🏆</span></div>
                <span className="section-kicker">YOU DID IT!</span>
                <h2>Level complete!</h2>
                <p>Look how far you’ve come, superstar. Pick another level to keep going!</p>
                <button className="button button-coral" onClick={() => startLevel(progress.level)}><RotateCcw size={18} /> Practice again</button>
              </div>
            )}
            <p className="feedback" aria-live="polite">{current ? message : 'A big cheer for you! 🎉'}</p>
          </section>
        </div>

        <section className="grownup">
          <div className="grownup-icon">💌</div>
          <div className="grownup-copy"><div className="grownup-title">A little note for grown-ups <span>♥</span></div>
            <p>Listen to your little one read, then let us know how they did. Words that need a little more practice will come back later.</p></div>
          <div className="grownup-actions">
            <button className="parent-button parent-correct" onClick={() => advance(true)} disabled={!current || busy}><Check size={17} strokeWidth={3} /> Got it!</button>
            <button className="parent-button parent-again" onClick={() => advance(false)} disabled={!current || busy}><RotateCcw size={16} /> Try later</button>
          </div>
        </section>
        <footer><span><LockKeyhole size={13} /> {storageError ? 'Progress could not be saved on this device.' : 'Progress stays on this device'}</span><span className="footer-dot">•</span><span>No login or saved recordings</span><span className="footer-heart">Made with <Heart size={12} fill="currentColor" /> for growing minds</span></footer>
      </main>
      <div className="bottom-decoration" aria-hidden="true"><span>✿</span><span>✳</span><span>✿</span></div>
    </div>
  )
}

createRoot(document.getElementById('root')).render(<App />)
