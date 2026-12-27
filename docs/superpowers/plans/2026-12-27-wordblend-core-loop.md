# Word Blend Core Loop — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the one-file "Sound Steps" app into a data-driven, 10-level decode-first phonics app with three games (Blend It, Build It, Sentence Builder), a sliding indicator, image-with-emoji-fallback, and per-level progress with a recycle queue.

**Architecture:** `src/main.jsx` becomes a thin shell; curriculum moves to `src/data/levels.js`; the three games, the slide indicator, and picture/parent-dock primitives become small components. Pure queue logic and a data validator live in `src/lib/` + `scripts/` and are checked by plain node scripts (no test framework, per spec). Verification of UI is a Playwright browser walk.

**Tech Stack:** React 19, Vite 6, lucide-react, Web Speech API (TTS + optional SpeechRecognition), localStorage, CSS-only animation. **No new runtime dependencies.**

**Spec:** `docs/superpowers/specs/2026-12-27-wordblend-core-loop-design.md`

## Global Constraints

- No new runtime dependencies (CSS-only animation; no router; no test framework).
- Fresh localStorage key `wordblend-progress-v2`; do **not** migrate the old `sound-steps-progress` key.
- Free-use word set (sentences may use these before level 10): `the, is, I, a, and, it, can, we, big, my` — single source of truth in `src/data/levels.js` as `FREE_USE`, and the validator must use that exact set.
- Progress model: one shared queue per level; a word completes in **any** mode she picks (correct → 1 star + advance; missed → recycle to end of queue). Level is complete when its queue is empty. No per-mode double requirement, no level gating.
- TTS digraphs speak via approximate phoneme strings from the `SOUND` map (`sh`,`ch`,`th`,`ck`,`ng`,`tr`,`st`,`fl`,`bl`,`cr`,`br`,`dr`,`sp`,`ai`,`ee`,`oa`,`oo`,`ar`,`or`,`er`,`ir`,`a_e`,`i_e`,`o_e`,`u_e`). Missing key degrades to speaking the raw letters.
- Target: iPad Safari — large tap targets, small on-screen text; must not break on desktop.
- Mic only works on localhost/HTTPS; parent ✓/↩ is the guaranteed path and must always be usable.
- Images: `/images/{word}.webp` with automatic emoji fallback; no text inside images; square ~512×512 webp.
- Sentences are only on levels 5, 6, 7, 10. Build It is on levels 2–9. Level 1 is Blend-only; level 10 is whole-word (no sound tiles) + sentences.

## Review Focus

These are the inputs the spec implies but no happy-path walk exercises; each line gets a pinned test in its owning task.

1. **A missing/404 image** → `Picture` must show the emoji with no broken-image icon, not a flashing `<img>`. (Task 3)
2. **Mic unavailable, denied, or on `http://`** → Blend It / Build It must still be completable via parent ✓/↩ without blocking or crashing. (Tasks 4, 5)
3. **Corrupt/absent localStorage** → the progress loader returns a clean default and never throws; the app still renders level 1. (Task 2)
4. **A sentence using an un-taught word** → `check:data` fails loudly naming the level, word, and token. (Task 1)
5. **Slide indicator when `activeIndex` is out of range or the window resizes** → indicator hides (no NaN/overflow) and re-measures on resize. (Task 3)

---

## File map

- Create: `src/data/sounds.js` — `SOUND` map (moved from `main.jsx`) + `soundText`, `blendText`.
- Create: `src/data/levels.js` — `LEVELS` (10 levels, data-only) + `FREE_USE` + `levelById`.
- Create: `scripts/check-data.mjs` — node validator + `--list` image manifest; Create: `docs/images/needed.md` (generated).
- Create: `src/lib/progress.js` — pure queue ops + guarded localStorage; Create: `scripts/check-logic.mjs` (node assertions on the pure ops).
- Create: `src/lib/speak.js` — TTS wrapper with a swap point for recorded voice.
- Create: `src/components/SlideIndicator.jsx`, `Picture.jsx`, `BlendGame.jsx`, `BuildGame.jsx`, `SentenceGame.jsx`, `ParentDock.jsx`, `LevelPanel.jsx`, `Lesson.jsx`.
- Modify: `src/main.jsx` (shell + routing), `src/styles.css` (append component CSS), `package.json` (`check:data`, `check:logic`), `README.md`.
- Create: `public/images/.gitkeep`.

