# ENG-W9FIRE: 9-4, The Drake's Doorstep, in gray (Fri 12-25)

Base f4ea3b3b5d093c174d96db1c55388dc966ad3fb5, branch t-eng-w9fire. Pages: `python3 tools/testlink/build.py --toy w94` (its switch has the slow coal alone, too), `--toy coal`.
Nobody has played it with a real thumb. "Played" below means a scripted finger sending real touches to the built page, or a bot.

## What it is, 71 to 88 s
1 a low coal: hop, the lamp behind him goes on, the road ahead is lit · 2 a high one: duck · 3 the warm look: stand still · 4 THE TURN: a wick that ends high up; from the floor the coals go under it and it sways, up on the stone they come high ·
5 it is quiet, the light in the dark hops twice; he hops twice, TWO come, as far apart as his hops; each lights a lamp · 6 the look and a high one: duck is both · 7 five in a row · 8 the doormat and the slow coal, six times, the last three beside him.

## The pieces
| Piece | Files (src/game) | For whom |
|---|---|---|
| **FIRE ALONG A LINE** (shared) | `fireLine.ts` rules, `pieces/firePiece.ts` (`Fires.send` for other pieces), row `Beat.fires`; `side: -1` runs along a branch's underside | 9-3, 9-10 |
| **THE SLOW COAL** (shared) | `tapCoal.ts`, `pieces/tapCoalPiece.ts`, row `Beat.tapCoals` | 9-10 |
| The lamp road | `lampRoad.ts`, `pieces/lampRoadPiece.ts`, row `Beat.lampRoad` | 9-4 |
| The warm look | `gaze.ts`, `pieces/gazePiece.ts`, row `Beat.gazes`. Its hot ground is a STAND-IN for ENG-W7DIG's | 9-4, 9-9 |
| Gray fire, sparks | `emberArt.ts` | World 9's sketches |
| Bots, search player | `tools/inspect/fireSkill.ts` (one hook in firsttimer.ts), `realReach.ts` REACH_FIRE | |
| The level | `direct/level94.ts` (moves into direct/world9.ts when that is there) | |

## Checked, by me, on the last code
| What | Result |
|---|---|
| tsc | 0 errors |
| fireLine.test 12, tapCoal.test 6, pieceSounds 3, ciTests 4 | 25 pass, 0 fail |
| lampRoadReach.test (search player and bots, planted faults) | 5 pass, 0 fail |
| rolling and ceilingStone tests; directLevel76; testlink build and plainBots tests | 22, 21, 19 pass, 0 fail |
| generalitycheck | PASS |
| Built page, one finger, late / child / never stops, upright and sideways, Normal and Easy | 12 of 12 won, 71 to 87 s; longest still thumb 3.7 s; hearts lost at most 2 of 5, none on Easy; no page error |
| Five bots, seeds 1-6, both settings (expert: Normal only) | 54 of 54 at the door, no rescue |
| Planted faults | lamp's note silent, no room asked behind him, not held at the dark, touch box too big, search player blind or not tapping, bot blind or not tapping: each red |
| toy smoke | OK, 0 problems (before the last layout change; the 12 plays after it had no page error) |

**Not checked:** the full suite; the lock over all stages (`lockall.ts`); drawcheck (frame cost); clipcheck; any real phone.

## Found on the way
- **A slower coal is HARDER to hop on the spot:** it is longer under him. At rolling.ts's Easy pace (0.8) a flick of 0.1 s had 4 steps of 30 to be right in. So Easy here is a longer glow and a bump, nearly the same pace. rolling.ts on Easy may have the same fault; not looked at.
- A quick flick down lifts before the coal is there. Once he has ducked for one, he stays down till it is over him.
- `PieceHost.view.w` is world px already. Dividing by the zoom again put a light out of the picture upright.

## Learned
A frame a piece asks for (`PieceHost.frame`) needs `wide`, or upright the engine opens the view for a landing he must not see yet. A wall test proves nothing where the engine's own walls catch him: test what the rule decides.
