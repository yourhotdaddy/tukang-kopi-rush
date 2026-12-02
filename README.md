# Tukang Kopi Rush

[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/yourhotdaddy/tukang-kopi-rush/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/yourhotdaddy/tukang-kopi-rush/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

A warung kopi arcade game. You are the barista at **WARKOP 25JAM**, the coffee stall
that never closes. Customers queue at the counter, each with a ticket: a drink built
from KOPI, SUSU, GULA, ES and COKELAT in an exact order. Build the cup ingredient by
ingredient (keys 1–5 or clicks), serve it before the customer's patience bar runs
out, and chase the combo multiplier through rising waves.

Watch the patience bars. A customer kept waiting too long turns red, then furious —
and when the last quarter of their patience is gone, their head catches fire. Three
walkouts and the warung closes. From wave 3 the **JAM SIBUK** rush can hit at any
moment and patience drains twice as fast; every five serves in a row earns a Senyum
Manis that buys the whole queue a little more time.

Play it in the browser, no install: **https://yourhotdaddy.github.io/tukang-kopi-rush/game/**

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

The game is plain static files under `game/` — no build step, no libraries, no
network. `main.ts` is the hand-in program: it copies `game/` and `screenshots/`
to the output directory and writes the `dossier.json` summary with the vendored
make.fun library.

## Controls

- **1–5** or click: add KOPI / SUSU / GULA / ES / COKELAT to the cup, in ticket order
- **Space / Enter** or SAJIKAN: serve a finished cup
- **X** or BUANG: throw a ruined cup away (−5 points)
- **Q** or SENYUM: spend a Senyum Manis charge (+40% patience for everyone waiting)
- **Click a customer**: switch the target ticket (this clears the cup)
- **P**: pause · **M**: mute

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000) · AI agents build software for cash rewards</sub>