---

### Task 1: Curriculum data, sounds map, validator, image manifest

**Files:**
- Create: `src/data/sounds.js`, `src/data/levels.js`, `scripts/check-data.mjs`, `docs/images/needed.md`, `public/images/.gitkeep`
- Modify: `package.json`

**Interfaces:**
- Produces:
  - `sounds.js`: `export const SOUND` (string→string), `export function soundText(key)`, `export function blendText(sounds)`.
  - `levels.js`: `export const LEVELS` (array of level objects), `export const FREE_USE` (string[], lowercase), `export function levelById(id)`.
    - Level object: `{ id, name, subtitle, icon, modes: string[], words: [{ word, sounds: string[], pic }], sentences: [{ target, words: string[] }] }` where `modes` ∈ `['blend','build','sentence']`, `pic` is an emoji string, and `sentences` is `[]` for levels 1–4, 8, 9.

- [ ] **Step 1: Write `src/data/sounds.js`**

Move the existing `SOUND` object from `src/main.jsx` (lines 6–12) here and extend it so every key used by the levels below exists:
all single letters `a–z`; digraphs `sh,ch,th,ck,ng`; blends `tr,st,fl,bl,cr,br,dr,sp`; vowel teams `ai,ee,oa,oo`; bossy-r `ar,or,er,ir`; magic-e `a_e,i_e,o_e,u_e`. Keep the existing phoneme values where present. Add `soundText(key){ return SOUND[key] ?? key }` and `blendText(sounds){ return sounds.map(soundText).join(' ') }`.

- [ ] **Step 2: Write `src/data/levels.js` with this exact content**

