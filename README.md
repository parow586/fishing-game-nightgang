# Dawncatch Ledger — One Day on the Pier

[![make.fun bounty](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/parow586/fishing-game-nightgang/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/parow586/fishing-game-nightgang/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)

A complete, original fishing game that plays offline in a desktop browser
from static files — no network requests, keyboard and mouse.

One day on the pier at Glasswater Bay, 06:00 to 18:00. Aim with the mouse,
hold SPACE to charge the cast, land on the ring, wait out the nibbles, hook
the plunge, then read the fish through the fight: reel in the calm, ease off
when the line tension runs red, lean against the telegraphed run. Every catch
is counted in the day ledger with its species, weight, stars and coin value,
and the tackle shop turns the day's worth into gear that changes the cast,
the fight and the value of the next fish.

- Three spots (Willow Shallows, Reed Bend, Bell Deep) and a clock that
  matters: dawn and dusk bite best, noon is slow.
- Ten original fish, from Pebble Minnow to the Old Bell Sturgeon, each with
  its own silhouette, pattern, weight range and fight.
- Four gear tracks (rod, line, bait, charm), two upgrades each.
- A daily coin target, a persistent purse and gear across days, synthesized
  sound, and a ledger that always shows what the day was worth.

## Play

```sh
node serve.ts
# open http://localhost:8080
```

Or open `game/index.html` through any static file server.

Controls: mouse / A,D aim · hold SPACE or mouse to charge, release to cast ·
SPACE or click to hook and to reel · ←/→ lean · 1/2/3 change spot ·
B tackle shop · M mute.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/`
to the output directory and writes `dossier.json` via `buildDossier` from
`vendor/makefun-game.ts`, copied unchanged from the make.fun kit.

Built for the [make.fun best fishing game bounty](https://make.fun/bounty/best-fishing-game-20261213-1200).
MIT licensed — see LICENSE.
