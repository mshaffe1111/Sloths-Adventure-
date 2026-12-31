# Which tests read hearts while the headless play is shielded (ENG-W5G, 12-27; asked by the lead, 7:06 PM ET)

`RealPlay.safe` is **true unless a test sets it false** (`realPlay.ts:176`): `invincibleTimer` is set to 1e9 on every step, and `damagePlayer` returns at once. So "no heart lost" says nothing about a HIT there.
What the shield does not stop: a fall that costs a heart (`heartFall`), a piece's `toFlag`. A test that reads those is not blind to them.

**How it was found (CHECKED, in a throwaway copy of 3dcf3c232, nothing in the repo changed for it):** 204 test files that name hearts or lives were run twice. Once as they are, with every hit the shield
swallows and every heart a test reads written down; once with the shield off for all of them (except where a test itself asks for it).

## In short
- **61 files, 187 tests read hearts with the shield up.** With the shield off **all of them are still green**: what they say is true today. But they would stay green if a hit came tomorrow.
- **3 more files compare a heart count that does not exist** (`.health`; the game's is `player.hp`): undefined with undefined. They can never go red.
- **One test is green only because of the shield, and it hides a real way round a ride: 5-6, Normal** (below).
- Of the 96 hits the shield swallowed in these runs, none fell in a test that reads hearts.
- The bots that report hearts (first-timer, and the tiers and casts that run on it) and `tools/validate/play.ts` take the shield off: their numbers stand. `tools/difficulty/hand.ts`, `clawHand.ts`, `tideHand.ts` keep it on, on purpose: they count missed leaps, not hearts.

## 1. The one that hides something: `directLevel56.test.ts:220`, "a ride IS the way"
It says: with the trolley away, his best double jump from the lip never lands on the far bank. With the shield off, on Normal, at the second ride (x 15768 to 16488) it does, in 11 of the 48 leaps tried: something hits him in the
air (x 16110, y 1014), the knock throws him on, and he stands on the far bank at x 16482, one heart poorer. The first ride on Normal: never, in 48. Easy: not settled (the test stops at its first fault; the one leap I looked at there did not get over). **On the list for after 0.10.29 (the lead); not touched.** (What hits him I did not look up.)

## 2. A heart count that does not exist
`copyHand.test.ts:88, 100` · `w5ChairsHard.test.ts:18` (used at 24, 38, 98, 112) · `w5ChairsReal.test.ts:24, 82, 87`. **Cured, on the lead's word (8:20 PM), in one commit of tests only:** they read `hp` and `died`, off the shield. All 65 tests of the three files green; with one hit planted in every play, 6 red.

## 3. Lives
Headless, `loseLife` only sets `died`; `e.lives` never moves (nine hits, shield off: hp 0, lives still 3). These compare `lives` and do not look at `died` anywhere:
beadHall.test.ts (229) · chairChannel.test.ts (30, 33, 51, 54) · chairWall.test.ts (98, 100) · chaseRespawnReal.test.ts (70, 76, 106, 117) · dareRooms.test.ts (81, 97) · dareRow.test.ts (163, 165) · directLevel52.test.ts (363, 369) · directLevel55.test.ts (115, 122) · directLevel62.test.ts (159) · directLevel74.test.ts (203, 204, 275) · directLevel82.test.ts (38, 49) · fallEnds.test.ts (134, 147, 206, 208) · fallPrice.test.ts (55, 59, 70, 77) · feelPairRoom.test.ts (255, 264, 296, 300) · fernPiece.test.ts (187, 202) · gaitNose.test.ts (70, 162) · gaitRest.test.ts (45, 136, 140) · gaitRow.test.ts (49) · greatBird.test.ts (27, 43) · hall.test.ts (298, 305, 549, 550) · helpLadder11.test.ts (61, 71) · tools/inspect/hopJudged.test.ts (164, 166, 924, 925) · gen2/hurtFloor.test.ts (231, 238, 244, 254) · gen2/legsHome.test.ts (183, 184) · logHandover.test.ts (45, 50) · meecaQA.test.ts (98, 335) · missFall.test.ts (27, 31) · mossEdge.test.ts (42, 57, 105, 111) · mossSlide.test.ts (293, 312) · neighbours.test.ts (42) · tools/inspect/pacerRespawn.test.ts (65, 81, 117) · tools/inspect/riverRide.test.ts (514, 515) · safeStart.test.ts (53) · softFall11.test.ts (68, 75, 128, 135) · w5ChairsHard.test.ts (18) · w5ChairsReal.test.ts (82, 87) · w5RespawnStill.test.ts (27, 29, 34) · gen2/w6Rooms.test.ts (175, 243, 250, 261) · gen2/w7Rooms.test.ts (161, 182, 189, 210) · w7SlideRow.test.ts (87, 91) · gen2/w8Rooms.test.ts (206, 274, 281, 340)

## 4. The files that read hearts with the shield up
Cure for each: `r.safe = false` after the play is made (as `again72.test.ts:16`), then one planted hit to see it red. With the shield off they were green here, so it should cost nothing.
"Lane": the name that stands most often in the file's commits; a guess at whom to tell.

| file (src/game/ unless it says otherwise) | tests | lines | lane |
|---|---|---|---|
| arriveRow.test.ts | 2 | 102, 108 | ENG-W5B |
| barRows.test.ts | 1 | 239, 253 | ? |
| basketRow.test.ts | 4 | 211, 228, 488, 780 | ENG-W6BASKET |
| brow.test.ts | 2 | 129, 133, 154, 160 | DIRECT-54 |
| ceilingStone.test.ts | 1 | 123 | ENG-W6LIGHTS |
| chairChannel.test.ts | 2 | 30, 33, 51, 54 | ? |
| chairWall.test.ts | 1 | 301 | ENG-W6LIGHTS |
| chasePiece.test.ts | 2 | 212, 216 | ? |
| chaseRespawnReal.test.ts | 1 | 71, 78, 79 | ? |
| digFalls.test.ts | 1 | 310, 324 | ENG-LIGHT |
| directLevel32.test.ts | 1 | 260 | ? |
| directLevel53.test.ts | 2 | 107, 120 | ENG-W5C |
| directLevel66.test.ts | 1 | 135, 142 | ? |
| directLevel71.test.ts | 1 | 136 | ENG-W6HERD |
| directLevel76.test.ts | 6 | 33, 41, 79, 81, 100, 111, 194, 201, 222 … | ENG-W7DIG |
| directLevel81.test.ts | 1 | 53 | ENG-W6MUD |
| dugFinds.test.ts | 1 | 126, 136, 140 | ? |
| dugLumps.test.ts | 1 | 81 | ? |
| eyes.test.ts | 1 | 126, 138 | ? |
| feastPlay.test.ts | 1 | 388, 396 | ENG-W5D |
| fernPiece.test.ts | 1 | 187, 201 | ? |
| fistVine.test.ts | 1 | 121, 124 | ? |
| follow.test.ts | 3 | 404, 421, 432, 438 | ? |
| footClimb.test.ts | 1 | 118 | ENG-W78 |
| friendsRow.test.ts | 2 | 190, 200 | ? |
| gaitNose.test.ts | 20 | 70, 162 | ? |
| gaitRest.test.ts | 5 | 45, 136, 140 | ? |
| gaitRow.test.ts | 12 | 49, 155, 256 | DIRECT-59 |
| greatBird.test.ts | 2 | 27, 43 | ENG-W6LEAF |
| greatHand.test.ts | 1 | 43 | ENG-STEPFOOT |
| hall.test.ts | 29 | 102, 112, 298, 305, 598, 603, 667, 681 | DIRECT-59 |
| heatGround.test.ts | 8 | 76, 79, 119, 127 | ? |
| hornLookRow.test.ts | 1 | 103 | ? |
| hunted.test.ts | 2 | 188, 192, 196 | ? |
| hush.test.ts | 2 | 141, 148, 160 | ? |
| level710.test.ts | 2 | 62, 72 | DIRECT-65 |
| lookAlong.test.ts | 1 | 43, 45 | ENG-W6TIDE |
| meecaReal.test.ts | 5 | 71, 82 | ? |
| mossSlide.test.ts | 4 | 184, 293, 312 | ? |
| openWater.test.ts | 3 | 221, 230, 234, 237, 245, 251, 252, 260, 266 … | READ-2 |
| padsRow.test.ts | 6 | 213, 222, 232, 243, 269, 279 | ENG-W5E |
| palmToy.test.ts | 2 | 20, 31, 83 | ENG-W6MUD |
| ringsCard.test.ts | 1 | 76, 79 | ENG-W6A |
| riseHeat.test.ts | 5 | 57, 101, 104, 315, 324, 330, 377 | ENG-W5G |
| rowsRow.test.ts | 3 | 97, 108, 151, 166 | ENG-W5B |
| shyRow.test.ts | 3 | 137, 147 | ENG-W5T |
| sneeze.test.ts | 2 | 21, 35 | ? |
| softFall.test.ts | 2 | 58, 68 | ? |
| softFall11.test.ts | 1 | 128, 136 | ? |
| stoneBird.test.ts | 2 | 44, 49 | ? |
| thornSetBack.test.ts | 2 | 49, 56, 61 | ? |
| troopLevel.test.ts | 1 | 48 | READ-2 |
| gen2/worlds/w3HurtLine.test.ts | 1 | 37, 39, 49, 52, 53, 54 | ? |
| w5Joined.test.ts | 2 | 138, 141 | ENG-W5JOIN |
| w5NarrowTop.test.ts | 3 | 28, 34 | ? |
| w5RudePlay.test.ts | 4 | 31, 49, 76, 85 | ENG-W5G |
| w5TrolleySeat.test.ts | 4 | 118, 126, 131, 139 | ENG-W5B |
| w7Moments.test.ts | 1 | 29 | DIRECT-61 |
| gen2/w8Heart.test.ts | 1 | 54, 64 | ? |
| wallWater.test.ts | 1 | 41 | DIRECT-52 |
| wantRow.test.ts | 2 | 155, 162 | ? |

## The root, if you want it at the root
The default is the fault: a play is shielded without a word. A small cure in one place: reading `hp` or `statHeartsLost` from a test while `safe` is true and nobody said so throws ("shielded: say r.safe = false, or r.safe = true if you mean it").
It would light up exactly this list. Yours to decide; I have changed nothing outside 9-2.