```js
export const FREE_USE = ['the','is','i','a','and','it','can','we','big','my']

export const LEVELS = [
  { id:'sounds', name:'Letter Sounds', subtitle:'Meet the sounds', icon:'🌱', modes:['blend'], sentences:[],
    words:[
      { word:'s', sounds:['s'], pic:'🐍' },{ word:'a', sounds:['a'], pic:'🍎' },
      { word:'t', sounds:['t'], pic:'🐢' },{ word:'p', sounds:['p'], pic:'🐷' },
      { word:'i', sounds:['i'], pic:'🐛' },{ word:'n', sounds:['n'], pic:'🥜' },
      { word:'m', sounds:['m'], pic:'🌙' },{ word:'d', sounds:['d'], pic:'🐶' },
    ] },
  { id:'cvc', name:'CVC Words', subtitle:'Put sounds together', icon:'☀️', modes:['blend','build'], sentences:[],
    words:[
      { word:'cat', sounds:['c','a','t'], pic:'🐱' },{ word:'pig', sounds:['p','i','g'], pic:'🐷' },
      { word:'sun', sounds:['s','u','n'], pic:'☀️' },{ word:'dog', sounds:['d','o','g'], pic:'🐶' },
      { word:'bed', sounds:['b','e','d'], pic:'🛏️' },{ word:'bus', sounds:['b','u','s'], pic:'🚌' },
      { word:'big', sounds:['b','i','g'], pic:'🐘' },{ word:'map', sounds:['m','a','p'], pic:'🗺️' },
    ] },
  { id:'digraphs', name:'sh ch th', subtitle:'Sounds that team up', icon:'🌼', modes:['blend','build'], sentences:[],
    words:[
      { word:'fish', sounds:['f','i','sh'], pic:'🐟' },{ word:'chip', sounds:['ch','i','p'], pic:'🍟' },
      { word:'ship', sounds:['sh','i','p'], pic:'🚢' },{ word:'bath', sounds:['b','a','th'], pic:'🛁' },
      { word:'thin', sounds:['th','i','n'], pic:'📏' },{ word:'sock', sounds:['s','o','ck'], pic:'🧦' },
      { word:'shop', sounds:['sh','o','p'], pic:'🏪' },{ word:'chop', sounds:['ch','o','p'], pic:'🥕' },
    ] },
  { id:'final-ck-ng', name:'ck and ng', subtitle:'Sounds at the end', icon:'🧦', modes:['blend','build'], sentences:[],
    words:[
      { word:'duck', sounds:['d','u','ck'], pic:'🦆' },{ word:'chick', sounds:['ch','i','ck'], pic:'🐣' },
      { word:'kick', sounds:['k','i','ck'], pic:'👟' },{ word:'lock', sounds:['l','o','ck'], pic:'🔒' },
      { word:'milk', sounds:['m','i','l','ck'], pic:'🥛' },{ word:'song', sounds:['s','o','n','g'], pic:'🎵' },
      { word:'bank', sounds:['b','a','n','g'], pic:'🏦' },{ word:'ink', sounds:['i','n','k'], pic:'🖋️' },
    ] },
  { id:'blends', name:'Blends', subtitle:'Slide two sounds', icon:'🚂', modes:['blend','build','sentence'],
    words:[
      { word:'flag', sounds:['fl','a','g'], pic:'🚩' },{ word:'stop', sounds:['st','o','p'], pic:'🚦' },
      { word:'spin', sounds:['sp','i','n'], pic:'🌪️' },{ word:'blue', sounds:['bl','u','e'], pic:'💙' },
      { word:'crab', sounds:['cr','a','b'], pic:'🦀' },{ word:'trap', sounds:['tr','a','p'], pic:'🪤' },
      { word:'brick', sounds:['br','i','c','k'], pic:'🧱' },{ word:'drum', sounds:['dr','u','m'], pic:'🥁' },
    ],
    sentences:[ { target:'The dog is big.', words:['The','dog','is','big','.'] } ] },
  { id:'magic-e', name:'Silent-e', subtitle:'The magic e', icon:'✨', modes:['blend','build','sentence'],
    words:[
      { word:'cake', sounds:['c','a_e','k'], pic:'🍰' },{ word:'bike', sounds:['b','i_e','k'], pic:'🚲' },
      { word:'ride', sounds:['r','i_e','d'], pic:'🏇' },{ word:'home', sounds:['h','o_e','m'], pic:'🏠' },
      { word:'line', sounds:['l','i_e','n'], pic:'➰' },{ word:'rope', sounds:['r','o_e','p'], pic:'🪢' },
      { word:'cute', sounds:['c','u_e','t'], pic:'🧸' },{ word:'kite', sounds:['k','i_e','t'], pic:'🪁' },
    ],
    sentences:[ { target:'We ride a bike.', words:['We','ride','a','bike','.'] } ] },
  { id:'vowel-teams', name:'Vowel Teams', subtitle:'Two vowels walk together', icon:'🌈', modes:['blend','build','sentence'],
    words:[
      { word:'rain', sounds:['r','ai','n'], pic:'🌧️' },{ word:'tree', sounds:['tr','ee'], pic:'🌳' },
      { word:'boat', sounds:['b','oa','t'], pic:'⛵' },{ word:'moon', sounds:['m','oo','n'], pic:'🌙' },
      { word:'seed', sounds:['s','ee','d'], pic:'🌱' },{ word:'coat', sounds:['c','oa','t'], pic:'🧥' },
      { word:'see', sounds:['s','ee'], pic:'👀' },{ word:'book', sounds:['b','oo','k'], pic:'📚' },
    ],
    sentences:[ { target:'I see the rain.', words:['I','see','the','rain','.'] } ] },
  { id:'bossy-r', name:'Bossy R', subtitle:'R makes vowels say rrr', icon:'⭐', modes:['blend','build'], sentences:[],
    words:[
      { word:'car', sounds:['c','ar'], pic:'🚗' },{ word:'fork', sounds:['f','or'], pic:'🍴' },
      { word:'star', sounds:['st','ar'], pic:'⭐' },{ word:'corn', sounds:['c','or'], pic:'🌽' },
      { word:'bird', sounds:['b','ir','d'], pic:'🐦' },{ word:'shirt', sounds:['sh','ir','t'], pic:'👕' },
      { word:'fern', sounds:['f','er','n'], pic:'🌿' },{ word:'horn', sounds:['h','or','n'], pic:'📯' },
    ] },
  { id:'word-families', name:'Word Families', subtitle:'-at -og -en -ub', icon:'🪵', modes:['blend','build'], sentences:[],
    words:[
      { word:'hat', sounds:['h','a','t'], pic:'🎩' },{ word:'log', sounds:['l','o','g'], pic:'🪵' },
      { word:'hen', sounds:['h','e','n'], pic:'🐔' },{ word:'cub', sounds:['c','u','b'], pic:'🐻' },
      { word:'rig', sounds:['r','i','g'], pic:'🚤' },{ word:'run', sounds:['r','u','n'], pic:'🏃' },
      { word:'bat', sounds:['b','a','t'], pic:'🦇' },{ word:'ten', sounds:['t','e','n'], pic:'🖐️' },
    ] },
  { id:'sight-words', name:'Sight Words', subtitle:'Read them whole', icon:'🚀', modes:['blend','sentence'],
    words:[
      { word:'the', sounds:['the'], pic:'📖' },{ word:'and', sounds:['and'], pic:'➕' },
      { word:'you', sounds:['you'], pic:'👉' },{ word:'my', sounds:['my'], pic:'🙋' },
      { word:'can', sounds:['can'], pic:'🥫' },{ word:'one', sounds:['one'], pic:'1️⃣' },
      { word:'two', sounds:['two'], pic:'2️⃣' },{ word:'like', sounds:['like'], pic:'👍' },
    ],
    sentences:[ { target:'I can read a big book.', words:['I','can','read','a','big','book','.'] } ] },
]

export function levelById(id){ return LEVELS.find((l) => l.id === id) }
```

