# Word Blend — Core Teaching Loop (Design)

**Date:** 2026-12-27
**Status:** Proposed
**Stage:** B of the Word Blend roadmap — curriculum data + teaching loop. PWA, parent dashboard, custom-word form, level-completion treats, and deploy are **later stages** (see Out of scope).

## Intent and why

A 6-year-old (1st grade) is learning to read with a parent at her side. The app must make her **decode** — sounds to word — instead of guessing from a picture: the picture stays hidden until she reads the word. The curriculum follows true 1st-grade order, letter sounds → CVC → sh/ch/th/ck → blends → silent-e → vowel teams → sight words, expressed as 10 levels. A parent ✓/↩ is always available; missed words return later. Practice is meant to feel alive: a sliding indicator glides under each letter while blending and under each word while reading sentences.

## Goals

- 10-level curriculum as **data** (words, pictures, sounds, sentences — no lesson content)
- **Blend It** (decode-first) as the core game of every level
- **Build It**: hear a word, then tap shuffled sound tiles in order to spell it
- **Sentence Builder**: tap shuffled word tiles into slots; Check reads the full sentence with karaoke highlighting
- **Sliding indicator** under letters (blending) and words (sentence check)
- **Images**: `/images/{word}.webp` with automatic emoji fallback, plus a generated list of every image file needed
- Keep and generalize the existing progress/stars/queue mechanics; parent dock always visible
- Data sanity check as a script (sentences only use patterns already taught)

## Non-goals (this stage)

- PWA / install to iPad home screen; Netlify/Vercel deploy config
- Parent mastery page, reset, "add your own words" form
- Level-completion treats / games (user: later stage — end-of-level celebration is out)
- Recorded custom voice (the TTS layer is structured so a recording can be swapped in later)
- Actual image files — the hook, fallback, and the needed-images list only; parent sources images separately (Openclipart CC0, Pixabay, Openverse CC0, or emoji for now; golden rule: no text inside images, square ~512×512 webp)
- New runtime dependencies — animations are CSS-only

## Constraints

- Static site, no backend; all state in localStorage per device
- TTS via Web Speech API; digraphs spoken via approximate phoneme strings (existing `SOUND` map)
- Mic (SpeechRecognition) is optional and only works on localhost/HTTPS — parent ✓/↩ is the guaranteed path
- Target: iPad Safari, large tap targets, small words on screen; must not break on desktop
- Warm kid-friendly visual language already established in `src/styles.css` — extend it, don't reskin

## Approaches

1. **Chosen — data-driven restructure of the existing app.** New `src/data/levels.js`; split the 308-line `src/main.jsx` into mode components; zero new dependencies. Keeps what already works (progress storage, TTS, parent dock, level panel) and matches the spec's "data first" instruction.
2. *Rejected — router + separate pages per level:* overkill for a single-page kids' app; the parent page that would justify routing arrives in a later stage.
3. *Rejected — PWA-first rebuild now:* explicitly a later stage; building the shell before the loop is fun wastes the time we get to feel the loop in her hands.

## Curriculum (10 levels)

