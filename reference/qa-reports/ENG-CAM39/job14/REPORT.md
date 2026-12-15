# ENG-CAM39 job 14: 4-1's last three rough spots (draw-only)

Branch t-eng-cam41. Code head **7b1498038**, accept vs base **2e2f92cc6** (brief reference/handoffs/briefs-1214/eng-cam41-j14.txt).
Started 7:02 PM ET, report @@END@@ (budget 45 min; hard stop moved by the lead to 8:45 PM).

## The three, what drew each, and the fix
| spot | what drew it (found on the real page: trace14.mjs records one frame's canvas calls with their call sites, then skips one site) | fix |
|---|---|---|
| 1. the dark see-through box beside him at cap 3 (x ~7924) | protoArt.ts pitShade, baked into the ground squares (drawGroundChunks). groundPits took a "pit": floor bank 20 (x 8136..8256, y 3440, a 40 px dip), left wall bank 19 (x 7894..7954, y 3088, h 124), right wall the step at 8256. Bank 19 is 4-1's joint rock (level41.ts chunk(), a 60-wide floor under each lip pair), laid as a floor 124 deep, so a bank of earth (w1Pits.ts paintedBank) and a pit WALL while it hangs in the air over bank 18. The shade ran from y 3340 over bank 18's plain ledge: a dark box with a hard top. | I stopped at 7:35 (4-1's row). The lead ruled 7:40 that it is an engine fix in the kit: **lay.ts lipRocks** marks a direct floor a laid lip covers (its x span inside the lips' drawn spans, a pair meeting over it as one; its top inside a lip's band) as `art: 'lipRock'`. paintedBank skips it, so the ground painter draws no soil under the lip and the pit finder takes no wall from it. A floor no lip covers stays a floor. |
| 2. the shelf's underside under caps 2-3 ending in a ruler line | the lip picture itself (gorgePiece 'world', ledge-lip.webp): its dark wedge reaches the picture's bottom row (548 of 1476 columns opaque there) | **gorgeArt.ts lipFaded**: the lip's picture baked once with its underside faded up from the bottom edge, each column its own run (LIP_FOOT 46 world px x 0.45..1, smooth along the lip): torn and soft, never straight. Only the underside: the lip is 140 tall, its top where he stands 94+ px above the fade. |
| 3. band 2's left end: a light strip over bare rock | the band's soft foot and the fill under it were faded as TWO layers (13b): the band's end over the fill's faded end, so where both lay (from the fill's start, the band's last dense row, to the band's bottom) the cover was denser than either | **mistEnd('band')** bakes the fill under the band's foot before the fade, as the middle has it; **gorgePiece** lays the fill's end only under the band's rows |

The groundPits rule I tried first (a wall that hangs over ground at the pit's own level is no wall) is NOT in: the survey (816 builds) showed it changing the pit shades on 10 other stages (2-7, 3-1, 4-2, 4-4, 4-5, 4-8, 5-1 to 5-5); reverted before any commit.

## Counts
| check | result |
|---|---|
| real page RED -> GREEN (measures.txt; scratch 2e2f92cc6 + t-direct-41 fab249f38) | box mean luminance in it: upright 73 -> 85.8, sideways 84.3 -> 102.5 (left of it, unchanged: 103.7 / 128.2 -> 104 / 128.5). Lip bottom-edge step: upright 36.9 -> 6.1 (columns over 40: 41% -> 0%), sideways 26.7 -> 6.0 (30% -> 3%). Strip bump: upright 30.3 -> 7 (sideways its rows are under the screen, 0 both) |
| page plant: lipRock marking off | the box is back: 73.3 (plant-upright-box-cap3-x7794.jpg) |
| gorgeEdges.test.ts RED on 2e2f92cc6 | cannot load (no LIP_FOOT), EXIT 1 |
| GREEN: gorgeEdges + mistEnds + gorgeArt + lipRootCap | 13/13, EXIT 0 |
| plants (each reverted): lipRocks marks nothing / lipFootAlpha keeps all / the fill end in the band's rows | 2/3, 1/3, 2/3: each fails, EXIT 1 |
| tsc | 0 |
| generalitycheck | PASS (26 known) |
| touched vs 2e2f92cc6 | @@TOUCHED@@ |
| lock vs the record on 2e2f92cc6 | @@LOCK@@ |
| 4-1 alone on the scratch (with its data): lock before/after | @@LOCK41@@ |
| drawcheck 4-1 both ways (scratch) | @@DRAW@@ |

## paintedBank's other readers, with 4-1's lip rocks (6: the 4 joint rocks 60 x 124 and the 2 overhang shelves 180 x 30 at shelters 1 and 4)
- engine.ts:7378 (the calm water drawn over him, clipped at the banks): 4-1 has no water zones (zonePools 0): reads none, before or after.
- narrowBank.ts:47/51 (a bank under 44 wide drawn as a live post): every lip rock is 60 or 180 wide: none was a narrow bank before; none now.
- trunkFit.ts:12/31 (a decor trunk's foot): no trunk or vine stands at any lip rock (0): no reader. trunkGround still takes a moss_stone piece by its style.
- w1mix.ts:820: World 1's mixer only.
- w1Pits.ts pitWalls / hurt pits (marked drops): none of 4-1's gaps has a lip rock at its side.
- Not paintedBank, but `art`: terrain.ts draws an art piece by its own art (the lip's picture covers it) and drawProtoScene skips art pieces, as before for soil; easyMode.ts leaves a direct level whole; petals.ts `firm` skips art pieces (see the 4-1 lock line).

## Stills (stills/; real page of 4-1, scratch, before = 2e2f92cc6 + t-direct-41, after = + 7b1498038): looked at
@@STILLS@@

## Rough, plainly
@@ROUGH@@

## Found
@@FOUND@@

## Lessons applied
Check the fact before acting (traced the box to its call site, then to the row that fed it, before writing a rule); stop where the brief says stop (4-1's data); a rule earns its place by evidence (the survey showed the groundPits rule reached 10 stages: not shipped); one long run at a time; the logs name the head the lead accepts.
