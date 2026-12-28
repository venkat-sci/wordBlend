import assert from 'node:assert/strict'
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { LEVELS, FREE_USE, levelById } from '../src/data/levels.js'
import { SOUND } from '../src/data/sounds.js'

const HERE = dirname(fileURLToPath(import.meta.url))
const ROOT = join(HERE, '..')
const SENTENCE_LEVEL_IDS = ['blends', 'magic-e', 'vowel-teams', 'sight-words']
const LIST_MODE = process.argv.includes('--list')

const seenIds = new Set()
for (const level of LEVELS) {
  assert.ok(!seenIds.has(level.id), `duplicate level id "${level.id}"`)
  seenIds.add(level.id)
  assert.ok(level.name && level.name.length > 0, `level "${level.id}" has empty name`)
  assert.ok(level.icon && level.icon.length > 0, `level "${level.id}" has no icon`)
}

const lowerFree = FREE_USE.map((w) => w.toLowerCase())
let taught = [] // lowercase word values, accumulated level by level
for (let i = 0; i < LEVELS.length; i++) {
  const level = LEVELS[i]
  const levelWords = new Set(level.words.map((w) => w.word.toLowerCase()))
  const wordCounts = new Map()
  for (const w of level.words) {
    wordCounts.set(w.word, (wordCounts.get(w.word) ?? 0) + 1)
    assert.ok(typeof w.pic === 'string' && w.pic.length > 0, `level ${level.id}: word "${w.word}" missing pic`)
    assert.ok(Array.isArray(w.sounds) && w.sounds.length > 0, `level ${level.id}: word "${w.word}" has empty sounds`)
  }
  for (const [word, n] of wordCounts) {
    assert.ok(n === 1, `level ${level.id}: duplicate word "${word}"`)
  }
  taught.push(...levelWords)

  // Sound keys must exist in the SOUND map — level 10 is exempt (whole-word keys)
  if (level.id !== 'sight-words') {
    for (const w of level.words) {
      for (const key of w.sounds) {
        assert.ok(key in SOUND, `level ${level.id}: word "${w.word}" uses sound key "${key}" not in SOUND map`)
      }
    }
  }

  // Sentence rule: tokens must be words taught at this level or earlier, or free-use
  const allowed = new Set([...taught, ...lowerFree])
  const expectedSentences = SENTENCE_LEVEL_IDS.includes(level.id) ? 1 : 0
  assert.equal(level.sentences.length, expectedSentences,
    `level ${level.id}: expected ${expectedSentences} sentence(s), found ${level.sentences.length}`)
  for (const s of level.sentences) {
    for (const token of s.words) {
      const clean = token.toLowerCase().replace(/[.,!?]/g, '')
      if (clean === '') continue // pure punctuation token
      if (!allowed.has(clean)) {
        throw new Error(`check:data: level "${level.id}" sentence "${s.target}" uses un-taught word "${clean}" — only words taught by that level (or the free-use set) may appear`)
      }
    }
  }
}

if (LIST_MODE) {
  const lines = ['# Images needed for Word Blend', '',
    'One webp per word. Golden rules: no text inside the image, square ~512×512, ' +
    'free license (CC0 / emoji fallback covers any gap). The app falls back to the ' +
    'emoji automatically, so missing files are safe.', '']
  let count = 0
  for (const level of LEVELS) {
    lines.push(`## ${level.name}`)
    lines.push('')
    for (const w of level.words) {
      lines.push(`- [ ] \`${w.word}\` — ${w.pic} → \`/images/${w.word}.webp\``)
      count++
    }
    lines.push('')
  }
  const out = join(ROOT, 'docs', 'images', 'needed.md')
  mkdirSync(dirname(out), { recursive: true })
  writeFileSync(out, lines.join('\n'))
  console.log(`check:data: wrote docs/images/needed.md (${count} images)`)
} else {
  console.log('check:data OK')
}
