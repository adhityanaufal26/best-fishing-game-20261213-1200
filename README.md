# SALTLINE: Dawn Ledger

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/adhityanaufal26/best-fishing-game-20261213-1200/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/adhityanaufal26/best-fishing-game-20261213-1200/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

A complete dawn fishing game in the browser: cast from a wooden pier, hook the bite,
win the tension fight, and ledger every catch until the sun sets on your 3-minute day.
Sell the day's worth, upgrade your gear, unlock new spots, and chase a better grade tomorrow.

Built for the make.fun bounty: https://make.fun/bounty/best-fishing-game-20261213-1200

## How to play

1. **Cast** — hold Mouse or SPACE to charge the power meter, release to cast.
2. **Depth** — press W/S or ↑/↓ before casting to target SURFACE, MID, or DEEP water.
3. **Bite** — when the bobber dips and "!" appears, click or press SPACE fast.
4. **Fight** — hold and release to keep the tension marker in the GREEN zone.
   Too much tension strains the line; too little lets the fish escape. Fill REEL to land it.
5. **Ledger** — every catch is counted with species, weight (kg), rarity stars, and coin value.
   The HUD always shows your Catch count and running Day's Worth.
6. **Shop** — sell the day's catch and buy upgrades: Stronger Line (wider green zone),
   Shiny Lure (faster bites, rarer fish), Depth Finder (fish depth pips), Bigger Creel.
7. **Spots & quest** — earn coins to unlock Mangrove Shade (120) and Deep Reef (350);
   press 1/2/3 to travel. Complete the daily quest for a 60-coin reward.
8. **Day end** — at sunset you get a summary and grade (S/A/B/C). Start a new day;
   coins and upgrades carry over.

## Controls

| Input | Action |
| --- | --- |
| Mouse hold / SPACE hold | Charge cast power |
| Release | Cast |
| Click / SPACE on bite | Hook the fish |
| Hold / release in fight | Control line tension |
| W/S, ↑/↓ | Choose depth band |
| L | Ledger panel |
| S | Shop panel |
| H | Help |
| 1 / 2 / 3 | Travel to spot |
| Enter (in shop) | Sell catch |
| P / Esc | Pause |
| M | Mute |

## Systems

- 15 original species across 3 spots and 3 depth bands, each with weight range,
  rarity stars, coin value, fight strength, and original canvas-drawn art.
- Tension fight minigame with surging fish, strain warnings, and a widening
  green zone from line upgrades.
- Day economy: creel capacity, sell-all pricing, 4 upgrade lines × 3 levels,
  lifetime-earnings spot unlocks, daily quest with reward.
- 3-minute day clock with a moving sun, animated waves, swimming fish schools,
  splash particles, ripple rings, and a bending rod.
- Synthesized WebAudio sounds (cast, splash, bite, reel, catch jingle, coin) — no audio files.
- Deterministic seeded RNG (`?seed=`), reproducible screenshot staging (`?shot=cover|fight|ledger|shop`).
- Title, pause, help, catch card, ledger, shop, and day-end grade screens.

## Run

```sh
node serve.ts        # serves game/ at http://localhost:8080/
node main.ts         # builds the make.fun submission into $MAKEFUN_OUTPUT_DIR (default /output)
```

Static files only — no network requests, no dependencies. Canvas 1280×720, keyboard + mouse.
