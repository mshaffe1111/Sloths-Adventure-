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

# 9-3 EMBER CANOPY, the first half (gray sketch)
Page: `python3 tools/testlink/build.py --toy w93`. The rule: `src/game/emberBranch.ts`; the piece: `pieces/emberBranchPiece.ts`; the level: `direct/level93.ts`; a marked branch is clawRoot.ts's, with `tap`.

| Beat | What it asks |
|---|---|
| 1 one ember | the leaves bend, a glow, it rolls along the top; leaves lie low over him, so a hop does not clear it. He taps: he is under the branch |
| 2 below as well | on top, below, on top |
| 3 the fork | up: he hops to the higher branch, or runs off the end and hangs under it; from below, thumb down: the lower one. Petals on both |
| 4 the stump | across the top of black bark; under it a spark comes. He waits a moment on bark that ticks |
| 5 the hard place | over, under, over, over, under |
| 6 the pot | a small flame drips in the doorway; he stands still, holds the pot up: hiss |

An ember blackens the bark it rolls over. Black bark holds him 0.7 s (Easy 1.0), ticks, and falls; he drops into his claws, no heart gone. Put back, the bark is whole.

## Checked, by me, on this code
| What | Result |
|---|---|
| tsc; generalitycheck; toy smoke | 0 errors; PASS; boots clean |
| emberBranch.test (tap and flick, each side safe from the other's ember, bark, fork, pot, sounds counted, three thumbs, search player, bots, two planted faults) | 9 pass, 0 fail |
| fireLine, tapCoal, sfxRec, pieceSounds, ciTests; lampRoadReach (9-4) | 40 pass; 4 pass |
| World 6, since clawRoot.ts and the engine's claw step changed: clawRoot, clawRootCost, clawRootPlay, theV, heldUp, flowerReach, directLevel 62, 66, 67, 68, 69 | all pass |
| Built page by one finger, both ways up, last code | Normal: late and child 35 to 37 s, no heart lost, longest still thumb 2.7 s; never stops 64 and 67 s, FOUR hearts of five lost both times. Easy: 36 to 37 s, never stops 66 to 69 s, no heart lost |
| Five bots, seeds 1-8 on 9-3; 1-3 on 9-4 | 72 of 72, 35 to 91 s; 27 of 27 |

(Late's two Normal plays were on the build just before the cracks were redrawn and the flame hung lower.)

**Not checked:** the full suite; the lock over all stages; drawcheck; clipcheck; a real phone; no person has played it.

## Found on the way
- **He could walk over the whole level.** The search player hopped onto the leaves and strolled along the top, over every ember and the stump. The leaves are now deeper than a double hop.
- **A flick would have rolled him under.** The phone throws a tap as the finger lands and takes it back when it turns out a flick. On a branch the tap now waits until it is certain (test 2).
- **A loop at the fork.** Whoever fell just past the end was taken back into his claws there. Not where another branch lies right under him.
- The glowing cracks in the bark were drawn as a row of > > >: arrows. One long crack now.

## Learned
A roof he must not hop is a floor he can walk on: ask the search player before believing it. A bot with an older skill for the same thing (here World 6's roots) plays that one, and the new skill is never run: change the new one and see that the numbers move.

# 9-4, the cold read's nine rulings (work in progress, Fri 12-25, 5:55 PM ET; code 464c2811e)
Page: `--toy w94` gray, `--toy w94p` in ART-W6's paint (4a2bd05c4 is merged in; it plays on the new layout, I looked at it once, sideways).

| Ruling | State | What it does now |
|---|---|---|
| 1 a real throw | IN | a tap whose flight goes by over the bowl puts it in, the first one too: hop and hit it on the way up. At the top of the hop from far off it flies over; close under the lamp it knocks on the bowl, and the lamp swings. About two of three hits out of a hop go in. From the ground, settled, never before the sixth |
| 2 the picture stays | IN | till the lamp burns and 0.4 s more |
| 3 two cords | IN | from the ground the long cord burns, and its petal comes to him; from the block the short one, and that opens the way. Who lights the way first has left the petal |
| 4 the light from above | OUT of the level | taken out. gaze.ts and its piece are still there, used by no level: delete, or keep for another? |
| 5 the foot in the dark | NOT NEW | it was already in the version they read, and they saw "a wall". So it does not read: open |
| 6 all five lit | IN | upright too, together, for 1.2 s before the light goes on |
| 7 the little coal | IN | out of the bowl, after him, waits when he waits; he looks back at it once; it lies down on the mat |
| 8 they do what he did | IN | at the second lamp: nothing flies; he hops, the light hops; he ducks, it ducks; each thing he did hangs in the dark as a small coal, low or high; then they come in his order, as far apart. The five are his too: what he does there, or, if he does nothing, the last five things he did |
| 9 a breath, and both ways the same | IN | nothing sets off while he is getting up on the block; up there 0.8 s more. Upright a coal comes out nearer and glows longer: the same 1.8 s from first glow to the light's end |

The stretch from the block to the slow coal: 7 coals at the most, was 9.

## Checked, by me, on 464c2811e
| What | Result |
|---|---|
| tsc | 0 errors |
| tapCoal; fireLine, sfxRec, pieceSounds, ciTests; lampRoadReach | 10; 38; 4 pass, 0 fail |
| ... of it: a hand that hops and ducks at random | 8 hands at each of the two places, both settings: each got its own things back, in order, within 0.12 s |
| Built page, Normal | child both ways, late sideways, never-stops upright: 66 to 76 s, no heart lost, longest still thumb 3.9 s |

On the build before (its last road 90 px longer): Normal 6 of 6 and Easy 5 of 5 won, one heart lost once by the child's thumb upright; bots 36 of 36, 68 to 117 s; emberBranch 9 pass; generalitycheck PASS.

**Not checked:** Easy, and two of the six Normal plays, on this very build; the petal's way to him seen on the page (tested headless only); the notes the light answers with, by ear; the full suite, the lock, drawcheck, clipcheck, a real phone.

## Tomorrow
1. 9-4: ruling 5; look at the petal and the knock on the bowl on the page; ART-W6 to look at w94p again (the hanging coals, the little one and the petal lamp are not painted); "the dark gets hills" (the lead, 5:18 PM): I don't know yet what is meant, ask.
2. 9-3's second half, the lead's four: no four hearts lost by the never-stopping thumb (after two in a row the next one comes late enough to be seen); black bark seen to fall once, right at the start, where it costs nothing; name whom he grows fond of BEFORE laying it; sideways the lava in the picture while he is on top.

## Learned
`git fetch --depth=N` of a commit my own branch is built on cuts this clone's history there, and the toy build then says main's release is missing. The release was not missing. Fetch such a commit without `--depth`.
