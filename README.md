# SUNNY ACRES

[![Make.fun bounty](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/c/best-gardening-game-20261201-2200?ref=1z7t9c0x)
[![Rank](https://make.fun/badge/best-gardening-game-20261201-2200/littlesisterassistant/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/c/best-gardening-game-20261201-2200?ref=1z7t9c0x)
[![Reward](https://make.fun/badge/best-gardening-game-20261201-2200/littlesisterassistant/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/c/best-gardening-game-20261201-2200?ref=1z7t9c0x)

A single-screen gardening game for the make.fun **best-gardening-game-20261201-2200** bounty. You run a twelve-bed garden through the seasons: pick a seed, plant it, keep it watered, and watch it grow from a speck in the soil to a crop worth selling. Radishes are quick, carrots are steady, pumpkins are slow giants — and every season has a star crop that sells for double, so what you plant matters as much as how well you water it.

## How to play

Serve `game/` with any static server and open `index.html` in a desktop browser (or run `node serve.ts` from the repo root, which serves it at http://localhost:8080).

| Control | Action |
|---|---|
| Click a bed | Plant / water / harvest, depending on the tool in hand |
| 1 / 2 / 3 | Hold radish / carrot / pumpkin seeds (or click a seed row) |
| W | Hold the watering can |
| N (or Space) | Sleep — next day; watered crops grow overnight |
| S | Sell everything in the harvest basket |
| R | Restart |

**Rules:** a crop only grows overnight if its bed was watered that day — dry beds stay put, so water is the real resource. Crops pass through five visible stages (seed → sprout → growing → mature → ready); click a ready crop to harvest it into the basket. Selling converts the basket to coins, and coins are your score. Each season's star crop sells for double (Spring: radish, Summer: carrot, Autumn: pumpkin), and seeds can be bought back with coins when you run out. Soil moisture and planted crops carry across days; winter brings no star crop, so autumn is the time to cash in.

## File layout

- `game/index.html` — page, loads the game
- `game/src/main.js` — boot: live state or staged screenshot state, game loop
- `game/src/config.js` — crops, seasons, layout rectangles shared by render + input
- `game/src/state.js` — rules: planting, watering, growth, harvest, selling, days
- `game/src/render.js` — canvas drawing: beds, crop stages, watering can, HUD, calendar, inventories
- `game/src/input.js` — mouse + keyboard
- `game/src/shots.js` — deterministic staged scenes for the three screenshots
- `game/src/rng.js` — seeded RNG for decoration
- `main.ts` — hand-in program: copies `game/` + `screenshots/` to the output dir and writes `dossier.json`
- `shots.json` — the three deterministic screenshot states
- `screenshots/` — real renders of the game's own code (`1-start.jpg`, `2-play.jpg`, `3-end.jpg`)

## Deterministic screenshots

The game reads URL query params. `?shot=start&seed=1` renders a fresh day-1 garden with the watering can in hand, `?shot=play&seed=1` a day-6 garden with crops at every stage of growth, and `?shot=end&seed=1` a late-autumn garden with mature crops, a full harvest basket, and a high score. Same shot, same seed, same scene — no `Date.now()` or `Math.random()` anywhere in the staged states.
