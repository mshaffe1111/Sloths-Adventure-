# DIRECT-58: 5-8 "Where She Stopped"

## Where it stands (12-22, resting until the join)
GO given. The whole level is laid as data and plays start to end on a SCRATCH union of t-eng-w5h, t-eng-w5join and t-eng-w5f (never pushed). The real
base is the join. Until it comes: `draft/level58.ts.txt` (the level), `draft/words.diff` (its lines, title, clue, journal, hint, the old aside out).
**Next step, when J3 of the join is on origin (t-eng-w5join), in one pass:**
1. Merge it into t-direct-58. Put `draft/level58.ts.txt` at src/game/direct/level58.ts, `draft/directLevel58.test.ts.txt` at src/game/, apply
   `draft/words.diff`, add the line in direct/registry.ts.
2. Add the rows the pieces now have: `light: [{ x: 0, mood: 'moon' }]`; beat 4's middle flower `size: 1.5`; `s58light` on `'moon:light-gone'`; on the great
   flower's row `waited: { worn: marks.flower + 120, strand: marks.flower - 210 }`; the quiet place on beat 8 (`quiet: [{ x0: marks.carving - 300,
   x1: marks.lip + 1800, line: 'lullaby.thorn', at: marks.flower, once: true }]`; the walk's own silence is built into the piece, 68c87905e1). A fall
   costs one heart and puts him back on his ledge (ENG-W5T, in J3).
3. Ask ENG-LIGHT for one look at 3a, 7a and 9c under the moon. Upright, one petal toward the shade must show from the road in 5.
4. Tests that name the old 5-8: castEngine:47, stageSheets:58, dipWayOut:14 (and stageGenerator.ts:3105). Then the bar, once.
**Waiting on ENG-W5H:** nothing on screen during the walk; validateStage crossing the dark flower's steps (test 11 is red until then, 10 of 11 pass).
**HARDER (Matt, 12-22; the draft now).** Cost nothing before: every beat but the drops of 3 and 7. Now, on Normal: 3 and 4 over open valley, 4's low road
crumbles; 5 over a drop, the steam the way up to a broad ledge; THE BRAVE WAY down beside the steam, over crumbling bark, to the stump and the album; the
leaves over a drop; 6's way out on crumbling boughs; THE CRUX in 7: five leaves straight into the wave, longer and steeper hops, the flag right before
it. No plain ground over 700 px from beat 3 to the place she stopped (test 10). Easy keeps a floor under all of it but 3 and 7.
**Learned:** never a ledge more than about 90 px higher just before a crossing: from it he tries to leap the whole gap with the leaf and falls,
again and again (found at the leaves of 5, then at the dark flower). After a steam lift, a broad ledge, never a small one: he sails past it.
**Straight runs** (ENG-WATCH3's levelcost): `draft/levelcost.txt`. The last one is the place she stopped, the silent walk and the stairs, kept under 4,300 px (the lead):
the one straight run this level is allowed.
**Owed:** the tries lost are under the table (kid 0 to 1, adult 0; `draft/bots-harder.txt`): the bots read the light's timing perfectly.

**Proved on the page** (`draft/lines-*-after.txt`): all six lines said once, in order, adult Normal upright and kid Easy sideways. For a player who
never stops, the last one comes up about a second before the walk.

**CORRECTION.** The 34.7% flat single road in (a) below was wrong: it came from the sketch, where I marked whole stretches as two roads.
Measured on the laid rows, 10 px at a time, every scrap of single ground counted (`tools/line.mts.txt`): see `draft/line.txt`.

The row below is (a) as sent; the lead's changes since (each run its own shape, the two roads of beat 4, 18 steps in 9) are in the draft.

---
## (a): 5-8 "Where She Stopped", the drawn row (12-22, 10:22 AM ET)

A first draft, computed and not yet played. `row.png` is the picture; `tools/plan.mts.txt` is the script that made every number here.
CHECKED by that script, both settings: `moonFaults` 0 (ENG-W5H 4730dddee) and `steamFaults` 0 (ENG-W5F's w5Dare.ts). NOT checked yet: the
pads' own faults, the maker as a whole, any bot. Width 29,244 px. The seconds are my estimates (about 250 px/s plus waits).

### The row (Normal)
| beat | x | floor y | what he does | flags | s |
|---|---|---|---|---|---|
| 1 The valley | 0-3700 | 620 down to 960, up to 860 | comes over the rim and down. A bough or the hollow under it; then five bark steps over a gentle dip (a miss is the low road) | 1090, 2310, 3530 | 15 |
| 2 The first breath | 3700-5580 | 920, 980, 930 | six petal-over-bark steps in a low arch over solid ground; he may walk under them. w5.moon | 5420 | 8 |
| 3 One flower | 5580-8688 | 880 up to 820, down to 980 | two real gaps: b l b l b going up; then s s b l b going down, his first wait for the dark | 6974, 8528 | 15 |
| 4 The stare | 8688-11398 | 1050, 1110, 1060, 1130 | three flowers, bark road below, petal road above it with the pickups. s58stare at the first, s58stare2 about 6 s on | 8948, 11228 | 11 |
| 5 Two flowers | 11398-15336 | 1200 up to 1120, down to 1260; hollow 1500 | b l l b, a bark islet, THE LONGEST GAP (300 px) over the steam, an islet, s b l b. Under it all, the shade: the stump and the album. Then three leaf pads over moss, a reminder | 11658, 13936, 15176 | 20 |
| 6 The dark flower | 15336-17780 | 1320, the lowest and darkest place; up to 1220 | he waits; the small light comes, once; three steps. s58light. A bough or the low road out | 16510 | 14 |
| 7 The full ask | 17780-24724 | 1150 climbing to 600 | the wave (b l l b, l l b, l l b, bark islets between), five pads in tune, the wave again, its last flower s s b; all over a real drop | 18040, 20322, 21802, 22162, 24444 | 38 |
| 8 Where she stopped | 24724-25864 | 570, 540, 520 | the great flower, the carving, s58here | 24964 | 9 |
| 9 He walks on | 25864-29244 | 520 climbing to 331; stairs 270, 205 | 22 steps, 2200 px, about 9 s of walking with nothing said; then the parlour stairs | 28264 | 14 |

b = petal over bark, l = light only, s = shade only.
**He only ever waits on bark.** A shade-only step is waited for while the flower is open, when a b step is a petal and would sit him, so every one
of them comes straight off a bank or an islet. The maker does not check this; the script does. A light step and a shade step never touch (no 6.9 s wait).
Longest wait for a step, by ENG-W5H's own mix tool: 4.4 s on Normal, 4.6 s on Easy, anywhere in the level.
Easy: the same ground; two shade-only steps become b (the second of beat 3's s s, the second of beat 7's last); the pieces' own slower breath and wider steam, and each flower's phase re-cut to that slower breath.

## The height line (x:y; > climbs or falls across the stretch; * two roads)
`0:620  620:690  920:760  1260:860*  2160:820*  2460:960*  3360:860  3700:920  4000:980*  5240:930  5580:880  5880:875>827  6804:820  7144:890  7444:900>972  8368:980  8688:1050  9008:1050*  9698:1110*  10388:1060*  11078:1130  11398:1200  11758:1190>1166*  12512:1160*  12622:1160*  12922:1150*  13062:1145>1127*  13816:1120  14156:1210*  14456:1190*  15016:1260  15336:1320  15756:1310>1270  16340:1260  16680:1300*  17500:1220*  17780:1150  18120:1140>1098  18874:1084  18984:1084>1056  19568:1042  19678:1042>1014  20262:970  20602:930  20882:920>860  21642:850  21962:790  22242:780>738  22996:724  23106:724>696  23690:682  23800:682>654  24384:600  24724:570  25044:540  25344:520  25864:520>331  28064:331  28484:270  28744:205`

- Flat single road (one height, one way, any length): **34.7%** of the length. Bark islets inside a wave are not counted in it.
- Longest single flat stretch 620 px. Two roads: 32.2% of the length, in more than four places (1 twice, 2, 4, 5, 6).

## My idea, for beat 7
**The wave is cut to his own walking pace.** The flowers stand so that the light reaches each one just as he does: if he sets off as the first
opens and simply keeps walking, all ten steps open under him. The script: he may set off in 42% of a breath on Normal and 50% on Easy and never
stop; the same ten steps with the flowers half a breath apart give 27% and 15%. If he hesitates, bark holds him.
**Then the last flower begins with shade-only steps: he has to stand on bark and let the light go on without him.** So in 7 he follows the light,
at its end he lets it go, and in 9 it follows him.

## What the old 5-8 carried
- Pickups 26 petals, the shrine, one find: w5_book. It stays in 5-8, by the stump in the shade, with your new hint.
- First lessons: none (gen2/worlds/w5.ts `lessons` names no 5-8). Medals and badges: I found none naming 5-8 in the badge, medal and wayside files.
- Animals: 4 tayras, a boa, a snake, an eagle. All go. Its line `way.5-8` goes.
- Type 'ascent', `travel: 'up'`. I would keep the type 'ascent' (he climbs 1,115 px out of the valley) and drop the upward travel.

## Tests and files that name the old 5-8
castEngine.test.ts:47 (a stage with no cast), stageSheets.test.ts:58-60 (a generated stage's sheets), dipWayOut.test.ts:14 (the old stairs; its
rule at stageGenerator.ts:3105), gen2/game.test.ts:44 (stays true). Also w5.ts:150 handBuilt, levelSeeds.ts:53, stagePlan.ts:139,
stageClue.ts:71, pokeyJournal.ts:103, finds.ts:448, tools/engine/e3known.json, moveladder.json, inventory.json. More may show in the suite.

## For the report (noted 12:18 PM ET, 12-22)
- The lead's ruling: the breath stays as it is; the level ships at kid 0, adult 0 by the bots with the human eye, told as it is. No `lit`.
- For the first thing we ask Matt's hands (the lead's words): "does the three-step walk between two lights feel like something?"
- Easy's stretches against the lead's bar of 6 s each: 824 to 828 px in 3.2 to 3.3 s; 766 px in 3.3 s; 1,066 px in 4.7 s; 908 px in 4.9 s. The 890 to 899 px
  one is counted at 14 s, but adult seed 3's trace shows 3.7 s of walking (x 13589 to 14416) and then about 10 s standing at the lip before the leaves
  (x 14416, 62.4 s to 72.0 s) before he sets off. CHECKED on that one play.
- Left for J5: merge it (drop the `as DirectLayout` cast on `known` if the type has it), the whole bar once, the page play, stills both ways, REPORT.md.
- ENG-LIGHT's moonlit trunk (3f5591cbfd7589933539815419d751a07ae7f910, looked at 12:19 PM ET) is right. To check on J5's page: sideways the progress bar covers
  the top of DON'T when he stands beside the trunk; is the whole carving clear from the bank before it (40 px higher)? If not, a higher bank. And walk the
  gaps once with the gap mist on.
- 12:39 PM ET, the lead: the pouch line goes to 5-7 (DIRECT-57, ENG-W5C; wayside.test asks for it at stage 7), not mine. To look at on J5: the stair down to the
  dark flower reads as "the valley is getting deeper", not as steps of a mine; the longer dark walk keeps the feel of "nearly there". 5-8 ships in release B.
- The `followOver` note went to ENG-BOTS2.