Level split is my call (user saw the list and didn't object):

| # | Name | Focus | Example words (~8 each, matching existing density) |
|---|------|-------|-----|
| 1 | Letter Sounds | s a t p i n m d… | s, a, t, p, i, n, m, d |
| 2 | CVC | 3-letter words | cat, pig, sun, dog, bed, bus, map, pin |
| 3 | sh ch th | digraphs, one sound | fish, chip, ship, bath, thin, sock, shop, chip |
| 4 | ck and ng/nk | final digraphs | duck, sock, truck, song, bank, ink, sink, bunk |
| 5 | Blends | tr, fl, st, bl, cr… | train, flag, stop, spin, blue, crab, plum, brick |
| 6 | Silent-e | magic e | cake, bike, home, cute, nose, line, rope, gate |
| 7 | Vowel Teams | ai, ee, oa, oo, … | rain, tree, boat, moon, seed, coat, rain, boat |
| 8 | Bossy R | ar, or, er, ir | car, fork, star, corn, dirt, worm, barn, shirt |
| 9 | Word Families | -at, -og, -en, -ub, -un + review | hat, log, hen, cub, sun, rig, run, bog |
| 10 | Sight Words | high-frequency irregulars | the, and, is, you, my, like, can, one, two, say |

- **Level 10 practice model (my call):** sight words are whole-word — hear it, read it, parent ✓; no sound tiles (segmenting "the" would mis-teach it). Sentence Builder still applies there.
- Sentences are allowed on levels **5, 6, 7, 10** (my call). Rule: a sentence may only use words whose patterns are taught at that level or earlier, plus a small free-use set (`the, is, I, a, and, it, can, we`) needed for natural sentences even before level 10. Examples: L5 "The dog is big." · L6 "We ride a bike." · L7 "I see the rain." · L10 "I can read a big book."

## Games

### Blend It — core, every level

1. Sound tiles shown in order under a **hidden** picture ("?" placeholder shape)
2. Tap each tile → hears its sound; tile pops and marks tapped
3. **Blend it** → the sliding indicator glides under each letter in time with each spoken sound; tiles animate together (slide into one merged word block); then the full word is spoken
4. She reads it out loud: mic if available, parent ✓/↩ always
5. ✓ → picture flips in + star; advance. ↩ → word returns to end of queue
6. Queue/progress/stars: generalize the existing mechanic, stored per level

### Build It — levels 2–9 (my call)

1. **Hear it** button speaks the target word
2. Shuffled tiles of the same sounds; she taps in the right order — each placed tile speaks its sound and lands in its slot
3. Last tile: correct spelling → word + picture reveal + star; wrong → gentle shake, tiles return to bank, try again (parent ↩ can push it to the queue)

### Sentence Builder — levels 5, 6, 7, 10 (my call)

1. Slot row matching the target sentence (words + punctuation); shuffled bank of word tiles below
2. Tap a bank tile → fills next empty slot, tile speaks; tap a filled slot → returns to bank
3. **Check**: exact match → TTS reads the whole sentence while the karaoke indicator slides under each word; success → star. No match → "so close, try again" (no penalty; parent ↩ pushes to queue)
4. Mode selection UI: small chip row at the top of the lesson ("Blend it / Build it / Sentence") for levels that have more than one mode

## Sliding indicator (new ask)

- Shared component: a rounded coral underline bar, absolutely positioned under the letter/word row; glides to the current element with a CSS transition on `left`/`width` (measured from tile bounding rects, recomputed on resize)
- Driven by scheduled timers aligned to TTS timing (letters ≈500–650 ms each, words 700–900 ms — same heuristic the existing blend code already uses); cancelable on unmount / level switch. Web Speech boundary events are unreliable on iPad Safari, so timer scheduling is the call
- Uses: blend (per letter), letter tap (jump to tapped tile), sentence check (per word, karaoke)
- "Keep it interesting": tap pop on tiles, flip-in picture reveal, small sparkle burst on success (CSS-only, light). End-of-level celebration stays a later stage

## Images

- `Picture` component: emoji shows immediately; `<img src="/images/{word}.webp">` fades in on top when loaded; `onError`/missing file → emoji stays. No flash of missing-image icon
- Slug = lowercase word (`fish` → `/images/fish.webp`); no images for sentences (scope)
- Generated artifact: `docs/images/needed.md` — every image file needed across all 10 levels (word + emoji + level), with the sourcing notes and the golden rules (no text inside images, square ~512×512 webp, check license when not CC0/emoji)
- `public/images/` committed empty (gitkeep); parent drops files in later

## Data shape

```js
// src/data/levels.js
{
  id: 'cvc', name: 'CVC words', subtitle: 'Put sounds together', icon: '☀️',
  modes: ['blend', 'build'],
  words: [{ word: 'cat', sounds: ['c', 'a', 't'], pic: '🐱' }],
  sentences: [{ target: 'The cat is on the mat.', words: ['The','cat','is','on','the','mat','.'] }]
}
```

- Progress key `wordblend-progress-v2`: `{ levels: { [levelId]: { queue, done, stars } }, totalStars }` — no migration from the old `sound-steps-progress` key (my call; app ships fresh)
- `speak()` lives in one lib module so a recorded-voice upgrade can swap the source later
- Data check script `scripts/check-data.mjs` (run via pnpm): every word has pic + valid sounds in the map, sentences only use taught patterns + free-use set, image list generation (`--list` writes `docs/images/needed.md`)

## Files

- `src/data/levels.js` — curriculum (all 10 levels, data-only)
- `src/data/sounds.js` — existing SOUND map, moved
- `src/lib/speak.js`, `src/lib/progress.js` — TTS wrapper + storage
- `src/components/` — `LevelPanel`, `Lesson` (mode shell), `BlendGame`, `BuildGame`, `SentenceGame`, `SlideIndicator`, `Picture`, `ParentDock`
- `src/main.jsx` — App shell + mode routing only
- `docs/images/needed.md` + `public/images/.gitkeep`
- `package.json` — `check:data` script; no new dependencies

## Verification

No test framework. Pass = dev server + browser walk (Playwright MCP available): each level — blend with indicator, build, sentence check with karaoke, parent ✓/↩, missed-word return, image fallback, persistence across reload. `pnpm check:data` green.

## Decisions (settled with the user, 2026-12-27 — user delegated: maximize practice for a struggling reader, minimize friction)

1. **Progress: one shared queue per level; a word completes in ANY mode she picks** (blend, build, or sentence as available). Correct in one mode → star + advance. Missed (parent ↩ / mic miss) → recycled to the end of the queue, so hard words repeat automatically — that's the "more practice" mechanic, and it never tells her "try again." No per-mode double requirement; a 6-year-old struggling with reading should not be asked to earn two stars for one word. Level is complete when the queue empties.
2. **Mode chips: free choice, re-pickable each word** (no locking). Default on entering a level: Blend It. A word can be revisited after completion only via "Practice again," which resets the queue and earns no new stars.
3. **Word lists: I author the final ~8–10 deduped words per level** within each pattern; the curriculum table's examples are samples only.
4. **Sentences: one target per level entry**, words drawn from that level or earlier plus the free-use set `the, is, I, a, and, it, can, we, big, my`. The data-check script enforces exactly this rule, so its free-use constant must match this list.
5. **Mic: word-level only** (Blend It / Build It). Sentence Builder uses the parent check buttons only — no sentence mic in this stage.
6. **No completion gating between levels** — she can jump around; stars persist per level.
7. **After the queue empties:** the existing "Level complete / Practice again" screen; celebration treats are the next stage.
