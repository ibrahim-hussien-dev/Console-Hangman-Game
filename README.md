# 🎮 Hangman — Console Edition

Sup — you found the chill little Hangman CLI I built for lazy evenings and caffeine-fueled bug hunts.

- Short: Guess letters. Save history. Cute ASCII vibes. Colors on fleek. ✨

## Quickstart

1. Make sure you got Node.js installed (v14+ recommended).
2. From the repo root run:

```bash
node index.js
```

3. Type a single letter to guess. Type `exit` anytime to quit.

## Controls

- Enter one alphabet letter (a-z) per guess.
- Don't type numbers or operators — the game blocks them.
- After a round you'll be asked: `Play again? (y/n)` — say `y` to keep the party going.

## Features

- Random word pulled from `wordBank.txt`.
- ASCII hangman drawing that grows as you make mistakes.
- Colored console output (green for wins, red for oops, cyan for word, etc.).
- History saved to `history.txt` with timestamp + result.
- Plays multiple rounds via `Play again?` prompt.

## Tweak it (dev notes)

- Add words: edit `wordBank.txt` (one word per line).
- Adjust difficulty: change `DEFAULT_ATTEMPTS` in `index.js`.
- History format: `history.txt` appends lines like `2026-05-17T... | WIN | word="apple" | attemptsLeft=3`.

## Ideas to level up (PRs welcome)

- Add per-player score persistence.
- Fancy ASCII stages / emoji skins.
- Convert to TypeScript or package with `npm init`.

## Contribute

Fork, tweak, open a PR, or hmu if you want collab. Keep it small and readable.

---

Made with ☕ and keyboard clacks. Enjoy. 😎
