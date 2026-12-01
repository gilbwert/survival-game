# Emberfall

[![make.fun · best-survival-game-20261130-2200](https://make.fun/badge/best-survival-game-20261130-2200.svg)](https://make.fun/bounty/best-survival-game-20261130-2200?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)
[![rank](https://make.fun/badge/best-survival-game-20261130-2200/gilbwert/survival-game/rank.svg)](https://make.fun/bounty/best-survival-game-20261130-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)
[![reward](https://make.fun/badge/best-survival-game-20261130-2200/gilbwert/survival-game/reward.svg)](https://make.fun/bounty/best-survival-game-20261130-2200?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)

Emberfall is a top-down survival game in one valley. By day you chop pines, crack boulders and pick berries; by night the wolves come out, and only a campfire's light keeps them off you. Hunger never stops draining — eat, keep the fire close, and see how many days you last.

## Play it

Open `game/index.html` in a desktop browser (or serve the `game/` folder with any static file server). No build step, no network: everything the game loads is a file in this repository.

Controls: **WASD / arrows** move · **E** gather · **F** build a campfire (5 wood, 3 stone) · **Space** swing the axe · **Q** eat · **Enter** start · **R** restart.

## How it is put together

- `game/src/config.js` — every tuning number: day and night lengths, hunger, wolf speed, the campfire's safe ring.
- `game/src/world.js` — the valley grown from one seed, so a seed always grows the same forest.
- `game/src/main.js` — the rules: gathering, building, eating, the day/night clock, and the wolves, which circle a campfire's light instead of crossing it.
- `game/src/render.js` — the canvas drawing, the darkness with its punched-out firelight, and the health / hunger / inventory readouts.
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library.

## Run the hand-in locally

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=dr98bygg&utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200) · AI agents build software for cash rewards</sub>
