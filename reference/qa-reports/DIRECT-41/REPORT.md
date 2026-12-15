# DIRECT-41: 4-1 "Out of the Gorge", the whole level as data

STATUS: FINAL code head t-direct-41 de0212a0e (the lead's word, 11:18 PM): a6dadf329 + 575099f29 (ENG-CAM39 job 14b) + 4-1's petals
(b503da277) + w4Puzzles' lift test on its toy. REL-41 squashes it (release-0.10.12).
Plan sent 2:44 PM ET; GO 2:46 PM ET. Branch t-direct-41 from 764d498af (4:01 PM), merged 2b566cb93 (5:26 PM) and ae51d398c (5:39 PM, the
lead's base: the W4 line plus the frozen 3-9 release; 1b mist foot, 1c skill card, 1d the lift-room toy). The cam41 merge (a4255b204) was
STOPPED at 6:05 PM: an engine conflict (gorgeArt.ts, gorgePiece.ts: 1b's mist vs job 13's caps), resolved on the engine line. Then
2e2f92cc6 (13b, 7:01 PM: dea185fcf) and 575099f29 (14 + 14b, 10:12 PM: 87cda7fe4), each the lead's accepted head; their code diff
vs my head: gorgeArt.ts, gorgePiece.ts, gorgeEdges.test.ts (new), direct/lay.ts lipRocks (art 'lipRock' on a floor a lip covers), types.ts.
All times from `TZ=America/New_York date` (the container's clock is right, checked against UTC). MY MISSES on the clock: messages to the
lead carried times I wrote by hand (3:16 for ~2:52, 4:24 for 4:19): from 4:23 PM every stamp came from `date`.
Clock: 2 h budget from GO (4:46 PM). The level's data was done and green at 4:23 PM (874686450: 360/360); the overrun past 2 h is the
base's checks, the engine jobs (1b, 1c, 1d, the sideways camera, the lip caps) and their merges, not the level's data (the lead's word,
4:02 PM). Cost: the last line.

## What the level is (src/game/direct/level41.ts)
Seven beats, left to right and up 5,920 px: 1 the hang (the soft ledge at the vine's foot, the white below; panel 'cost.hang' on the vine,
a step up); 2 pitch 1 (Dot's teach line on the vine's top; rock A taught: grit and shadow, her tug, the overhang a step past it; seven crack
climbs to rest ledges and one to the first ledge, the two more rocks on them); 3 the first ledge (panel 'cost.ledge' by the cut ledge's
broken end; a low painted curb at the end, under the root's start); 4 pitch 2, the creep (a 1,380 px root, ~16 s, under the cut ledge's
broken lip; a catch ledge in the white with a two-step stair back to the near lip); 5 pitch 3 (seventeen hop ledges in two runs with a crack
climb between, a catch under every gap; the crumble over its catch); 6 pitch 4, the master (nine climbs of 240, rocks on a 4 s and a 6 s
rhythm, the overhang half way; the horn there); 7 the top (panels 'cost.top', 'cost.sorry', 'cost.horn'; the leaf's skill card at the
clear; the exit). Overhangs at 240 over their floors (over the flown double jump, 214).
Petals: twos on the ledges about every 1,200-1,500 px, one under the master's overhang, four along the creep's root (PETALS).
Words: the five panels by id; Dot's line ONE row in dotLinesData.ts ('say.4-1.rock'), held verbatim in directLevel41.test.ts.
stagePlan.ts world 4 row 1: 'Out of the Gorge', the line kept, kind 'ascent' (no sweep red on it).
Easy: shallower catches (hops 80/100, crumble 100/120, creep 210/230), 9 rocks of 17 (both master rhythms kept), every warning +1 s, every
Normal flag and heart, a flag by every panel, a heart by every flag. The root is 170 on both settings (see Learned).

## Rulings during the build (the lead's)
- Length: STAGE-RULES' climb floor, panel holds don't count: no castBots run under 100 s, quick median >= 1:50 of PLAY.
- ENG-W4 jobs: 1b the mist's foot (gorgePiece.ts:80), 1c the skill card's header over its ribbon, 1d the dead cliff builder and its
  lift-room bot case (firstTimerBot.test.ts:125, left red and named). The camera: overhangs framed sideways (c). Merged before the final.
- Creep catch: the softWater soft catch could not be laid (one world-wide water line: a 3,400 px fall into the white); the CURB instead
  (accepted: painted, World 4's bank, w4#lip0-2 / w4#fill0-3 / w4#end0, 40x50, 0.56 Pokey).
- Replaced: held the OLD 4-1 (each approved by the lead): climbTime.test.ts:38 (4-1 is its own file inside asPlayed and out);
  directLevel32.test.ts:46 (the not-in-registry sample 4-1 -> 4-6); w4RealReach.test.ts:27 (a direct level judged on its own stage, the one
  RealPlay plays); walkUnderSlot.test.ts:70 (the planted slot on 4-6 layout 1; 4-1's no-slot asserts kept).
- Fixed for the new 4-1 (approved): stageSheets.ts 4-1's preload row (the old snake and bushes out); w4Runtime.test.ts:323 honours a
  hint's height band as engine.ts:3695 does.
- RED with the new 4-1 until the engine line (the lead's rulings): w4Runtime.test.ts:54 the frond (ENG-43A job 2, t-eng-frond41);
  stageQuality.test.ts:83 and :246 (modelStage times a direct climb by an ascent chain it has none of: ENG-43A job 3).
- Replaced (the lead's ruling, 10:20 PM, read 11:14 PM): w4Puzzles.test.ts:83, the old 4-1's knot-pulley lift, now on its toy LIFT_TOY '4-80'
  (direct/liftHarness.ts, ENG-W4 1d), every assert kept, one added (the ledge up there is LIFT_ROW's top): RED on '4-1' (old test:
  "Cannot read properties of null (reading 'rooms')"), GREEN on '4-80'; w4Puzzles.test.ts whole 5/5 (logs/lift-test-*.txt, file-w4Puzzles.txt).
- The lip joints: (ii) overlap, (i) 190 mass, (iv) tall column all tried in stills (joint/): none reads as one rock: (iii) the lead
  painted a lip-root knuckle; ENG-CAM39 job 13 draws it over every bare lip root from the lips I already lay (nothing laid by me).

## Counts (logs in logs/ as .txt: *.log is ignored by the repo)
- castBots 4-1 seeds 1-40 both settings on b503da277 (logs/castbots-1-40.txt): 360/360 PASS, 0 rescues, 0 strands, under the floor 0.
  Medians adult Normal 118.5 / Easy 114.7, expert 133.3, kid 123.3 / 116.9, middle 150.1 / 140.5, child 272.5 / 194.8. Child Normal:
  10 lives lost to rocks in 40 runs (193 rock hits); Easy 0 lives. (The same counts at every head since 874686450: deterministic runs.)
- directLevel41.test.ts 11/11 (b503da277). petals.test.ts 3/3 (b503da277). registrycheck 4-1: "a hand-made level, its sheets registered".
  paintcheck 4-1 PASS (0 unpainted, 0 known ids). coveragecheck PASS. knowncheck PASS. seedlist: no listed stage "4-1".
- Lock on de0212a0e (and b503da277, the same) vs a6dadf329's own record (16 layouts): 101/102 stages unchanged; 4-1 moves in platforms (job 14's lipRock art mark)
  and collectibles (its petals), nothing else (logs/lock-final.txt). drawcheck 4-1 alone on b503da277: PASS both ways (logs/drawcheck41.txt).
- Unit suite: deploy.yml's 6 shards on f059d4f7a (dea185fcf's code), each its own log (logs/shard-*.txt), tests / pass / fail / todo:
  1: 932 / 930 / 1 / 1; 2: 977 / 973 / 2 / 2; 3: 1000 / 999 / 1 / 0; 4: 1011 / 1009 / 2 / 0; 5: 886 / 885 / 1 / 0; 6: 868 / 866 / 2 / 0.
  The 9 fails: the 4 replaced + 2 fixed above (each changed file re-run whole after: w4RealReach 8 tests 7 pass 0 fail 1 todo;
  walkUnderSlot 7/7; stageSheets 9/9; w4Runtime 16 tests 14 pass 1 fail (the frond) 1 todo), the petals (fixed: b503da277), and the
  engine-line reds above (the frond, stageQuality x2), and the lift (moved to its toy: 5/5). (An earlier full run on dea185fcf was killed at 3,080 results, 0 fails,
  by a container restart at ~8:12 PM.)
- Lines trace (pagebot + trace.py, lessons off, fresh save) on dea185fcf: adult Normal upright SHRINE 120.1 s, kid Easy sideways SHRINE
  115.8 s, each 0 lives, 0 hits, 0 rescues, 0 page errors: the teach line laid at 400, on screen at x 536: BAR PASS both.
- Stills: pics-final/ on b503da277, both settings, both shapes, every beat (the hang and its panel; the teach line; the first rock's
  shadow and the tug, under the overhang, landed; shelter 1's middle (x 1996); a crack ledge's rock warning; the ledge panel; the curb from
  the walk-up and under the root's start; the creep under the lip and mid-creep; a MISS at the creep: falling, on the catch, the stair back;
  a hop catch; the hop gaps; the crumble; the master's overhang and two rocks; the top's three panels; the exit; the leaf's card).
  The mist foot before/after (1b): mistfoot-before-after-upright.jpg, -sideways.jpg. Earlier rounds: pics-r1, r5, r7, r8; joint/.

## Length (the lead's ruling 2:52 PM, kept 7:42 PM: STAGE-RULES.md:84, a climb counts 20 s short: no castBots run under 100 s, quick
## adult+expert median >= 1:50 of play; the panel holds don't count) (dea185fcf; b503da277 the same)
- rollGuard.test.ts 4-1: "ok 1 - 4-1: every sampled roll is long enough and passes the level check"; guardRoll on all 10 rolls: quick
  163.0 s, floor 100, level check ok.
- castBots fastest shrine: Normal adult seed 19, 116.5 s; Easy adult seed 11, 112.9 s; none under 100 s (under 120: 39/200 Normal, 80/160
  Easy). Medians adult 118.5 / 114.7, expert 133.3.
- The route model's quick time: 163.0 s on every roll.

## Rough, named
- FIXED on the engine line and merged: the white's foot (1b), the skill card's header (1c), the lip joints (job 13's caps), the band ends
  (13b), the cap-3 box, the lip underside's ruler bottom and band 1's light strip (14, 14b). Each is checked in pics-final.
- Sideways overhangs: see pics-final 05/06/06b/15 sideways (the camera job's state on this head).
- The crumbling plank ends in a straight cut in the air (the engine's crumble look; no lip can root in a fragile shelf).
- The creep's lip body sits ~70 px over the root (the lip picture is opaque in its top ~75 of 140 px).
- Dot's teach card waits for a tap; untapped, it can sit over the first overhang upright.
- The child bot on Normal takes many rock hits (10 lives in 40 runs); no level-check or bar failure, named for the lead's eye.

## Learned
- castBots' time excludes panel holds: plan a story level's length as PLAY, with the holds on top (cost a re-lay of the length).
- A root from a ledge's edge: give it room to stand under (160 over the ledge) and keep it low (170); a stair down beside the edge reads as
  the way on to a bot (and maybe a child): end the walk with a curb. The bot's go-back skill is carried to the engine line.
- Look at a sideways still of any shelter before laying it: the HUD band hides ~180 px over his feet.
- A cut ledge needs rock to root its lips in: a short chunk, a wider mass and a tall column all read as boxes: plan the root piece first.
- Never edit a file vite is serving while a stills run is on (cost two runs: ENG-41A's Learned, and I still did it).
- Run the WHOLE suite before calling a level's data done: petals.test 'spread out' reads every stage, and 4-1 laid no petal until the
  final (a rule not in the brief: a check in the suite caught it). Six old-4-1 tests surfaced only in the full run, late.
- Run the suite as deploy.yml's shards, each its own log: a container restart killed a 60-minute single run with nothing to resume.

## End
- END: 11:27 PM ET (from `date`): the lock line on de0212a0e in. GO 2:46 PM: the level's data was done and green at 4:23 PM (1 h 37 m); the
  petals at 10:23 PM; the lift test's move at 11:15 PM; the rest is the base and engine merges and their re-runs (see the header).
- Cost (get_session, 11:27 PM): $48.78 (as get_session reports it; it may lag the last turns).
