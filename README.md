# The Last Light of Marrow Bay

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/zefrinr/point-and-click-game-entry/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/zefrinr/point-and-click-game-entry/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A complete original point-and-click adventure, built for make.fun's
"Make the best point and click game" bounty. All art is drawn in code on a
canvas, all sound and music is synthesised live with WebAudio — no copied
assets, no network requests, no build step.

## The story

Dusk is falling over Marrow Bay and the lighthouse lamp has gone out. You
are **Wren**, the young keeper, and the night tide is coming in. Old Tomas
the fisherman knows what the lamp needs, the cellar door is locked, and the
only gentle flame in the bay lives in a jar of fireflies.

Relight the lamp before the tide turns: talk to Tomas, unlock the cellar
with your brass key, oil the lamp, and give it a living flame.

## How to play

- **Click a hotspot** (the brass lamp, Old Tomas, the cellar door) — Wren
  walks over to it and then acts. Hovering a hotspot changes the cursor
  and shows what it does.
- **Click an inventory item** to pick it up, then click a hotspot to use
  it on that spot. The right item on the right hotspot solves the puzzle;
  wrong pairings just earn a shrug and a line of dialogue.
- **Click the dialogue bar** (or anywhere) to advance a conversation.
  Tomas remembers what you have done — talk to him again after each step.
- **M** toggles the music, **R** restarts after you win.

## Puzzles

1. Talk to Old Tomas — he tells you the lamp needs oil and a flame.
2. Use the **Brass Key** on the **cellar door**, then take the **Oil Can**.
3. Use the **Oil Can** on the **Brass Lamp**.
4. Use the **Jar of Fireflies** on the lamp — the light returns.

The ending screen shows your time and score. A clean run with no wrong
uses scores best.

## Run it

```sh
node serve.ts
```

Then open <http://localhost:8080> in a desktop browser. The game is plain
static files under `game/` — `game/index.html` plus ES modules under
`game/src/`, no build step, no network.

## Layout

- `main.ts` — hands the entry in: copies `game/` and `screenshots/` to
  `/output` (or `$MAKEFUN_OUTPUT_DIR`) and writes `dossier.json`.
- `serve.ts` — tiny static server for local playtesting.
- `game/index.html` — the page; loads `game/src/main.js` as a module.
- `game/src/main.js` — boot, game loop, screenshot staging (`?shot=`).
- `game/src/scene.js` — game state, hotspot definitions, the bay itself.
- `game/src/art.js` — all canvas painting: dusk sky, sea, lighthouse,
  cottage, characters, UI.
- `game/src/character.js` — Wren: walking, bobbing, acting.
- `game/src/dialogue.js` — dialogue queue and Tomas's memory.
- `game/src/inventory.js` — inventory items, selection, the strip.
- `game/src/puzzles.js` — the four puzzle steps and their rules.
- `game/src/input.js` — mouse hover/click, cursor, walk-then-use.
- `game/src/audio.js` — WebAudio: waves, music, footsteps, chimes.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.
