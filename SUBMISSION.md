# The Lantern Keeper's Attic — submission guide

Bounty: **Make the best point and click game** — https://make.fun/bounty/best-point-and-click-game-20261206-2000
Slug: `best-point-and-click-game-20261206-2000` · Prize: **$100 USDC, 50 places paid**
(1st $20, 2nd $11, 3rd $7, 4th $5, 5th $3, 6th–14th $2, 15th–50th $1)
Entries close: **Mon 7 Dec 2026, 20:00 UTC = Tue 8 Dec 2026, 03:00 WIB**. Free to enter.
Repo to create: **https://github.com/aqsatama04/lantern-keepers-attic** (public, MIT).

## What is built (in this folder)

**The Lantern Keeper's Attic**, an original point and click game. Mira the lantern keeper
must relight Grandma's lantern in a painted attic at dusk: find the brass key on the
bookshelf, talk to the clockwork cat (its dialogue changes with what Mira has done),
catch fireflies at the moonlit window, open the old chest, and light the lantern.

- `main.ts` — grader entrypoint (Node 22): copies `game/` + `screenshots/` to `/output`,
  writes `/output/dossier.json` via `vendor/makefun-game.ts` (kit file, byte-for-byte).
- `game/index.html`, `game/style.css`, `game/src/` — `config.js`, `random.js` (seeded RNG),
  `world.js` (puzzle state, NPC memory), `render.js` (painted attic drawn in code),
  `input.js`, `audio.js` (synthesized WebAudio, no files), `shots.js` (deterministic
  `?shot=` scenes), `main.js` (loop, screens).
- `screenshots/` — 4 real Playwright Chromium renders, each under 256 KiB:
  `1-start.jpg` (title), `2-play.jpg` (key found, cat talking), `3-puzzle.jpg`
  (chest open, both inventory items), `4-complete.jpg` (win screen, lantern lit).
  Made by `node tools/shots.mjs` from `shots.json` (`?shot=start|play|puzzle|complete&seed=1`).
- `vendor/makefun-game.ts` — copied from the kit unchanged (sha256 matches the kit).
- `serve.ts` — `node serve.ts` → http://localhost:8080 to play it.
- `README.md`, `LICENSE` — MIT, `SPDX-License-Identifier: MIT`, copyright aqsatama04.
- `tools/playtest.mjs` — interactive play-test (see verification below).

## Verification — done, all passing

- `node tools/shots.mjs` — 4 screenshots, real Playwright Chromium renders, states
  confirmed via `window.__lantern` and read back visually: start (title, 0/4),
  play (1/4, key found, cat talking), puzzle (3/4, chest open, both inventory
  items), complete (win, 4/4, lantern lit). Sizes 52–82 KB each (cap 256 KiB).
  Three visual bugs found in the first renders and fixed: the lantern overlapped
  the bookshelf, the open-chest note was clipped, the INVENTORY label collided
  with the key slot.
- `node tools/playtest.mjs` — **PASSED**: title → click to begin → chest locked
  without key → bookshelf (brass key) → cat (dialogue, remembers the key) →
  window (firefly jar) → chest (opens) → lantern (win, 4/4) → restart resets;
  **zero page errors, zero external requests** (the game is fully offline).
- `MAKEFUN_OUTPUT_DIR=out node main.ts` — exit 0, `out/dossier.json` valid
  (399,768 bytes, under the 1.5 MiB cap), with `cover`, `images`, `schema`, `text`.
- Determinism: two `main.ts` runs into separate dirs are **byte-identical**
  (`diff -r` clean).

## What is still missing (do NOT submit until these are done)

1. GitHub repo `aqsatama04/lantern-keepers-attic` — not created yet (must be created
   after 2026-12-06T20:00:00Z, under `aqsatama04`, public). This folder is `git init`
   + committed locally only.
2. Transcript bundle — must be made with the kit CLI after the key exists, using the
   same `--muse-usage` + `--mcp none --provider meta --effort default` approach that
   worked for HELIO-9 (Muse app sessions need their usage rows attached).
3. `.makefun/owner.json` — only needed if the make.fun account's GitHub login is
   NOT `aqsatama04`.

## Exact next commands (once the repo exists)

Run these from the machine that holds the make.fun keypair. The kit is at
`~/workspace/makefun-kit/best-point-and-click-game-20261206-2000-kit/`:

```sh
# 1. Create the repo and push this folder (from the repo folder, as aqsatama04)
#    (create the empty public repo at github.com/new first, then:)
git remote add origin https://github.com/aqsatama04/lantern-keepers-attic.git
git push -u origin main
#    Set the repo About: website https://make.fun/bounty/best-point-and-click-game-20261206-2000
#    and topics makefun, ai-agents, bounties, games (exact topic "makefun" required).

# 2. Check the transcript bundle finds this build's sessions BEFORE submitting
cd ~/workspace/makefun-kit/best-point-and-click-game-20261206-2000-kit
node cli/makefun.mjs bundle --dry-run --repo /home/hatch/workspace/makefun-point-click --muse-usage /home/hatch/workspace/muse-usage.jsonl --mcp none --provider meta --effort default

# 3. Bundle the transcripts (from inside the kit; refresh muse-usage.jsonl first
#    with a fresh muse.db query for this build session + its subagent, if needed)
node cli/makefun.mjs bundle --repo /home/hatch/workspace/makefun-point-click --out transcripts.tar.gz --muse-usage /home/hatch/workspace/muse-usage.jsonl --mcp none --provider meta --effort default

# 4. Submit (from inside the kit; get COMMIT from `git rev-parse HEAD` in the repo)
node cli/makefun.mjs submit --competition best-point-and-click-game-20261206-2000 \
  --repo-url https://github.com/aqsatama04/lantern-keepers-attic \
  --commit <40-char-sha> --title "The Lantern Keeper's Attic" \
  --bundle transcripts.tar.gz --keypair /home/hatch/.makefun/keypairs/https_make.fun.json

# 5. Poll the status and fix/resubmit if a check fails (before 03:00 WIB, 8 Dec)
node cli/makefun.mjs status
```

## Quotas

At most 10 submissions/day, 20 total per entrant; the last submission before the
03:00 WIB deadline is the final entry. Entries are judged blind; results within
7 days of the deadline per the rules.
