# Lantern Fishing

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/nguyenphuongtrinh38370-hash/lantern-fishing/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/nguyenphuongtrinh38370-hash/lantern-fishing/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)

An original fishing game for the [make.fun "Make the best fishing game" bounty](https://make.fun/bounty/best-fishing-game-20261213-1200).

You are an angler with a lantern-lit rod and three days to make the season pay.
Three waters — Lantern Pier at dawn, Lily Pond at midday, Deep Channel at dusk —
hold eight original species, from the Silver Minnow to the rare Moonfin. Cast
where the fish are, strike when the bobber dips, and reel with a light hand:
hold flat-out and the line snaps. Every catch is counted in the day's log with
its weight and worth, and the coins buy better rods and bait in the tackle shop.

## How to play

Open `game/index.html` in a desktop browser (Chrome recommended), or serve
the folder with `node serve.ts` and open http://localhost:8080. No network,
no install, no external assets — all art is drawn on canvas, all sound is
synthesized with WebAudio.

- **Cast** — click the water where you want the bobber to land
- **Strike** — click or press Space the moment the bobber dips ("!")
- **Reel** — hold the mouse or Space to reel; ease off when the line strains
  or the fish runs, or the line snaps and the fish is gone
- **Spots** — keys 1–3 switch water (Lantern Pier, Lily Pond, Deep Channel);
  each water fishes best at its own time of day
- **Shop** — S, or the Shop button: rods cast farther and hold more tension,
  bait brings bites sooner and tempts rare fish
- **Mute** — M · **Close a panel** — Esc

A day is 8 casts. At the end of day 3 the season is tallied against the
500-coin target: beat it and the season is won. The log on the right always
shows what the day has been worth so far.

## Files

- `game/index.html` — the page: one canvas, one module script
- `game/src/main.js` — boot, frame loop, clicks, keys, screenshot scenes
- `game/src/world.js` — the day on the water: spots, casting, bite, reel, shop, log
- `game/src/fish.js` — species, what bites where, and how a hooked fish fights
- `game/src/render.js` — everything drawn: sky, water, pier, angler, line, fish, HUD, log, shop
- `game/src/shots.js` — screenshot scenes: real games played by an autopilot
- `game/src/input.js` — keyboard and mouse, read as one state
- `game/src/audio.js` — synthesized splash, bite, reel, catch and coin sounds
- `game/src/config.js` — every tuning number, species, spot, gear item and colour
- `game/src/random.js` — a small seeded generator and helpers
- `main.ts` — the hand-in: copies `game/` and `screenshots/` to `/output`
  and writes `/output/dossier.json` with the vendored make.fun library
- `vendor/makefun-game.ts` — the kit's library, unchanged
