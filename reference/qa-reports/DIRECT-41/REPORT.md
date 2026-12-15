# DIRECT-41: 4-1 "Out of the Gorge", the whole level as data

STATUS: CHECKPOINT on t-direct-41 f2d7069f0 (the lead's 6:09 PM word). The FINAL runs on the one merged head the lead sends (t-eng-w4base
with ENG-CAM39's lip caps, 12c and 13b), tonight if it lands by ~8 PM, else tomorrow morning.
Plan sent 2:44 PM ET; GO 2:46 PM ET. Branch t-direct-41 from 764d498af (4:01 PM), merged 2b566cb93 (5:26 PM) and ae51d398c (5:39 PM, the
lead's base: the W4 line plus the frozen 3-9 release; 1b mist foot, 1c skill card, 1d the lift-room toy). The cam41 merge (a4255b204) was
STOPPED at 6:05 PM: an engine conflict (gorgeArt.ts, gorgePiece.ts: 1b's mist vs job 13's caps), resolved on the engine line.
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
- Replaced: held the OLD 4-1: climbTime.test.ts:38 (now: 4-1 is its own file inside asPlayed and out); directLevel32.test.ts:46 (the
  not-in-registry sample 4-1 -> 4-6).
- The lip joints: (ii) overlap, (i) 190 mass, (iv) tall column all tried in stills (joint/): none reads as one rock: (iii) the lead
  painted a lip-root knuckle; ENG-CAM39 job 13 draws it over every bare lip root from the lips I already lay (nothing laid by me).

## Counts (t-direct-41; logs in logs/ as .txt: *.log is ignored by the repo)
- castBots 4-1 seeds 1-40 both settings at 398126677 (ae51d398c merged; f2d7069f0's code) (logs/castbots-1-40.txt): 360/360 PASS,
  0 rescues, 0 strands, under the floor 0. Adult min 112.9 s; medians adult Normal 118.5 / Easy 114.7, expert 133.3, kid 123.3 / 116.9,
  middle 150.1 / 140.5, child 272.5 / 194.8. Child Normal: 10 lives lost to rocks in 40 runs (193 rock hits): the child on Normal is hit
  hard; Easy 0 lives. (The same counts, to the tenth, at 874686450, aaccb5a93 and 398126677: the bots' runs are deterministic.)
- directLevel41.test.ts 11/11. drawcheck 4-1 alone PASS both ways at 398126677 (logs/drawcheck41.txt). paintcheck 4-1 PASS, 0 unpainted,
  0 known ids (none to take off). coveragecheck PASS. knowncheck PASS. seedlist: no listed stage "4-1" (a hand-made level). registrycheck:
  "a hand-made level, its sheets registered".
- Lock vs ae51d398c (its own record, 16 layouts): 101/102 stages unchanged, only 4-1 moved (logs/lock-vs-ae51d398c.txt). Earlier, vs
  764d498af: the same (logs/lock-vs-764d498af-early.txt).
- Unit suite: at 398126677, 1,804 results, NO red (the 1d lift-room test green on its toy); stopped at 6:03 for the head change. On
  f2d7069f0: see the line below (UNIT). Earlier reds, all tests that held the OLD 4-1: two replaced (above), one moved by 1d.
- Lines trace (pagebot + trace.py, lessons off, fresh save; logs/pagebot-*.json, at 4:00 PM's local head): adult Normal upright SHRINE
  119.8 s, 0 lives, 1 hit, 0 rescues, 0 page errors; kid Easy sideways SHRINE 115.1 s, 0 lives, 2 rock hits, 0 rescues: the teach line
  laid at 400, on screen at x 536: BAR PASS both. No old 4-1 hint line shown. (Re-run on the final head.)
- Stills: pics-r8/ at 398126677, both settings, both shapes, every beat (the hang and its panel; the teach line; the first rock's shadow
  and the tug, under the overhang, landed; a crack ledge's rock warning; the ledge panel; the curb from the walk-up and under the root's
  start; the creep under the lip and mid-creep; a MISS at the creep: falling, on the catch, the stair back; a hop catch; the hop gaps; the
  crumble; the master's overhang and two rocks; the top's three panels; the exit; the leaf's card). Earlier rounds: pics-r1, r5, r7; the
  lip-joint tries: joint/. The mist foot before/after (1b): mistfoot-before-after-upright.jpg, -sideways.jpg (before r7, after r8).

## Length (the lead's ruling 2:52 PM, kept 7:42 PM: STAGE-RULES.md:84, a climb counts 20 s short: no castBots run under 100 s, quick
## adult+expert median >= 1:50 of play; the panel holds don't count) (dea185fcf)
- rollGuard.test.ts 4-1: "ok 1 - 4-1: every sampled roll is long enough and passes the level check"; guardRoll on all 10 rolls: quick
  163.0 s, floor 100, level check ok.
- castBots fastest shrine: Normal adult seed 19, 116.5 s; Easy adult seed 11, 112.9 s; none under 100 s (under 120: 39/200 Normal, 80/160
  Easy). Medians adult 118.5 / 114.7, expert 133.3.
- The route model's quick time: 163.0 s on every roll.

## Rough, named (open until the merged head)
- The lip joints (the cut ledge's chunks, both overhangs): a lip's root end shows a hard vertical cut and a dark rectangle. Open until
  ENG-CAM39 job 13's caps are merged (the lead's painted lip-root knuckle; nothing in my data).
- Sideways, the overhang's slab top sits behind the progress bar; its underside and lower edge show (the camera job).
- The mist band's own ends are straight cuts (11c sideways: where the creep's band starts at the first ledge's block): open until 13b
  (ENG-CAM39: feathered band ends; my data does not move the band).
- Dot's card on shelter 1's roof sideways (the lead's note: the cam41 head fixes it).
- The crumbling plank ends in a straight cut in the air (the engine's crumble look; no lip can root in a fragile shelf).
- The creep's lip body sits ~70 px over the root (the lip picture is opaque in its top ~75 of 140 px).
- Dot's teach card waits for a tap; untapped, it can sit over the first overhang upright.
- FIXED on the base: the white's foot (1b: before/after above); the skill card's header over its ribbon (1c).

## Learned
- castBots' time excludes panel holds: plan a story level's length as PLAY, with the holds on top (cost a re-lay of the length).
- A root from a ledge's edge: give it room to stand under (160 over the ledge) and keep it low (170); a stair down beside the edge reads as
  the way on to a bot (and maybe a child): end the walk with a curb. The bot's go-back skill is carried to the engine line.
- Look at a sideways still of any shelter before laying it: the HUD band hides ~180 px over his feet.
- A cut ledge needs rock to root its lips in: a short chunk, a wider mass and a tall column all read as boxes: plan the root piece first.
- Never edit a file vite is serving while a stills run is on (cost two runs: ENG-41A's Learned, and I still did it).

## Lines filled at the checkpoint
- UNIT (f2d7069f0): PENDING
- END of the checkpoint: PENDING. Cost (get_session): PENDING.
