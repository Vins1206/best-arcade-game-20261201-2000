# Starlight Salvage — Make the best arcade game

[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/Vins1206/best-arcade-game-20261201-2000/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/Vins1206/best-arcade-game-20261201-2000/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

An original arcade game for the [make.fun best arcade game bounty](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000): pilot a salvage skiff, catch falling starlight, blast the void, and chain combos. Top 50 entries share $100 USDC.

## The game

You fly the salvage skiff **Starlight Salvage** through a falling storm of star-cores and void ships:

- **One rule, ten seconds to learn:** fly through golden cores to bank them, shoot everything magenta.
- **Risk pays:** golden cores are +100, rare **Nova cores** are +500 but fall fast and expire; kills chained within 3 seconds build a combo multiplier up to **x5**.
- **Escalation you can read:** 6 wave patterns (mites, drifters, sine-weaving weavers, armoured brutes that shoot back), faster and denser every wave, with a wave-clear bonus.
- **Feel:** instant restart on R, controls answer the same frame, every death names its cause on the game-over screen ("RAMMED BY A BRUTE", "HIT BY A VOID BOLT").
- **Powerups:** shield (one free hit), rapid harpoon, core magnet, +1 life — dropped by brutes.
- **Original everything:** every sprite is drawn in code, every sound is synthesized with WebAudio, no commercial game copied.

The HUD always shows **SCORE at the top centre, LIVES hearts top-left, WAVE top-right**, plus combo, cores salvaged, and a wave-progress bar.

## How to play

```
node serve.ts            # serves game/ on http://localhost:8080
```

Open http://localhost:8080 in desktop Chrome. Arrows / WASD or mouse to fly, Space or click to fire, P pause, M mute, R instant restart. No network request, no build step — plain static files under `game/`.

## Layout

- `main.ts` — hand-in program: copies `game/` + `screenshots/` to `/output`, writes `dossier.json`
- `game/index.html` — the page; `game/src/` — one job per file:
  - `config.js` — tuning, waves, scoring
  - `random.js` — seeded random
  - `input.js` — keyboard + mouse
  - `audio.js` — synthesized SFX + music
  - `entities.js` — player, bolts, enemies, cores, powerups, particles
  - `world.js` — spawning, waves, collisions, scoring
  - `render.js` — canvas drawing, HUD, title / game-over screens
  - `shots.js` — deterministic screenshot staging (`?shot=start|play|combo|end`)
  - `main.js` — game loop and state machine
  - `style.css` — page styling
- `screenshots/` — 4 real renders of the game's own code: title, wave 3 action, wave 5 combo x5, game over with final score
- `vendor/makefun-game.ts` — kit library, unchanged
- `LICENSE` — MIT

## Hand in

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```