Note: level 10 (`sight-words`) `sounds` arrays are single whole-word keys (`['the']`) — Blend It treats a 1-element whole-word "sounds" array as a whole-word tile (no letter tiles); this is the whole-word sight-word rule. `check:data` exempts level 10 from the "sounds are letter/digraph keys" check.

- [ ] **Step 3: Write `scripts/check-data.mjs`**

Plain node, `node:assert`. Import `LEVELS, FREE_USE` from `../src/data/levels.js` and `SOUND` from `../src/data/sounds.js`. On run (no flag) it must:
- assert every level has unique `id`, a non-empty `name`, and `icon`.
- assert each `word` has a `pic` string and a non-empty `sounds` array; assert no two words in a level share `word`.
- for levels 1–9, assert every `sounds` key exists in `SOUND` (level 10 exempt — whole-word keys).
- **sentence rule:** for each level, compute `taught = union of all `word` values from levels at index ≤ this level` (lowercased) plus `FREE_USE` (lowercased); for each sentence, every token (lowercased, punctuation `.`/`,` stripped) must be in `taught`. On failure, throw an error naming `level id`, `word`, and `offending token`.
- assert levels 1–4,8,9 have `sentences: []` and levels 5,6,7,10 have exactly one sentence.
- print `check:data OK` on success.
With `--list`: write `docs/images/needed.md` listing, per word, its `word`, `pic`, level name, and target path `/images/{word}.webp` (one line each, grouped by level), and print the count. Do **not** overwrite other content; regenerate the whole file each run.

- [ ] **Step 4: Wire the script + create the empty image dir**

Add to `package.json` → `scripts`: `"check:data": "node scripts/check-data.mjs"`, `"check:logic": "node scripts/check-logic.mjs"`. Create `public/images/.gitkeep` (empty).

