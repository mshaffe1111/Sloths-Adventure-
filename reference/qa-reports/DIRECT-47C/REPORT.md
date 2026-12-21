# DIRECT-47C report: 4-7's petals (no stretch over 2 screens without one)

**STATUS / NEXT STEP: see "Open at this writing" at the bottom (updated with each push). Times Eastern, from `date`.**

Lane DIRECT-47C, branch t-direct-47c from release-0.10.17 `a3606cc4f8b02d35fd189b888875ed57cb46aad5` (code head 86afcd6a7).
Start 5:25 PM (start line); step 1 list + plan 5:28 PM; GO 5:28 PM (the lead: A to I, all nine); F/G/I moved 5:42 PM.
Data only: `src/game/direct/level47.ts` petal arrays. No engine, test or wind change. Cost: get_session shows no cost field.

## Heads
| Head | What |
|---|---|
| 7406c936a | step 1 probe log (base) |
| fa3b2432c | the nine petals A-I as planned |
| c157f3070 | F, G, I moved onto his real line: the full bar below ran on it |
| 64291020c | F lowered to y 5,910 (the lead's ruling (b), 6:04 PM): FAILED the look (on his hands sideways, taken unseen upright) |
| **3adb04f04** | **F at y 5,850 (the lead's fallback rule): the final code head; its own re-run is the section "F's y, after c157f3070"** |

## Step 1: the gaps (CHECKED, probe = petals.ts `petalGaps`, the test's own; logs/gaps-base-a3606cc4f.txt)
**Correction to REL-49's line: SEVEN gaps over the 2,080 limit, not three.** REL-49 printed `.slice(0, 3)` of a list sorted by
length (2,640 / 2,600 / 2,500); four more were over: 2,450 from 43,800; 2,430 (Easy 2,370) from 16,420; 2,210 (Easy 2,170) from
12,300; 2,150 from 5,700. Two more were inside the 150 px spare: 2,070 from 32,600; Easy 1,970 from 39,530.
4-7 is a direct level with one layout: every roll (null, 1, 2, 3, 7, 12,345, 999,999) gives the same petals; 2 distinct sets = the 2 settings.

## What was laid (57 -> 66 petals, both settings; layout dump diff: only petals changed)
| | x | where, what he is doing |
|---|---|---|
| A | 6,760 | long slopes' straight down to lip A (sliding) |
| B | 13,600 | the slope off the calm flat, before the fork reads as a choice (sliding) |
| C | 17,700 | 6b's first slope, 550 past the panel (sliding) |
| D | 25,100 | the calm flat between the halfway (24,795) and the warm line (25,500) |
| E | 27,700 | the high ledge the spray lifts him to |
| H | 34,100 | the chain ledge the second glide lands on |
| I | 41,300 | **moved** from the pipe flat (40,750) to the head of 8b's first slope |
| F | 45,526, y 5,850 | **moved** from catch E (45,250) onto the climb, at the vine's x, ~200 px over where he grabs it (c157f3070 had y 5,760) |
| G | 47,500 | **moved** from catch F (48,450) to the slide down to lip F |
Why F, G, I moved (CHECKED, page trace adult N both shapes, stills-fa3b2432c/reshoot/log.json; FT_MISSED seeds 1-2 every tier):
lips E and F throw him straight to the vine (he grabs it ~585 px above the catch floor) and never walks either catch; the pipe's lip
throws him over its flat on Normal (lands ~40,980): every Normal bot missed I there. After the move: 0 petals missed in all 18 runs
(logs/missed-s1-2-final.txt). Each new petal is 100+ px from every flag and heart on both settings (G: flag 47,600 at 100).
Longest gap now (logs/gaps-final-fa3b2432c.txt was the first head; the final head's probe line): **1,900 px both settings** (the
existing 10,100 -> 12,000); nothing over 1,930 on any roll or setting.
Count readers: 4-7 is a sprint (no normalGoal / easyGoal / countSet); badges count lifetime picks; directLevel47.test:177 (Easy >= Normal) holds.

## F's y, after c157f3070 (the lead's ruling 6:04 PM; the re-run he named, on 3adb04f04)
F's y changed AFTER the c157f3070 runs: the touch castBots, the 100 walkers, the lock and drawcheck below ran on c157f3070 (F at
y 5,760) and were NOT re-run (the lead's cut); REL-49's full set on the merged head covers the final head.
- y 5,910 (64291020c): sideways it sat on his head/hands at the grab, upright it was already taken ("+100") at the grab
  (stills-642910200-F/). Fallback: **y 5,850** (stills-3adb04f04-F/): at the grab it is on the vine just over his hands, clear of the
  HUD bar sideways (left of it, below its top) and in the open upright; it is taken ~0.4 s after the grab (the +0.3 s sideways
  still shows "+100"). It is in view through his whole throw from lip E to the vine (~1.5 s), so it is seen well before he reaches it.
- petals.test 3/3; probe longest 1,900 both settings, F's gaps 43,800 -> 45,526 = 1,726 and 45,526 -> 46,250 = 724;
  directLevel47 12/12; reach47 normal and easy pickupCheck [], realReach exit true missed 0 traps none; FT_MISSED seeds 1-2, every
  tier both settings: 18/18 runs missed 0; castBots fake s1-40 both: tier lines identical, **360/360 rows identical to
  c157f3070's** (and so to REL-49's). Logs: logs-3adb04f04/ (64291020c's own: logs-642910200/, also 360/360 identical).
- B (the lead's line): every bot tier, both roads, passes x 13,600 on that slope: FT_MISSED 0 in all 18 runs, on c157f3070 and 3adb04f04.

## The bar (on c157f3070; counts lines from the logs)
| Item | Result | Log |
|---|---|---|
| petals.test | 3/3 | walk-c157f3070/src_game_petals.txt |
| probe, every roll both settings | no gap over 2,080; none over 1,930; longest 1,900 | logs/gaps-final-c157f3070.txt |
| directLevel47 | 12/12 | walk-c157f3070/src_game_directLevel47.txt |
| registrycheck --stage 4-7 | "a hand-made level, its sheets registered", EXIT 0 | logs/registrycheck-47-c157f3070.txt |
| reach47 both | normal: pickupCheck [], realReach exit true missed 0 [] traps none dieOnly 0; easy: the same | logs/reach47-c157f3070.txt |
| castBots 4-7 s1-40 both, fake | every tier PASS 40/40, EXIT 0; tier lines IDENTICAL to REL-49's f45382167; 360/360 runs identical (time, end, hits, rescues) | logs/cast/castbots-fake-c157f3070.txt, rows-*.gz |
| castBots 4-7 s1-40 both, touch | the same: identical lines, 360/360 runs identical; no run under 2:00 (quickest 144.4 fake / 144.6 touch); no time moved | logs/cast/castbots-touch-c157f3070.txt |
| tsc | EXIT 0 | logs/tsc-c157f3070.txt |
| drawcheck 4-7 alone, both shapes | PASS (4-7 port, 4-7 land; 123 s) | logs/drawcheck-47-c157f3070.txt |
| lock vs a record on 86afcd6a7 (16 layouts, worktree; record EXIT 0, 3,264 builds) | **lock: 101/102 stages unchanged; 4-7 (intended): collectibles; EXIT 0** | logs/lock-check-c157f3070-vs-86afcd6a7.txt, lock-record-86afcd6a7.txt |
| the walkers, each its own process | PENDING at this writing | logs/walk-c157f3070/SUMMARY.txt |
(The first head fa3b2432c's fake castBots, with I on the pipe flat, had Normal medians 0.6-5.7 s lower; that head is gone.)

**The walker list (made by grep, logs/walk-c157f3070/LIST.txt, 100 files):** every *.test.ts under src/ and tools/ that iterates the
level list (`generateAllLevels()` followed by `.filter/.map/.forEach/.flatMap`, a `for (const .. of generateAllLevels())`, a
variable bound to `generateAllLevels()` then looped, or `Object.values/keys/entries(DIRECT_LEVELS)`): 69 files; UNION DIRECT-47B's 44
files naming 4-7. darkBots.test is held out of the parallel run (30+ min alone; it names 4-7 but walks the dark stages).

## Stills (stills-c157f3070/, adult Normal, the real page, 2x, 390x844 and 844x390; 0 page errors, shrine at 146.8 s both)
Each named `4-7-normal-<letter>-<x>-<where>-<shape>.jpg`; I opened every one.
- A, C, I, G: the petal on the moss ahead of him on the slope, the flag after it: a breadcrumb down the line.
- B: on the slope off the calm flat, the roads line up; the fork is not in view yet, nothing points down one road.
- D: on the calm flat ahead of him, clear of the flag card and of the warm line's start (400 px on, not in view).
- E: on the high ledge as the lift sets him down, the warm card above. H: on the chain ledge ahead of the glide, by its flag.
- F at y 5,760 (c157f3070): sideways it showed just under the progress bar's left end at the grab (named 6:03 PM; the lead ruled
  (b), lower it). Final F (y 5,850): see "F's y, after c157f3070" and stills-3adb04f04-F/.

## Found, not mine
- REL-49's petal line named 3 gaps; there were 7 (above).
- The catches under lips E and F are never walked by the bots at speed: they are misses' catches only (data fact, no fault).

## Learned
- Look at where he actually goes before placing anything: a page trace's x/y log answers "is this floor on his line" in seconds;
  two of my nine plan spots were on floors he flies over.
- FT_MISSED=1 on castBots (2 seeds, every tier) is a 2-minute check that every petal is on the line.
- Serve the page from a clean worktree of the head: report files written into the repo during a run make vite reload the page
  (Tailwind rescans) and stall the page bot.

## Open at this writing
- The walkers on c157f3070 (logs/walk-c157f3070/SUMMARY.txt): when this was written, 87/100 done, every one EXIT 0 except
  zones.test 20/21, the ALLOWED known red: '4-7 is missing its zones (0 zones and 2 pieces laid, 3 asked)' (4-7's wind count,
  Matt's question). Two runs (findsPlaced, dressLookalike) were cut by an edit to my runner script mid-run (EXIT 127, no test
  output) and re-run: both EXIT 0. w7Game started inside the ~1 min the F edit sat in the main tree before I moved it to a
  worktree, so it may have loaded F at y 5,910 (petals only; it tests World 7): EXIT 0 3/3. darkBots.test not run (held out).
- NEXT STEP if stopped: wait for the last walkers (`grep -c . logs/walk-c157f3070/SUMMARY.txt` = 101 with the start line),
  read every non-zero EXIT, then fast-forward the branch to this head's walker-log commit and message the lead the final line.
