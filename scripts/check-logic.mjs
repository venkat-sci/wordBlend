import assert from 'node:assert/strict'
import {
  freshLevel,
  advance,
  recycle,
  totalStars,
  loadProgress,
} from '../src/lib/progress.js'

// freshLevel: one shared queue of 0..n-1, counters at zero
assert.deepStrictEqual(freshLevel(3), { queue: [0, 1, 2], done: 0, stars: 0 })
assert.deepStrictEqual(freshLevel(0), { queue: [], done: 0, stars: 0 })

// advance: drop head, increment both counters
assert.deepStrictEqual(advance(freshLevel(3)), { queue: [1, 2], done: 1, stars: 1 })

// recycle: wrap head to the end, counters untouched
assert.deepStrictEqual(recycle(freshLevel(3)), { queue: [1, 2, 0], done: 0, stars: 0 })

// advance on an empty queue is safe: no negative counters, no NaN
assert.deepStrictEqual(advance({ queue: [], done: 2, stars: 2 }), { queue: [], done: 2, stars: 2 })

// totalStars: sum stars across every level state
assert.equal(
  totalStars({ levels: { a: { queue: [], done: 2, stars: 2 }, b: { queue: [0], done: 0, stars: 1 } } }),
  3,
)
assert.equal(totalStars({ levels: {} }), 0)

// loadProgress with no localStorage present (node) returns a clean default
// — Review Focus #3: the load path must be guarded and never throw
assert.deepStrictEqual(loadProgress(), { levels: {} })

console.log('check:logic OK')
