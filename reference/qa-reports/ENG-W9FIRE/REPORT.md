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
| The warm look | `gaze.ts`, `pieces/gazePiece.ts`, row `Beat.gazes`. Its hot ground is ENG-W9HEAT's | 9-4, 9-9 |
| Gray fire, sparks | `emberArt.ts` | World 9's sketches |
| Bots, search player | `tools/inspect/fireSkill.ts` (one hook in firsttimer.ts), `realReach.ts` REACH_FIRE | |
| The level | `direct/level94.ts` (moves into direct/world9.ts when that is there) | |

## Second round (the lead's three orders for the coal, and the real heat)
| Order | What it does now | Measured |
|---|---|---|
| a rally quickens | everything the coal does takes less time, from the second touch out of the air to the fourth; let one settle, or belt it, and it is slow again (`tapCoal.ts paceOf`) | touch to touch 1.87, 1.63, 1.33, 1.10 s; Easy 1.90, 1.73, 1.60, 1.40 |
| upright it never leaves the picture | the dark it comes from is 290 px off; far off it is small, and waits there glowing; the first one waits till the view is open | out of the picture 0.0 s in every play since, both ways up |
| a sniff of its own | the air that swells before the ocelot's third "beaten" take falls, 0.29 s of it, and nothing of the fall (`sfxRec.ts` 'sniff', new `RecCall.first`) | chosen by its spectrum; NOBODY HAS HEARD IT YET |
| ENG-W9HEAT's heat under the look | bcbdfd7f8e0246aeb03d5fb5e6b6ce5bbaff906f merged; my stand-in is gone. Going on under the look for two seconds sits him down on Normal, never on Easy; standing still he is let go before he is hot | rule test |

Also: never one coal too many (one used to come after him down the road when the lamp was lit already); a swing that is live stays live, however fast he taps.

## Third round (the lead's five rulings, and one fault of mine)
| Ruling | What it does now |
|---|---|
| 1 the end of the light is no wall | he puts a foot into the dark, steps back with his arms up (his painted step-back), and looks over his shoulder; the next times only the look. Only how he is DRAWN: any other wish of the thumb, or a coal that is near, ends it at once |
| 2 the high wick | the light ends before the stone; one coal goes under the wick, it sways and stays cold, and only then the light shows the stone (`LampStand.edges`) |
| 3 two, because he hopped twice | a light rests in the dark; he hops, it hops once; he hops again, it hops twice, then two coals come. One comes by itself after 1.6 s, the next 0.7 s after the last (at 2.5 s a still thumb lay 5.3 to 5.6 s; the 4 s rule wins) |
| 4 the five move him | after each lamp the light ends 46 px further on |
| 5 WELCOME, GO AWAY | as it was |
| nobody is held for ever (mine) | after three hits at a stand the next coal leaps over him and lights his lamp |

## Checked, by me, on this hash's code
| What | Result |
|---|---|
| tsc | 0 errors |
| fireLine, tapCoal, sfxRec, pieceSounds, ciTests tests | 40 pass, 0 fail |
| lampRoadReach.test (search player, bots, planted faults) | 4 pass, 0 fail |
| Built page by one finger, three thumbs, both ways up | Normal 6 of 6 on this very code, 73 to 83 s, longest still thumb 3.4 s; hearts lost 0 to 2 of 5, ONCE 4 (the thumb that never stops, sideways). Easy: late 2 of 2 on this very code, 90 s, 3.9 s; child and never-stops 4 of 4 just before the last trim of the quiet stand. The slow coal out of the picture 0.0 s |
| Five bots, seeds 1-5, just before the last trim of the quiet stand | 45 of 45 at the door, 77 to 132 s |
| generalitycheck | PASS |

**Not checked:** the full suite; the lock over all stages; drawcheck; clipcheck; a real phone; the sniff by ear.

## Found on the way
- **A slower coal is HARDER to hop on the spot:** it is longer under him. At rolling.ts's Easy pace (0.8) a flick of 0.1 s had 4 steps of 30 to be right in. So Easy here is a longer glow and a bump, nearly the same pace. rolling.ts on Easy may have the same fault; not looked at.
- A quick flick down lifts before the coal is there. Once he has ducked for one, he stays down till it is over him.
- `PieceHost.view.w` is world px already. Dividing by the zoom again put a light out of the picture upright.

## Learned
A frame a piece asks for (`PieceHost.frame`) needs `wide`, or upright the engine opens the view for a landing he must not see yet. A wall test proves nothing where the engine's own walls catch him: test what the rule decides.
