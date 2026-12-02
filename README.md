# KEBUN NUSANTARA — Four-Season Garden

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/Hendr1010/best-gardening-game-entry/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/Hendr1010/best-gardening-game-entry/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

A complete, original gardening game that runs offline in a desktop browser from its own static files. Twelve beds, five crops, four seasons, 28 days: till, plant, water, harvest, and earn 150 coins before the year ends.

## How to play

```sh
node serve.ts
# open http://localhost:8080
```

- **Goal: 150 coins by Day 28.** Sell the harvest to earn them.
- **Tools (keys 1–4, or click the left panel):** Hoe tills a bed and pulls weeds · Seeds plant the selected crop · Watering Can waters a bed · Harvest picks a fully grown crop.
- **Seeds (keys 5–9, or click a row to buy one):** Bayam 3 days, Cabai 4, Tomat 5, Jagung 6, Labu 7 — slower crops pay more.
- **Seasons matter:** each crop has a favourite season — planted in it, it grows twice as fast and harvests one extra. The calendar on the right shows all 28 days.
- **Water carries:** moisture stays in the soil and dries slowly, so a watered bed keeps growing tomorrow. Rain waters every bed for free.
- **End Day (E)** grows the crops overnight and advances the calendar. **Sell All (S)** sells the harvest basket. **Refill (R)** refills the can at the well.

`1–4` tools · `5–9` seeds · mouse plants, waters and harvests · `E` end day · `S` sell · `R` refill · `M` mute.

## What makes it a gardening game

- **Complete, on screen at once:** beds with crops at all four growth stages, a gardener holding the watering can, a seed inventory and a harvest basket, and the season's calendar — all visible in the cover screenshot.
- **Real choices:** plant a fast crop now, or wait for the season that rewards the slow one; spend coins on seeds or save them toward the goal; water today or trust tomorrow's rain.
- **Feel:** planting, watering and harvesting answer at once with particles, floating text and procedural WebAudio sounds; a day ends cleanly and growth is visible between screenshots.
- **Look:** a warm garden of its own — green beds, brown soil, terracotta and gold, plants recognisable at every stage, and a tidy interface that leaves the beds as the hero.

## Structure

- `game/src/config.js` — constants, crops, seasons, tools
- `game/src/random.js` — seeded RNG (mulberry32) and hashing
- `game/src/world.js` — deterministic gardening simulation (till, plant, water, harvest, seasons, weather, day end, win/lose)
- `game/src/input.js` — keyboard and mouse
- `game/src/audio.js` — procedural WebAudio sounds
- `game/src/render.js` — soil, crops at every stage, gardener, well, particles
- `game/src/hud.js` — top bar, tools, seed shop, harvest basket, season calendar, goal, title/end screens
- `game/src/shots.js` — staged states for the four screenshots
- `game/src/main.js` — game loop and screen flow

The simulation in `world.js` is pure (no DOM): the same seed and inputs always produce the same garden, verified by the local determinism test (`node test-sim.mjs`, two autopilot runs byte-identical).

## License

MIT — see `LICENSE`.
