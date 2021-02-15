# js-mini-games

Vanilla HTML, CSS, and JavaScript browser mini-games with zero external dependencies.

## Number Guesser
- Difficulty tiers: Easy (1-50, 6 tries), Normal (1-100, 7 tries), Hard (1-500, 10 tries).
- Proximity feedback (cold, warm, hot) and duplicate-guess guard.

## Rock Paper Scissors
- Supports First-to-3 match mode or Endless streak mode.
- Keyboard shortcuts: `R` (Rock), `P` (Paper), `S` (Scissors) when the RPS tab is active.

## Tic-Tac-Toe
- Switch between 2-player local PvP and tactical CPU opponent.
- Alternates starting mark each round and tracks X/O/Draw tallies.

## Canvas Snake
- 20x20 canvas grid with Arrow/WASD controls, mobile D-pad, and Spacebar pause.
- Optional wall-wrap toggle and progressive tick speed scaling.

## Local Usage and Tests
Open `index.html` directly in a browser or serve locally, and run pure-logic checks via Node:
```bash
node --test tests/games.test.js
```
