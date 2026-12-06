# Pip and the Clockwork Lighthouse

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/Ryanefri10/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/Ryanefri10/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

A point-and-click adventure for the make.fun bounty
[Make the best point and click game](https://make.fun/bounty/best-point-and-click-game-20261206-2000).

Pip, apprentice keeper of a clockwork lighthouse, has one evening to light
the great lamp before nightfall — while a little ship fights the swell
outside. Find the brass key in the old drawer, free the glass lens from the
iron chest, oil the storm lantern, and light the lamp so its beam sweeps
the sea.

## How to play

- **Click** a thing to walk Pip to it and use it.
- **Click a pocket item** to hold it, then click something to use it on.
- **Tab / arrow keys** cycle hotspots, **Enter** uses the highlighted one,
  **1–5** pick a pocket item, **Esc** puts an item away, **M** mutes,
  **R** restarts.
- The painted lamp-room scene, the walking keeper, the dialogue box and the
  inventory strip are all drawn by the game's own canvas code; sounds are
  synthesised with WebAudio. No network requests, no assets to download.

## Run it

```sh
node serve.ts   # then open http://localhost:8080
```

## Build the entry

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` into the output directory and writes `dossier.json`.

## Screenshots

All four are real renders of the game's own code (`shots.json` lists the
`?shot=` scenes, seed 7):

1. `1-start.jpg` — title screen
2. `2-play.jpg` — mid-game: key found, Pip at the locked chest, dialogue line, three pockets
3. `3-puzzle.jpg` — late game: lens fitted, lantern oiled, ready to light
4. `4-end.jpg` — the beam is lit, the ship is safe, score shown
