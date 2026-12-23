# Open water, for the level builder

One rule for the child: **if you can see the bottom, swim. If you can't, somebody's in it.** Every bad row throws as the level is laid, and says what is wrong (`openWater.ts` `waterFaults`).

Water is a row on a beat, beside its floors: `water: [{ ... }]`. The floors under it are ordinary `floors`. Working examples: `src/game/direct/swimHarness.ts`.

## Clear water
```ts
floors: [{ x0: 0, x1: 640, y: LAND }, { x0: 640, x1: 5400, y: BED }, { x0: 5400, x1: 7600, y: LAND }],
water: [{ kind: 'clear', x0: 640, x1: 5400, y: TOP, bed: BED, fish: 9,
  roots: [{ x0: 2900, x1: 3080, up: 22 }], petals: [[1466, TOP + 18], [1534, TOP + 52]], dress: [...] }]
```
| Field | Limit |
|---|---|
| width `x1 - x0` | at least 480 px. A swim worth having is 2,000 or more: he covers about 300 px a second |
| depth `bed - y` | at least 56 px; under that he wades, slowly. 150 or more for the big leap out of a dive |
| banks | solid ground at both ends, its top no more than 70 px over the water |
| a shelf to walk in on | a floor less than 56 px under the top, at the shore; its sand meets the bank by itself |
| `roots` | at least 90 px wide, `up` 4 to 70. He climbs onto them by swimming into them, or swims under |
| `petals` | his feet's height. Draw the curve you want his thumb to follow: they lead it better than words |
| `fish` | how many small ones live there; they school up behind him and leap when he does |
| `dress` | pictures only; nothing in them touches him |

## Gray water
```ts
water: [{ kind: 'gray', x0: 1500, x1: 1606, y: TOP, bed: BED }]
```
Costs a life, as bad water does today. At least 60 px wide. The toy uses 100 to 112 px on Normal and 84 to 92 on Easy, and bots still fall in: **go no wider without the bots**. No petals under it. It may never touch clear water: put a root or ground between.

## Mud
```ts
mud: { from: 'left', at: 980 }   // on a clear row
```
A clear pool that turns gray from one end once he passes `at`. It costs a life only where it has fully turned.

| Limit | Number |
|---|---|
| `at` | in the water, at least 240 px from the end the mud starts at |
| speed | 85 px/s, 60 on Easy; `speed` may go up to 0.4 of his swim (118) |
| next way out ahead of it | never more than 700 px |
| roots past `at` | no gap between two over 240 px, so once it is gray he can hop home |

## Lines
`says: [{ x, text, teach: true, does: 'swim' | 'dive' | 'leap', gone: 2100 }]`: the line goes when he has done it, is never said if he already has, and goes past `gone` either way. Three are plenty.

## Never
- Never lay clear water where a child must not go in: it is always safe, and always a way on.
- Never put anything that hurts in clear water without asking the lead: "clear is safe" is the promise the world rests on.
- Never add a breath, a timer or a meter.
- Never change `SWIM` (6-7's well, live). Open water's numbers are `OPEN_FEEL`, one set for the whole world, the same on both settings.
- Never leave `swim` and `w6-stilt` out of `stageSheets.ts` for a real level.

## Bots
`npx tsx tools/inspect/swimBots.ts --toy 6-60 --seeds 1-12` and `poorThumb.ts`. Both read `SWIM_TOYS`: add your layout there to run it. The level check and the route treat clear water as a floor, so a stage needs nothing more to pass them.
