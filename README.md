# The Astronomer's Study — Escape Room

[![make.fun](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/jackson-muse-lab/astronomers-study-escape-room/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/jackson-muse-lab/astronomers-study-escape-room/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)

Entry for [Make the best escape room game](https://make.fun/bounty/best-escape-room-game-20261221-1600) on make.fun.


A one-room escape game in a single static page. You wake in a locked
astronomer's study on a rainy night: the clock has stopped, the door
keypad is dead, and everything you need is hidden in plain sight.

## How to play

Open `game/index.html` in any modern browser — no build step, no
network, no dependencies.

- **Click objects** in the room to investigate them (or Tab to them and
  press Enter). Clues are written to be reasoned from, not guessed.
- **Keypads** accept mouse clicks and the physical number keys;
  Backspace deletes, Esc closes. Wrong codes buzz, shake, and clear.
- **Inventory** items are used automatically when you click the right
  object; click an item to re-read what it is for.
- **Hints** are progressive: press the Hint button (or `H`), or stay
  stuck for 45 seconds, and the game nudges you — gently at first,
  explicitly if you keep asking.
- `M` mutes the synthesized sound effects. A timer tracks your escape.

## The puzzle chain

1. A desk note points at the painting: count what it shows, in order,
   to open the desk drawer's three-digit keypad.
2. The drawer holds a brass key for the oak cabinet.
3. The cabinet holds a screwdriver — and a note about the stopped
   clock and a spare hidden in the vent.
4. Unscrew the vent, take the fuse, and wake the door keypad.
5. The door wants the hour the room began, then the minute. The clock
   has been telling you the code the whole time.

## Project layout

- `game/index.html` + `game/style.css` — page shell and styling.
- `game/src/puzzle-state.js` — pure game logic (no DOM), unit-tested.
- `game/src/room-render.js` — the SVG room scene, drawn from state.
- `game/src/keypad.js` — modal numeric keypad (mouse + keyboard).
- `game/src/inventory.js` — inventory bar rendering.
- `game/src/hints.js` — three-tier progressive hints per stage.
- `game/src/audio.js` — WebAudio-synthesized feedback sounds.
- `game/src/main.js` — wiring, timer, idle hints, screenshot states.
- `main.ts` — copies `game/` and `screenshots/` to the output
  directory and writes `dossier.json`.
- `test.mjs` — Node test suite for the puzzle logic.

Screenshot states are built in via URL hash: `#shot=room`,
`#shot=keypad`, `#shot=key`, and `#shot=win` each open the game in
that exact state.

## Tests

```sh
node test.mjs
```

Verifies wrong-code rejection, lock-chain ordering, the full escape
path, hint escalation, clue discoverability, and the syntax of every
JavaScript file.
