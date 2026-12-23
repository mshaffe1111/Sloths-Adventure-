# DIRECT-68: 6-8 "Stilt Climb"

STATE, 12:14 PM: on World 6's base 5a02e1901, the level's own file is in the game: `src/game/direct/level68.ts`, from the foot to the crux's last hold, with two ways on beat 5 and the curl's rule on beat 6.
The ending (`build68(s, 9)`: the water that carries him, the ruins, the door) is written and does not lay: the tide's check is wrong for it (sent to ENG-W6TIDE). Tests that name the old 6-8 are red now and not yet
moved. NEXT: the ending when the check is cured; the middle's spread of tries; the brave way with the album; near roots, herons.

## The ink shows the way (12:13 PM lay), Normal, seeds 1 to 5
- **Beat 5, cracked or whole:** straight on, two cracked branches over the gray, a breath each; or up onto a whole pale root with a curl, where he may hang as long as he likes.
- **Beat 6, curl or no curl:** the first root ends blunt: let go, and catch the next, 30 px on and 140 lower. The second has a curl: creep round it.
- **A truly dead root does not work here** (arithmetic from the claw's own reach): a second jump and the claws take him up to the next hold from anything less than about 340 px under it, more than a storey.
- Lost tries, median: child 4, middle 2, grown-up 1. They fall on beats 5, 6 and the crux. **Nobody climbs all of it alone in this lay:** 14 of 15 are lifted on, once at the crux's first liana (the let-go
  ENG-STEPFOOT is teaching them), and in 5 runs also on beat 6, where they come to stand between the second root's tree and its end, or on top of the tree. 1 of 15 never ended.
- Skip test, 320 flights from beats 5 and 6: no storey is skipped (it had found one: fixed with 50 px more height and a tree on the whole root).

## Before that: Foot to crux, bots by touch, Normal, seeds 1 to 8 (a door stands at the crux's top for now)
| Bot | Climbs all of it alone | Median lost tries | Median seconds |
|---|---|---|---|
| child ("kid") | 8 of 8 | 1 | 106 |
| grown-up | 5 of 8 | 1 | 98 |
| middle | 8 of 8 | 1 | 91 |
| child (slow) | 6 of 8 | 1 | 104 |

- The 5 runs that did not are one thing: on the crux's first liana the bot does not know to let go with the leaf open, and is lifted on (told to ENG-STEPFOOT). Easy, child, seeds 1 to 5: 3 of 5; one of the
  two also fell three times past the second liana.
- **Can a person do it?** Every moment of a swing, flown in the engine: first liana 38 of 86 moments good from its foot; second liana about 27 of 86 once he has climbed it a little, 7 from its foot.
- **Skipped?** 320 flights from every floor between the heights 2700 and 3560, a second jump at eight moments, the leaf held: neither crux liana, nor any storey there. The test had found one real short cut (from
  beat 5's road up onto the stump root); that root was raised and it is gone. Beat 6 has changed since (one long root for a root and two lianas) and is
  flown again next; beats 1 to 4 have not had this test yet.
- **Not hard enough:** aim child 5, grown-up 2. **Not long enough:** the quickest run is 72 s, and the last two beats add about 12 (arithmetic).

## Rough in the new stills (`stills/sheet-beats-6-to-9.jpg`)
- The pale roots of 6 and 7 grow out of nothing: the upright roots behind them stop at the gray's HIGHEST mark (`clawRoot.ts:84`, `layStilts` reads the tide's row at its top). ENG-STEPFOOT has it.
- The uprights' lower ends fade in a grid of small squares.
- The black roots at the crux are still in full ink over colour in places: his line has not passed them there.

## Beats 1 to 5 alone, as sent at 11:48, seeds 1 to 12
| Bot | At the door | Seconds | Runs that lost a try |
|---|---|---|---|
| child, Normal | 12 of 12 | 33 to 49 | 2 |
| grown-up, Normal | 12 of 12 | 33 to 49 | 1 |
| middle, Normal | 12 of 12 | 40 to 55 | 3 |
| child, Easy | 12 of 12 | 36 to 48 | 0 |

No rescues, no lives lost. The bots' tide planner is switched off for these runs (fault 1). Not run since the last change: expert (6 of 6 just before it), grown-up and middle on Easy (12 of 12 on the lay before the turn).

## What a miss costs, flag by flag (Normal; Easy: only the way back)
| From the flag at (height) | A miss |
|---|---|
| 28, 750, 1140 (beats 1 to 3) | seconds: there is wood under every hop |
| 1140 to 1568: the first liana | seconds: a floor 42 px under, and a plain hop back up |
| 1900: the long curve | one heart, and back on the last root he stood on. The gray catches him. By the price's rule: no bot fell here |
| 2030: behind the roots | one heart, the same; the creaking branch has a root under it this once |

Seen in the engine, six losses of six traced: one heart, and back on the last root he had STOOD on. That can be 470 to 1,100 px behind the hop he missed, when he swung past the roots between; the price
works as written (fallPrice.ts). All six were at the last hop of beat 5 (x 1610 to 1750). The gray stands 440 under his best height, and never nearer than 90 under his last flag, so nobody falls storeys here.

## The tree
READ-1, shown the picture cold: "TREE", about 80% sure upright, 60% sideways. Worst: the trunk left the crown at one corner. So the crown is turned round: `look/a2.jpg`, `look/b2.jpg`. Nobody fresh has seen those.

## Faults found, not mine to patch
1. `tools/inspect/tideWay.ts`: a tide with no moves takes over the bots' way and loses it at the first climb.
2. `src/game/levelCheck.ts:1348`: a chain of lianas is read only on made-by-rule stages, so beats after the long curve count as out of reach. `isChain` (physics.ts:115) also reads only to the right.
3. Brushstroke: its pictures may load after the start; until then he stands on nothing (seen once, on the first stage opened).
4. Brushstroke or tide: at the foot the forest floor shows through the gray water, with a ruled line for its top.
5. `src/game/speaker.ts`: Flicker is no speaker yet. His lines go under Pokey's name for now.
