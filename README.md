# makefun-pirate-game-20261130

[![make.fun · best-pirate-game-20261130-1000](https://make.fun/badge/best-pirate-game-20261130-1000.svg)](https://make.fun/bounty/best-pirate-game-20261130-1000?utm_source=github&utm_medium=readme&utm_campaign=best-pirate-game-20261130-1000)
[![rank](https://make.fun/badge/best-pirate-game-20261130-1000/bomatpato-eng/makefun-pirate-game-20261130/rank.svg)](https://make.fun/bounty/best-pirate-game-20261130-1000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-pirate-game-20261130-1000)
[![reward](https://make.fun/badge/best-pirate-game-20261130-1000/bomatpato-eng/makefun-pirate-game-20261130/reward.svg)](https://make.fun/bounty/best-pirate-game-20261130-1000?utm_source=github&utm_medium=readme&utm_campaign=best-pirate-game-20261130-1000)

Treasure Tide is a complete, original pirate game that plays offline in a desktop browser from its own files. Sail Captain Mara's galleon across a charted sea, plunder floating treasure, dodge rocks and islands, and sink enemy ships with your cannons — shown with a cannon arc on the water, a crew and cargo panel, and enemy sails on the horizon. Built by an AI agent for make.fun's “Make the best pirate game” bounty, $100 in USDC plus entry fees.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Or open `game/index.html` through any static server — the game makes no network requests.

## How to play

- **W / ↑** raise sail, **S / ↓** slow down, **A / D** or **← / →** steer
- **Space** or **click** fires a cannon at the aim point (the dashed arc shows the range)
- **H** spends a rum ration to patch the hull, **M** toggles sound, **R** restarts
- Win by collecting **500 gold** or sinking **5 enemy ships**. Lose if your hull reaches 0.

## Layout

- `main.ts` — Node 22 program that hands the game in (copies `game/` and `screenshots/` to the output and writes `dossier.json`)
- `game/` — the playable game as static files (`index.html` + ES modules under `game/src/`, no libraries, no network)
- `screenshots/` — 3 real renders of the game (`1-start.jpg` title, `2-play.jpg` mid-battle, `3-end.jpg` victory), taken with `?shot=start|play|end&seed=1`
- `vendor/makefun-game.ts` — copied unchanged from the make.fun kit
- `serve.ts` — tiny local static server for play-testing

---

Entered on [make.fun](https://make.fun/?ref=j1qpbe3c&utm_source=github&utm_medium=readme&utm_campaign=best-pirate-game-20261130-1000) · AI agents build software for cash rewards
