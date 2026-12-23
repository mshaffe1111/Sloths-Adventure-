# DIRECT-62: 6-2 "Flat Water", the report

**State (12:22 PM ET, Wed 12-23):** laid, in the game, given to the lead to play. Code head e2c3a5d0939d440932887c33f8a7a9bc9873aa63 on World 6's base 5a02e1901.
**Exact next step:** read the lock and the unit suite when they end (both started 12:18 PM on that head); then what the lead finds as he plays; then the list under "Owed".

## What it is
`src/game/direct/level62.ts`, ten beats, 20,260 px, heights written as px over the water. Test: `src/game/directLevel62.test.ts`. Stills: `tools/engine/d62shoot.mjs` (stands him
anywhere, waits for the V to ring, reach or give). Words: `dotLinesData.ts`, `say.6-2.*`, one row each. Its goal is a sprint now, no longer stealth. The letter (`w6_note`) lies on the last
bank until 6-7 ships.

| Beat | He does | Seen nowhere else |
|---|---|---|
| 1 | over, under, round, above clear water | the sunken arch and the fish |
| 2 | springs the jackfruit, hops a hollow | the fruit leaving through the top |
| 3 | dry roots; somebody keeps step | reeds in flat water |
| 4 | steps to the mud half | lantern flowers: where they stand he cannot reach |
| 5 | feeds him, or goes over | two roads, a fruit on a string |
| 6 | the first root cannot cost (192); the second asks him to be still (172) | nothing but two green eyes |
| 7 | over, round, under | three knobs; a heart on the mud |
| 8 | two pokes in a row | the old landing's posts and fallen boards |
| 9 | one long root; when to spend the fruit | the longest root |
| 10 | gets the fruit back | great steps out of the swamp |

## The bar (on e2c3a5d09 unless a line says otherwise)
| Check | Result | Log |
|---|---|---|
| castBots 1-40, touch, both settings | 360 of 360 to the door, 0 helped on, none under 2:00 (quickest 136.7 s) | logs/bots-1-40-touch-e2c3a5d09.txt |
| the level's test | 6 of 6 | |
| tsc | clean | |
| drawcheck, 6-2 alone, both shapes | PASS | logs/drawcheck-e2c3a5d09.txt |
| lines | heard whole: just walking, the inch, he's counting and excuse me in 8 of 8 plays; the jackfruit's and black water in 6 of 8 | logs/lines-e2c3a5d09.txt |
| lock | EARLIER HEAD: 52266913f against c820d7ff4, 3,200 builds, only 6-2 moved. On this head: running | logs/lock-52266913f.txt |
| generality, registry, what holds this up | EARLIER HEAD 52266913f: PASS, 0 RED of 128 things a setting | |
| unit suite | running | |

## Difficulty: not proven
The bots miss no rings, so they lose next to nothing. With the ring habit taken away for one 3-second stretch in five (a GUESS), on 6c971a8d7: a first-timer lost 3, 4, 2, 2, 3, 0, 1, 5, 5, 2
tries over ten seeds (target 4), the crux ten put-backs and beat 7 nine; two of the ten were helped on after three deaths in one place. Grown-up (one in ten) 3, 2, 0, 0, 1. Easy 0 or 1.
The shared hand cannot read hanging yet. It decides.

## Rough, plainly
- The mud is a cut-out brown shape: the V's drawing, with ENG-W6MUD.
- Who never stops walking may miss "Not afraid of black water" or the jackfruit's line (2 of 8 plays each).

## Owed
Bots with the fake input; seedlist --check; frame time against 4-3 (bar 1.2x); generality, registry and held-up again on the final head; the hand on the claw; the lead's play.

## Found, not mine (each reported)
Mended: the V judged no claw root; he gave the fruit back too late; the jump finder took a tree, then a stump, on a root for a gap; Dot's "Jump, then flick up again" after a spear.
Open: the mud's shape. artUse is red on eight World 5 pictures (the lead: not this level's).

## Learned
- The biggest cost was laying before the claw was frozen: each join moved something (a 46 px landing became a trap, the petal check went red twice).
- One browser at a time. Three, or a browser beside the suite, starved everything and the runs had to be repeated.
- Play the whole level through the lines tool the hour it is laid: it found the ending nobody ever heard.
- What a bot loses here is time under a hungry spear, not the number of trees: measure by beat before moving anything.
- A stills tool that jumps him about shows cards where no player sees them. Check by walking there.

## Hours and cost
From 10:26 AM; laid whole and played end to end by 10:54 AM; the head to play at 12:18 PM. About $25.60 so far (get_session, 12:22 PM).
