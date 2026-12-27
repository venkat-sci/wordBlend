// Pure queue/progress logic for Word Blend. The pure fns never touch
// localStorage so they import cleanly in node (checked by scripts/check-logic.mjs).

export const STORAGE_KEY = 'wordblend-progress-v2'

// One shared queue per level: 0..n-1, counters start at zero.
export function freshLevel(wordCount) {
  return {
    queue: Array.from({ length: wordCount }, (_, i) => i),
    done: 0,
    stars: 0,
  }
}

// Correct: drop the head, count it done, add a star.
// Safe on an empty queue (returns counters unchanged).
export function advance(state) {
  if (state.queue.length === 0) return { ...state, queue: [] }
  return {
    queue: state.queue.slice(1),
    done: state.done + 1,
    stars: state.stars + 1,
  }
}

// Missed: wrap the head to the end so it comes around again. Counters unchanged.
export function recycle(state) {
  if (state.queue.length === 0) return { ...state, queue: [] }
  const [head, ...rest] = state.queue
  return { ...state, queue: [...rest, head] }
}

// Total stars across all level states. Derived, never stored.
export function totalStars(progress) {
  const levels = progress?.levels ?? {}
  return Object.values(levels).reduce((sum, s) => sum + (s.stars ?? 0), 0)
}

// Guarded load: returns a clean default on missing storage, undefined
// localStorage (node), or corrupt/absent shape. Never throws.
export function loadProgress() {
  if (typeof localStorage === 'undefined') return { levels: {} }
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw == null) return { levels: {} }
    const parsed = JSON.parse(raw)
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed) && typeof parsed.levels === 'object' && parsed.levels !== null && !Array.isArray(parsed.levels)) {
      return parsed
    }
    return { levels: {} }
  } catch {
    return { levels: {} }
  }
}

// Guarded save: true on success, false + console.warn on failure.
export function saveProgress(progress) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress))
    return true
  } catch (e) {
    console.warn('progress: could not save', e)
    return false
  }
}