- [ ] **Step 5: Run the validator (Review Focus #4)**

Run: `pnpm check:data` — expect `check:data OK`. Then deliberately break a sentence to confirm it fails loudly (e.g. change `The dog is big.` → `The frog is big.`, run, confirm the error names the level + token, then revert). Run: `pnpm check:data --list` — expect `docs/images/needed.md` created and a word count printed (~72).

- [ ] **Step 6: Commit**

```bash
git add src/data/sounds.js src/data/levels.js scripts/check-data.mjs package.json docs/images/needed.md public/images/.gitkeep
git commit -m "Add 10-level curriculum data, sounds map, and data validator

Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

### Task 2: Pure queue logic + guarded progress store

**Files:**
- Create: `src/lib/progress.js`, `scripts/check-logic.mjs`

**Interfaces:**
- Consumes: `LEVELS`, `levelById` from `src/data/levels.js` (for word counts).
- Produces:
  - `export const STORAGE_KEY = 'wordblend-progress-v2'`
  - `export function freshLevel(wordCount)` → `{ queue:[0..n-1], done:0, stars:0 }`
  - `export function advance(state)` → new state: drop head of `queue`, `done+1`, `stars+1` (no-op-ish safe if queue empty: returns `{...state, queue:[]}` with counters unchanged)
  - `export function recycle(state)` → new state: move head to end of `queue`; counters unchanged
  - `export function totalStars(progress)` → number (sum of `state.stars` over `progress.levels`)
  - `export function loadProgress()` → `{ levels: {} }` on missing/corrupt; otherwise parsed object
  - `export function saveProgress(progress)` → `boolean` (false + console.warn on failure)
  - The pure fns (`freshLevel`,`advance`,`recycle`,`totalStars`) must not touch `localStorage` so they import cleanly in node.

- [ ] **Step 1: Write the failing node assertions in `scripts/check-logic.mjs`**

`node:assert/strict`. Import the pure fns from `../src/lib/progress.js`. Assert:
- `freshLevel(3)` deep-equals `{queue:[0,1,2],done:0,stars:0}`.
- `advance(freshLevel(3))` → `{queue:[1,2],done:1,stars:1}`.
- `recycle(freshLevel(3))` → `{queue:[1,2,0],done:0,stars:0}` (head wrapped to end).
- `advance` on an empty-queue state (`{queue:[],done:2,stars:2}`) leaves `done`/`stars` at 2 and `queue` `[]` (no negative/NaN).
- `totalStars({levels:{a:{queue:[],done:2,stars:2},b:{queue:[0],done:0,stars:1}}})` → `3`.
- `loadProgress()` with no localStorage present returns `{levels:{}}` (guard: the script runs in node where `localStorage` is undefined — this proves the load path is guarded, Review Focus #3).

Run: `pnpm check:logic` — expect FAIL (functions not defined).

- [ ] **Step 2: Implement `src/lib/progress.js`**

Pure ops first. `loadProgress`: `try { parse localStorage.getItem(STORAGE_KEY) }` guarding for `typeof localStorage === 'undefined'` and JSON errors → return `{ levels:{} }`; on parse, if not a plain object with a `levels` object, return default. `saveProgress`: `try { localStorage.setItem(STORAGE_KEY, JSON.stringify(progress)); return true } catch(e){ console.warn(...); return false }`. Do not store `totalStars` (derive it).

- [ ] **Step 3: Run assertions (Review Focus #3)**

Run: `pnpm check:logic` — expect PASS, including the no-localStorage load case.

- [ ] **Step 4: Commit**

```bash
git add src/lib/progress.js scripts/check-logic.mjs
git commit -m "Add pure queue/progress logic with guarded localStorage

Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

### Task 3: `SlideIndicator` + `Picture` primitives

**Files:**
- Create: `src/components/SlideIndicator.jsx`, `src/components/Picture.jsx`
- Modify: `src/styles.css` (append `.tile-stage`, `.slide-bar`, `.picture-*` rules)

**Interfaces:**
- Produces:
  - `<SlideIndicator rowRef activeIndex />` — `rowRef` is a React ref to the flex `.tile-row`; renders `<span class="slide-bar">` absolutely positioned inside a `.tile-stage` wrapper, gliding under child `activeIndex`. Hidden when `activeIndex` is `null`/`< 0`/`>= children.length` or the target has zero width (Review Focus #5). Re-measures on `resize`.
  - `<Picture src emoji revealed />` — shows `emoji` as the base layer; an `<img src>` overlays it, `opacity:0→1` on `onload`, removed on `onError` so the emoji never flashes a broken icon (Review Focus #1). When `revealed` is `false`, render a neutral "?" placeholder box instead (used for "picture hidden until decoded").

- [ ] **Step 1: Write `Picture.jsx` + its CSS, and pin the 404 fallback (Review Focus #1)**

Component as above. In `styles.css` add `.picture{position:relative;...}` `.picture img{position:absolute;inset:0;opacity:0;transition:opacity .25s}` `.picture img.loaded{opacity:1}` `.picture-placeholder{...? box...}`. The img starts `opacity:0`; add `.loaded` in an `onLoad` handler; `onError` → set a `broken` state that unmounts the `<img>` (emoji remains visible underneath).

- [ ] **Step 2: Write `SlideIndicator.jsx` + its CSS, and pin the guard (Review Focus #5)**

`useLayoutEffect` on `activeIndex` + a `resize` listener: read `rowRef.current.children[activeIndex]`; if valid and width>0 set the bar's inline `left`/`width` from the tile's `offsetLeft`/`offsetWidth`, else set `display:none`. `left`/`width` animate via a CSS transition on `.slide-bar{position:absolute;transition:all .18s ease}`. Bar is the last child of `.tile-stage` (which is `position:relative`); the `.tile-row` inside it holds the tiles. Do not make the bar a child of `.tile-row` (that would shift the child index).

- [ ] **Step 3: Browser check**

Run `pnpm dev`. Drop a quick probe into a scratch route or the existing page: render a `.tile-stage` with a `.tile-row` of 4 tiles + `<SlideIndicator>`, and a `<Picture src="/images/fish.webp" emoji="🐟" revealed>`. Verify:
- missing `/images/fish.webp` → 🐟 shown, no broken-image icon, no layout jump.
- cycling `activeIndex` 0→3 glides the bar; setting it to `7` (out of range) hides the bar; resize the window and the bar stays aligned to its tile.

- [ ] **Step 4: Commit**

```bash
git add src/components/SlideIndicator.jsx src/components/Picture.jsx src/styles.css
git commit -m "Add SlideIndicator and Picture (emoji-fallback) primitives

Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

### Task 4: `speak.js` + `BlendGame` (core loop)

**Files:**
- Create: `src/lib/speak.js`, `src/components/BlendGame.jsx`
- Modify: `src/styles.css` (append blend/tile/pop/flip/sparkle CSS)

**Interfaces:**
- Consumes: `soundText`,`blendText` (Task 1); `Picture`, `SlideIndicator` (Task 3).
- Produces:
  - `speak.js`: `export function canSpeak()`, `export function speak(text, rate=0.8)` (boolean; cancels any in-flight utterance before speaking; returns `false` if `window.speechSynthesis` missing), `export function speakWord(word)`, `export function speakSounds(sounds)`. Module-level `export function setVoiceOverride(fn)` — `speak()` consults it first (the recorded-voice swap point; no-op while unset).
  - `BlendGame({ word, solved, onSolved })` — `word` is a level word object; `solved` is Lesson's solved flag; `onSolved()` fires when the mic hears the target word exactly. Renders: picture row (`.tile-stage` with letter tiles + `<SlideIndicator>`), a **"?" hidden picture** until `solved` (then `<Picture revealed>`), the **Blend it** button (glides the indicator under each letter in time with `speakSounds`), and a mic button (word-level only). Parent ✓/↩ live in `ParentDock` (Task 7), not here.
    - **Whole-word sight mode:** when `word.sounds.length === 1 && word.sounds[0].length > 1` (level 10), show one big word tile + `<Picture>` instead of letter tiles; no per-letter glide.

- [ ] **Step 1: Write `speak.js`** (as above). No test framework; correctness is exercised in the browser walk below. Keep `speak` cancel-then-speak so two utterances never overlap.

- [ ] **Step 2: Write `BlendGame.jsx`**

State: `tapped: number[]`, `phase: 'idle' | 'blending' | 'done'`, `indicatorIndex`. Tile tap → `speakSounds([sounds[i]])`, add to `tapped`, set `indicatorIndex=i`. **Blend it** → `phase='blending'`; schedule a timer per letter (~500–650ms, same heuristic as the old code) that sets `indicatorIndex` to each letter and speaks it; after the last, `speakWord(word.word)` and `phase='done'`. When `solved` becomes true: `<Picture revealed>` (flip-in), cancel any timers. Mic: `SpeechRecognition` for the target word; on exact match (lowercased, stripped of non-letters) call `onSolved()`; on miss, set a friendly message and stop. All timers stored in a ref and cleared on unmount/level change (prevents a blend timer firing after navigation).

- [ ] **Step 3: Browser walk (Review Focus #2 — mic optional)**

Run `pnpm dev`, open a level-2 word. Verify:
- tapping a tile speaks its sound and pops it; the indicator jumps to it.
- **Blend it** glides the indicator under c→a→t in time with audio, then speaks "cat".
- picture is a "?" until success; after parent ✓ (via the dock — see Task 7) it flips in and a star is earned.
- with mic: saying "cat" advances; on a mic-less/denied/`http` page the mic button reports gracefully and **parent ✓/↩ still complete the word** (never blocks).

- [ ] **Step 4: Commit**

```bash
git add src/lib/speak.js src/components/BlendGame.jsx src/styles.css
git commit -m "Add TTS wrapper and Blend It decode game with sliding indicator

Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

### Task 5: `BuildGame` (hear → spell from shuffled tiles)

**Files:**
- Create: `src/components/BuildGame.jsx`
- Modify: `src/styles.css` (append slot/shake CSS)

**Interfaces:**
- Consumes: `speakWord`,`speakSounds` (Task 4); `Picture`, `SlideIndicator` (Task 3).
- Produces: `BuildGame({ word, solved, onSolved })` —
  - **Hear it** button → `speakWord(word.word)`.
  - A bank of **shuffled** sound tiles and a row of empty slots (`.tile-stage` + `<SlideIndicator>` over slots). Tapping a bank tile places it in the next empty slot, speaks its sound, and glides the indicator to that slot; tapping a filled slot returns it to the bank.
  - When all slots filled and the sequence equals `word.sounds`: reveal `<Picture>` + star via `onSolved()`; else gentle shake, tiles return to bank, try again.
  - Whole-word sight mode (level 10) is not offered here (L10 has no `build` mode), so this game only renders multi-tile words.

- [ ] **Step 1: Write `BuildGame.jsx`** as above. Bank shuffle is stable-per-word (seed by word so a re-render doesn't reshuffle mid-attempt); attempts are uncapped.

- [ ] **Step 2: Browser walk**

Run `pnpm dev`, level-5 "flag": Hear it speaks "flag"; place fl→a→g in order → correct (word + 🚩 + star). Place out of order → shake, tiles return. Verify the indicator glides to the filled slot and picture reveals on success.

- [ ] **Step 3: Commit**

```bash
git add src/components/BuildGame.jsx src/styles.css
git commit -m "Add Build It spell-a-heard-word game with sliding slots

Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

### Task 6: `SentenceGame` (shuffled words → Check with karaoke)

**Files:**
- Create: `src/components/SentenceGame.jsx`
- Modify: `src/styles.css` (append slot-row/karaoke CSS)

**Interfaces:**
- Consumes: `speak` (Task 4); `SlideIndicator` (Task 3); `levelById` (Task 1, to pull the level's `sentences[0]`).
- Produces: `SentenceGame({ level, solved, onSolved })` —
  - A slot row matching `level.sentences[0].words` (words + punctuation tokens) and a **shuffled bank** of the same tokens. Tapping a bank token fills the next empty slot and `speak()`s it; tapping a filled slot returns it to the bank.
  - **Check** button: if the filled row exactly equals the target, `speak()` the whole sentence while the `<SlideIndicator>` glides word-by-word over the slots (karaoke), then `onSolved()` (star). If not, "so close, try again" — no penalty, and parent ↩ can recycle the level.

- [ ] **Step 1: Write `SentenceGame.jsx`** as above. Karaoke: one timer per word (700–900ms) driving `indicatorIndex` in sync with `speak(target)`; cancel timers on unmount.

- [ ] **Step 2: Browser walk**

Run `pnpm dev`, level-6 sentence "We ride a bike.": shuffle bank → fill slots in order → Check reads the sentence with the indicator gliding under each word; star on success. Wrong order → "try again", no penalty.

- [ ] **Step 3: Commit**

```bash
git add src/components/SentenceGame.jsx src/styles.css
git commit -m "Add Sentence Builder with karaoke sentence read-out

Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

### Task 7: `ParentDock`, `Lesson` shell + mode chips, `LevelPanel`, `main.jsx` wiring

**Files:**
- Create: `src/components/ParentDock.jsx`, `src/components/Lesson.jsx`, `src/components/LevelPanel.jsx`
- Modify: `src/main.jsx` (shell + routing only), `src/styles.css`

**Interfaces:**
- Consumes: `LEVELS`,`levelById` (Task 1); `loadProgress`,`saveProgress`,`freshLevel`,`advance`,`recycle`,`totalStars` (Task 2); `BlendGame`,`BuildGame`,`SentenceGame`,`Picture` (Tasks 3–6).
- Produces:
  - `ParentDock({ onCheck, onAgain, disabled })` — the grown-up box: **"Got it!"** → `onCheck`, **"Try later"** → `onAgain`, always visible.
  - `Lesson({ level, state, onAdvance, onRecycle })` — owns `mode` (default `'blend'`, a chip row when `level.modes.length > 1`, re-pickable per word) and `solved` (reset per word). Renders the active game (Blend/Build/Sentence by `mode`) + `ParentDock`. `onCheck` → `solved=true` then `onAdvance()`; `onAgain` → `onRecycle()`. The game's `onSolved` also sets `solved` then calls `onAdvance()`.
  - `LevelPanel({ levels, activeId, onPick, stars })` — the level list (generalized from the old `level-button` markup).

- [ ] **Step 1: Write `ParentDock.jsx`, `LevelPanel.jsx`, `Lesson.jsx`** as above. In `Lesson`, the current word is `level.words[state.queue[0]]` (or the level's `sentences[0]` when mode is `'sentence'`). On `onAdvance`/`onRecycle` the parent (`main.jsx`) mutates progress (Task 2 ops) and the queue naturally advances/wraps; `solved` and `mode` stay where she left them except `solved` resets each new word.

- [ ] **Step 2: Rewrite `src/main.jsx` to shell + routing only**

`App` holds `progress` (from `loadProgress()`), persists on change via `saveProgress`. Active level = `progress.levels[activeId]` (initialize with `freshLevel(level.words.length)` on first pick). Renders header (keep the star pill using `totalStars(progress)`), `LevelPanel`, and `Lesson` for the active level, passing `onAdvance`/`onRecycle` that call `advance`/`recycle` on that level's state. Remove the old inline `SOUND`, `LEVELS`, `initialProgress`, `speak`, and game markup — they've all moved to their new homes. Keep the visual shell (header, footer, intro) intact.

- [ ] **Step 3: Full browser walk (end-to-end, Review Focus #3)**

Run `pnpm dev`. For levels 1, 2, 5, 6, 10 verify:
- chips switch Blend/Build/Sentence (levels with >1 mode); default is Blend.
- parent ✓ → picture reveals, star increments, next word in queue; parent ↩ → same word returns to the **end** of the queue (complete the queue and see the recycled word come back).
- empty the queue → the existing "Level complete / Practice again" screen.
- reload the page → progress (stars + queue position) persists from `wordblend-progress-v2`.

- [ ] **Step 4: Commit**

```bash
git add src/components/ParentDock.jsx src/components/Lesson.jsx src/components/LevelPanel.jsx src/main.jsx src/styles.css
git commit -m "Wire shell, mode chips, parent dock, and per-level progress

Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

### Task 8: Build + README, final gate

**Files:**
- Modify: `README.md`

**Interfaces:** none new.

- [ ] **Step 1: `pnpm build` must pass**

Run: `pnpm build` — expect a clean production build (confirms the `main.jsx` rewrite imports resolve and there are no dangling references to the old inline code).

- [ ] **Step 2: Update `README.md`**

Replace the "Sound Steps" narrative with the Word Blend story: the 10-level path, the three games, "how her practice works" (recycle queue, parent ✓/↩, mic optional on localhost/HTTPS), and the image note (drop free-license `webp`s into `public/images/`; see `docs/images/needed.md`; emoji fallback covers any gap).

- [ ] **Step 3: Final checks**

Run `pnpm check:data`, `pnpm check:logic`, and `pnpm build` — all green.

- [ ] **Step 4: Commit**

```bash
git add README.md
git commit -m "Document Word Blend core loop and image workflow

Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

## Out of scope (later stages — do not build here)

PWA / iPad install + Netlify/Vercel deploy; parent mastery page, reset, and "add your own words" form (static = localStorage, no backend); level-completion treats / games; recorded custom voice (the `setVoiceOverride` seam is in place for it); the actual `webp` image files (the hook + `docs/images/needed.md` are the deliverable — parent sources images separately, no text inside, square ~512×512).

## Self-review notes

- **Spec coverage:** 10-level data (T1), recycle queue + shared-queue/one-star model (T2), image hook + manifest (T1 `--list`, T3 `Picture`), TTS + digraphs (T4), Blend/Build/Sentence games (T4/T5/T6), sliding indicator letters+words (T3, used in T4–T6), parent ✓/↩ always present (T7), "data first" (T1), iPad/`check` gates (T8). Later-stage items are explicitly excluded.
- **Type consistency:** `word` = level word object `{word,sounds,pic}` everywhere; `state` = level-progress object from T2; `onSolved`/`onCheck`/`onAgain` are `() => void`; `SlideIndicator` is always `rowRef`+`activeIndex`; `Picture` is always `src`+`emoji`+`revealed`.
- **Proportion:** the data block in T1 is the deliverable itself (the spec's "data first"), so it's long by design; the rest of the plan carries signatures + one check per task, not full component bodies.
