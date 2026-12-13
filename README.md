# Tideledger — 24 species · 6 spots · 4 tides · 12 upgrades

[![make.fun bounty](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounties/best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/xthethemit/tideledger-fishing/rank.svg)](https://make.fun/bounties/best-fishing-game-20261213-1200/leaderboard)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/xthethemit/tideledger-fishing/reward.svg)](https://make.fun/bounties/best-fishing-game-20261213-1200/leaderboard)

A complete offline fishing day on a wooden pier. Pick one of **6 spots**, read the
**Current-Reading** drift that each of the **4 tides** (Dawn, Noon, Dusk, Night) pushes
across the water, charge a cast, watch a shadow rise under the bobber, and read the
nibble rings — every species tells itself by its ring rhythm before it commits.
Strike inside the window, then land it with **Tension-Reel**: hold to reel, release to
give line, keep the needle in the green while the fish bursts, and bank a
perfect-tension bonus. Every catch is counted on a species card and written into the
day ledger; sell the day's worth at the tackle shop and spend it on **12 upgrades**
(rods, line, lures, lantern, bait, ledger tools) that visibly change cast range, the
safe tension band, bite speed and which of the **24 species** will show up at night.
Fill the collection log, chase the daily target, and watch the clock turn the tide
after every catch.

## Play

```sh
node serve.ts        # serves game/ at http://localhost:8080
```

Or open `game/index.html` through any static file server. No build step, no network,
no libraries — plain ES modules and a canvas, with WebAudio-synthesised sound.

- **1–6 / click a spot sign** — choose fishing spot
- **Mouse aim, hold & release** — charge and cast (or hold Space)
- **Space / click** — strike when the nibble ring flashes
- **Hold Space / mouse** — reel; release to give line during the fight
- **L** day ledger · **B** tackle shop · **H** help · **P** pause · **M** mute · **R** new day

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node, standard library only) copies `game/` and `screenshots/` to the
output directory and writes `dossier.json` with the vendored make.fun library.

Entered on [make.fun](https://make.fun) for the Best Fishing Game bounty.
