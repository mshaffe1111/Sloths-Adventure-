# DIRECT-41: 4-1 "Out of the Gorge", the whole level as data

DRAFT (local, before the base). Plan sent 2:44 PM ET; GO 2:46 PM ET (the lead's message; times from `TZ=America/New_York date`). Base: PENDING
(ENG-W4's accepted t-eng-w4base hash). Laid and tuned on a local branch from 4ac040af3 (t-eng-42a, 4-1's pieces), as the lead said.
Clock: one of my messages to the lead was stamped 3:16 PM when `date` read ~2:52 PM: a time I wrote without reading the clock (my miss);
the container's clock is right (checked against UTC), and every time here is from `date`.

## What the level is (src/game/direct/level41.ts)
Seven beats, left to right and up 5,920 px: 1 the hang (the soft ledge at the vine's foot, the white below; panel 'cost.hang' on the vine,
a step up); 2 pitch 1 (Dot's teach line on the vine's top; rock A taught: grit and shadow, her tug, the overhang a step past it; seven crack
climbs to rest ledges and one to the first ledge, the two more rocks on them); 3 the first ledge (panel 'cost.ledge' by the cut ledge's broken end); 4 pitch 2, the
creep (a 1,380 px root under the cut ledge's broken lip, two lips meeting mid-creep; a catch ledge in the white with a stair back to the
near lip); 5 pitch 3 (seventeen hop ledges in two runs with a crack climb between, a catch under every gap; the crumble over its catch);
6 pitch 4, the master (nine climbs of 240, rocks on a 4 s and a 6 s rhythm, the overhang half way; the horn there); 7 the top (panels
'cost.top', 'cost.sorry', 'cost.horn'; the leaf's skill card at the clear; the exit).
Words: the five panels by id; Dot's line ONE row in dotLinesData.ts ('say.4-1.rock'), held verbatim in directLevel41.test.ts.
stagePlan.ts world 4 row 1: 'Out of the Gorge', the line kept, kind 'ascent' (no sweep red on it).
Easy: shallower catches (hops 80/100, crumble 100/120, creep 210/230), 9 rocks of 17 (both master rhythms kept), every warning +1 s,
every Normal flag and heart, a flag by every panel, a heart by every flag. The root is 170 on both (see Learned).

## Rulings during the build (the lead's)
- Length: STAGE-RULES' climb floor, holds don't count: no castBots run under 100 s, quick (adult and expert) median >= 1:50 of PLAY.
- The mist's foot (gorgePiece.ts:80) and the skill card's header-over-ribbon: ENG-W4 1b, 1c. The dead cliff builder and its lift-room bot
  case (firstTimerBot.test.ts:125): ENG-W4 1d. Overhangs framed sideways: the engine's camera, (c).
- Replaced: held the OLD 4-1: climbTime.test.ts:38 (now: 4-1 is its own file inside asPlayed and out); directLevel32.test.ts:46 (the
  not-in-registry sample 4-1 -> 4-6).

## Counts (local head; the bar runs again on t-direct-41)
- castBots 4-1 seeds 1-10 both settings (4c7d303c9): 90/90 PASS, 0 rescues, 0 strands; under the floor 0; adult min 113.4 s, quick medians
  adult 118.2 / expert 136.0 s; child Normal 2 lives in 10 runs (rock hits 40).
- directLevel41.test.ts 11/11. paintcheck 4-1 PASS (0 known ids). coveragecheck PASS. knowncheck PASS. seedlist: no listed stage "4-1" (a
  hand-made level, as 3-2..3-8). registrycheck: "a hand-made level, its sheets registered".
- Unit suite (local): reds 3, all holding the OLD 4-1: two replaced (above), one left red and named (ENG-W4 1d).
- Lines trace (pagebot + trace.py, lessons off, fresh save): adult Normal upright SHRINE 119.8 s, 0 lives, 1 hit, 0 rescues, 0 page
  errors: the teach line laid at 400, on screen at x 536: BAR PASS. kid Easy sideways SHRINE 115.1 s, 0 lives, 2 rock hits (Dot's "Ouch!
  Lift your thumb before the shadow." after each), 0 rescues, 0 page errors: BAR PASS. No old 4-1 hint line shown in either play. Logs: logs/ (.txt: *.log is ignored by the repo).

## Rough, named
- Sideways, the overhang's slab top sits behind the progress bar; its underside and lower edge show (camera fix (c), engine line).
- The white's foot: a strip of rock between the mist band and its fill, the fill's hard top edge (ENG-W4 1b).
- The crumbling plank ends in a straight cut in the air (the engine's crumble look; no lip can root in a fragile shelf).
- The creep's lip body sits ~70 px over the root (the lip picture is opaque in its top ~75 of 140 px).
- Dot's teach card waits for a tap; untapped, it can sit over the first overhang upright.

## Learned
- castBots' time excludes panel holds: plan a story level's length as PLAY, with the holds on top.
- A root at 180-190 over a pit's edge: the child's short jump misses it from the edge (3 rescues in 40); 170 passed all 40.
- Look at a sideways still of any shelter before laying it: the HUD band hides ~180 px over his feet.
