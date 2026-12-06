# Test log — The Last Light of Marrow Bay

## Build 1 — 2026-12-07 ~03:10 WIB (first pass)

- Wrote the full game from scratch in this session: `game/index.html`,
  `game/src/` (main, scene, art, character, dialogue, inventory, puzzles,
  input, audio), `main.ts`, `serve.ts`, `LICENSE`, `README.md`.
- Game design: Wren the lighthouse keeper must relight the lamp before the
  night tide. 3 hotspots (brass lamp, Old Tomas, cellar door), inventory
  starts with Brass Key + Jar of Fireflies, 4 puzzle steps, Tomas's
  dialogue changes after each event, ending screen with time + score.
- Playtest plan (to run next): serve `game/`, open in Playwright
  Chromium, click each hotspot, walk Wren, use each item on its hotspot,
  talk to Tomas twice, finish the game to the ending screen, check for
  console errors and network requests, take 4 screenshots from real play.

## Build 2 — 2026-12-07 ~03:20 WIB (playtest + fixes)

- Playtest ran in Playwright Chromium (real clicks, 1280x720 viewport):
  ALL 29 checks passed. Full playthrough: opening dialogue -> talk to
  Tomas (walk-then-talk, 4 lines) -> wrong use (fireflies on Tomas,
  answered with a line) -> Tomas remembers on second talk -> key unlocks
  cellar -> take oil can -> oil on lamp -> fireflies on lamp -> WIN.
  Finished in 17.7 s, score 966, beam 0.99. Zero console/page errors,
  zero requests outside localhost (only the 10 game files).
- Bugs found and fixed in this pass:
  1. Two favicon 404 console errors — added `<link rel="icon"
     href="data:,">` to index.html. Gone.
  2. Sea almost invisible (ground painted from y=400 over the sea band)
     — ground now starts at y=440, moonlit sea shows. Verified in the
     new 1-opening.jpg.
  3. Staged ending showed "Wrong tries 0" — shot=4 set the flag on the
     wrong object (`flags.wrongUses` instead of `state.wrongUses`).
     Fixed; 4-ending.jpg now reads "Time 4:32 · Score 431 · Wrong
     tries 1".
  4. Score curve softened (5 -> 2 points per second) so a staged
     4:32 run scores 431 instead of the 100 floor.
  5. Opening shot: Wren moved from x=430 to x=380 so she stands in
     open ground, clear of the cottage.
- Screenshots (real renders, JPEG q82, 1280x720, all under 256 KiB):
  1-opening.jpg 68,237 B · 2-tomas.jpg 66,914 B · 3-lamp.jpg 66,181 B ·
  4-ending.jpg 66,393 B. Each shows the scene, Wren, 3 hotspot glints,
  a dialogue line and the inventory strip.
- Dossier build verified: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out
  node main.ts` exits 0, writes out/dossier.json (417,813 bytes) plus
  out/game/ and out/screenshots/. The built copy in out/game/ was also
  loaded in Chromium and plays (dialogue up, 3 items, no errors).
  The out/ directory was removed after verification; it is not part of
  the entry.

