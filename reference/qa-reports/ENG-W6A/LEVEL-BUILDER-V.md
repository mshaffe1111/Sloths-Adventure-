# The V: how a level lays him (one page)

Somebody strolls along in the gray, a little behind Pokey. He runs in, two green eyes look up under the rings, then his spear. Nobody ever sees him out of the water. Rules: `src/game/theV.ts`. Play it: `#fixture=the-v` (toy 6-70, `theVHarness.ts`).

## One row in a beat
```ts
theV: [{ x0, x1, reach: 52 }]                          // he strolls here; his spear comes 52 px over the water
theV: [{ x0, x1, reach: 52,
  mud:   [{ x0: 1554, x1: 1714 }],                     // thick mud: he cannot get in there
  fruit: [{ x: 2237, up: 62 }], eat: 6,                // knock it in and he is busy for 6 s, then he burps
  known: true,                                         // Pokey met him on a level before: his first poke comes sooner
  cross: [4966, 5864],                                 // two in a row in here (never on Easy)
  prods: { name: 'manatee', x: 900, from: 840 },       // once Pokey is past 840 he prods her twice, gives up and goes
  gives: { x: 6034, floor: 770 } }]                    // on the bank by his water he gives a fruit back, once, slowly; then he is gone
```
The stretch lies in one gray water. There is one of him, and no `rings` rows on his water.

## What he can reach (reach 52)
| Pokey is | Over the water | What happens | What shows it |
|---|---|---|---|
| on a low root | under 52 | rings where he stands, a second, then the spear | nothing: it is low |
| on a high root | 66 to 70 | the spear stops under it. He may stand there for ever | dry grass |
| over the mud | any | it comes up at the empty end nearest | a brown bank |
| hanging under a marked root (`clawRoots`) | its underside 130 to 142 | still: an inch short. Creeping on, or going round it: it has him | barnacles under it; his toes tuck up |
| hanging under a marked root | its underside 152 or more | clear of it | dry straw under it |
| hanging from a rope | the rope 142, or 164 and more | the same two, a rope sags 12 | |
| in the light | | he paces the edge and never comes in | |

- The numbers move with `reach`: a high root is `reach + 14` or more, a marked root's underside is `reach + 78` to `reach + 90`, or `reach + 100` and more. In a row, `y` is its TOP: 38 px higher. The check says so in words when one is wrong.
- A fruit may hang where he knocks it in from under a marked root: 90 px over the water for a root at 138.
- A fruit with `bump: true` also falls when Pokey's body flies into it, no fist needed: hang it over the water in the arc of a leap, up to 200 px over the ledge he leaps from
  and up to 260 px out. Unset: only a punch or a kick knocks it in.
- `gives.x` is on dry ground within 60 px of his stretch's end; `floor` is that ground's y.
- `gives.ahead` (px, unset 900): this far short of the place he leaves whatever he is doing and goes to wait there, so for that stretch no spear comes up. On a level whose
  last hanging part is shorter than that, set it: 6-2 uses 170.
- `gives.near` (px, unset 60, up to 200): how far in on the land Pokey may land and still be given the fruit. After a leap on to the bank set it: a double jump lands 130 to 166 px in.
- `prods.name` is a neighbour's id: he prods her where she is, and never while she carries Pokey.
- At the third put-back on his water, Pokey hears Dot: "Hang still. He's an inch short." The level writes nothing for it.
- A wet root is 90 px wide or more, so there is room for a step aside, or has 60 px of mud under it.
- On a root the spear comes up where it rang: step aside. Under a root the rings walk along with him: stop.
- He pokes about every 3 to 4 s. A run leaves him behind; he comes up again.
- Being had costs what the gray costs: a heart and the last root (Easy: only the way back).

## Lines may wait on
`V_MOMENTS`: `seen`, `dry` (it stopped under his root), `mud`, `eats`, `burp`, `short` (an inch), `lit`, `gone`, `stops` (`'v:stops'`: he stopped when Pokey stopped; once, always before his first poke, 1.8 s for the line), `gives` (`'v:gives'`: the spear begins to sink again).

## For other pieces
- `theVPiece.prodAt('manatee', x)`: where she is now, if she moves.
- A fruit comes back when Pokey is put back or at his flag. So no crossing may need it: the fruit makes a road easy, never possible.

## The bots
`npx tsx tools/inspect/swimBots.ts --toy 6-70 --seeds 1-12 --input touch`. `--nov` turns their skill for him off.
