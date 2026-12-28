# Word Blend

A playful phonics practice app for a 6-year-old beginning reader, built with React and Vite.

Ten levels in true 1st-grade order: letter sounds → CVC words → digraphs (sh, ch, th) → ck and ng → blends → silent-e → vowel teams → bossy-r → word families → sight words and whole reading. Three games, always in decoding order:

- **Blend It** — hear the sounds, tap the tiles, slide them in left to right. On level 10, "READ IT WHOLE": the word is shown big and you read it.
- **Build It** — hear a word, build it out of the right letter tiles before it's shown.
- **Sentence Builder** — shuffle the word tiles, check, and watch the sentence read itself out with a sliding indicator under each word.

## How her practice works

Each level keeps one shared list of words. Picking a word she hasn't finished, in **any** game, that she gets right earns **one star** and moves to the next word. If a grown-up taps **"Try later"** in the dock at the bottom of the card, the word goes to the **end** of the list so she sees it again later. When the list is empty, the level is done: the card celebrates and offers **Practice again**, which re-queues every word while keeping the stars.

The dock — "Got it!" / "Try later" — is always available and is the guaranteed way to progress. The microphone (when the browser allows it) is a bonus, not a requirement: on a phone, mic access usually needs `https://` or `localhost`, and without it everything still works through the dock.

Everything is saved in the browser on this device: stars, the words left in each level, and her place. Closing the page keeps where she was. Clearing the app's storage resets her journey (old "Sound Steps" saves are not imported).

## Get started

```sh
pnpm install
pnpm dev
```

Run `pnpm build` to create a production build, or `pnpm preview` to preview it locally.

The dev server is what you want for the mic feature to work; on `http://` elsewhere, the dock is the path.

## Images

Word pictures are optional and fall back to big emoji automatically, so the app is complete without any of them. To add pictures:

1. Generate the manifest: `pnpm --silent exec node scripts/check-data.mjs --list` — or open `docs/images/needed.md`.
2. Drop free-license `.webp` files (roughly 512×512, no text inside) into `public/images/`, one per word, e.g. `public/images/cat.webp`.
3. Check data: `pnpm check:data` — it fails loudly if a level teaches a word a sentence hasn't met yet or a sentence uses a word no level teaches.

Other checks:

```sh
pnpm check:data   # curriculum data: taught words, sentences, FREE_USE
pnpm check:logic  # the queue/progress logic
```

## Notes

Audio uses the browser's speech synthesis; it works everywhere, no account needed. Speech recognition is optional and depends on browser support and microphone permission. The app does not save recordings, though the browser's recognition service may process audio remotely.
