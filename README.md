# The Lantern Keeper's Attic

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/aqsatama04/lantern-keepers-attic/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/aqsatama04/lantern-keepers-attic/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

An original point and click game built for make.fun's "Make the best point and click game" bounty ($100 USDC, 50 places paid).

Mira, a young lantern keeper, comes home to her grandmother's attic at dusk — and the lantern has gone out. Click around the painted attic to explore: search the dusty bookshelf for the brass key, talk to the clockwork cat (who remembers what you did), catch fireflies at the moonlit window, open the old chest, and light Grandma's lantern.

## How to play

- **Click** hotspots to explore: the Old Chest, the Dusty Bookshelf, the Clockwork Cat, the Moonlit Window, and Grandma's Lantern. Hotspots glow gold and show a label; the cursor turns into a pointer over them.
- **Talk** to the cat — its dialogue changes as you find things.
- **Inventory** strip at the bottom holds up to two objects: the Brass Key and the Firefly Jar. Click an item to select it, then click something to use it on (key on chest, jar on lantern). Keys `1` / `2` select items, `Esc` deselects.
- **Win** by lighting the lantern. `P` pauses, `R` restarts, `M` mutes the synthesized sounds.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. No build step, no network requests — the game is plain static files under `game/`.

## Hand-in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the kit's `vendor/makefun-game.ts` library.

## Files

- `main.ts` — grader entrypoint (Node 22)
- `game/index.html`, `game/style.css`, `game/src/` — `config.js` (scene, hotspots, dialogue), `random.js` (seeded RNG), `world.js` (puzzle state, NPC memory), `render.js` (painted attic, drawn in code), `input.js` (mouse + keyboard), `audio.js` (synthesized WebAudio, no files), `shots.js` (deterministic screenshot scenes), `main.js` (loop)
- `screenshots/` — 4 real Playwright Chromium renders
- `vendor/makefun-game.ts` — copied from the kit unchanged
- `tools/shots.mjs`, `tools/playtest.mjs` — screenshot and play-test scripts

---

<sub>Entered on [make.fun](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
