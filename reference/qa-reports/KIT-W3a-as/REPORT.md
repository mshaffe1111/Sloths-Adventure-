# KIT-W3a-as REPORT (R-165.664 part 2: the way on cuts in over a read card; 3-1 READY polish)

## EXACT NEXT STEP (stamped 8:19 PM ET Wed 12-02)
0. THE LEAD'S RULING (after this report): the STRICT bound stands (arrival + the card's reading time + 1 s = 6.0 s here). So
   R-165.664 stays OPEN with the 0.53 s gap. Tomorrow: first make tools/engine/climbDownWait.ts's --check strict (bound from arrival;
   it will then go RED 400/400 on 9f348921c, as it should), then work the 1.53 s before 'Stand still' (or the two teach beats sharing
   one spot) and the walked sweep (step 3). The '0 late' in Counts is by the looser bound and is NOT a DONE claim.
1. All runs are finished and committed; nothing is left running in this container. clipcheck PASS (83 known), EXIT 0.
2. THE LEAD'S CALL on the DONE bound (below, "One honest gap"): by the card-up-when-asked reading the sweep is 400/400 on time; by the
   strictest reading (arrival + the card's 5.0 s + 1 s = 6.0 s) every run is 0.53 s over, because 'Stand still...' itself starts 1.53 s
   after he arrives (it fires by place, on his arrival). If the strict reading is wanted, the next member names the 1.53 s (the breath
   after arrival, or the lesson's own ask at +4.57 s) and asks the lead before changing it.
3. The lead asked for a WALKED arrival as well as the pin. Not done in this box. What I did find: 3-1.teach.still fires BY PLACE, not at
   stage start (standing at the spawn x 140 for 10 s on layouts 0, 3, 50: never sent). Walking in, it is sent as he enters, so the card is
   already partway read when he reaches the trunk-down: a walk can only bring the climb-down sooner or the same, never later. Prove it
   with a walked variant of tools/engine/climbDownWait.ts (route.ts sampleRoute, as teachFirstScan.walkSaid walks) if the lead wants it counted.
4. Shared code (a1f0fd44c) is its own commit, named SHARED CODE, for the World 3 line in the next daily batch. No 3-1 data commit.

## What changed (SHARED CODE, a1f0fd44c; every stage that uses the queue; no 3-1 case)
- src/game/dotGuide.ts: GuideLine.wayOn. cutsIn: a wayOn lesson may come in over the stage's OWN teach line (kind teach, stageTeach, not a
  lesson or coach line) once that line has been up its readFloor (its whole reading time on the phone, readDone). The cut card counts as
  heard (the existing lessonCut rule in push). Every other lesson still never cuts in over a teach line (DOT-6, R-165.175 stand).
- src/game/lessons.ts: WAY_ON_LESSONS = {climbdown}; its first step carries wayOn. Marked by lesson id where pickLesson asks it (only at a
  way-down trunk's top, atWayDownTop), never by its words or by stage.
- tools/engine/climbDownWait.ts: the REAL engine (realPlay.ts, its lessonTick, camera, stage tips) + REAL lessons + REAL GuideQueue as the
  phone runs it (readDone on, fadeK FADE_K, DotSay on the setting's default help), a fresh device; Pokey set at the first way-down trunk's
  top 1 s in (shots31's pick), standing still; over EVERY layout in a stage's list, up/side, Normal/Easy. --check fails on late or never.

## Counts (each file alone)
- PLANTED src/game/climbDownWait.test.ts (3-1 list index 4 = layout 3, real engine + real GuideQueue, 4 orientation/setting pairs):
  RED on c98c096bf 0/4, shown +17.1 s vs bound 7.5 s (climbDownWait-red-base-c98c096bf.txt, EXIT 1); GREEN 4/4, shown +6.53 s
  (climbDownWait-green.txt, EXIT 0).
- SWEEP climbDownWait 3-1 --check on a1f0fd44c: 400 layout-runs read (100 layouts x 2 settings x 2 orientations, 0 with no trunk-down),
  climb-down shown max 6533 ms, p95 6533 ms after arrival; late 0, never 0; holder lines: 'Stand still. Glowworms wake for still
  sloths!' x400 and no other (climbDownWait-sweep.txt, EXIT 0). The engine asks the climb-down at +4.57 s; 'Stand still' (readMs 5000)
  came up at +1.53 s, so it is cut at exactly its reading time.
- Dot readers (the 46 files in KIT-W3a-ar/readers-base.txt, each alone) on a1f0fd44c: identical to readers-base.txt except lessons.test
  14 -> 15 (AR's planted case) (readers-a1f0fd44c.txt). Every reader of GuideQueue/dotGuide.ts/dotLinesData in that list: fail 0.
- tipwalk --layouts 4: PASS, EXIT 0 (as g13). storyTipScan --check: 0 dropped over 18 listed stages, 164 lines read, EXIT 0 (as AR's
  on 69dfc4fdb). teachFirstScan --check --seeds 20: 0 misses over 720 rolls of 18 stages, EXIT 0 (as g15 / AR's).
- tsc EXIT 0; generalitycheck PASS (26 literals, 26 known), EXIT 0.
- clipcheck on 22f36a693: PASS (83 known), 432 s, EXIT 0 (clipcheck.txt).

## One honest gap: which bound
DONE WHEN says "within his arrival + the card up's reading time + 1 s". The tool's bound is: the moment the climb-down is asked + what is
left of the card up's reading time + 1 s (7.5 s here); shown 6.53 s, on time on all 400. The strictest reading, arrival + 5.0 s + 1 s =
6.0 s, is missed by 0.53 s on all 400, because the teach card itself starts 1.53 s after he arrives. The climb-down is never behind a card
past that card's own reading time. Named, not hidden; the lead's call (NEXT STEP 2).

## Stills (FRESH load of the BUILT page, a development build of a1f0fd44c, NODE_ENV=development for its __engine hook)
- stills/31-idx<1|4>-a1f0fd44c-<up|side>-<normal|easy>-firstClimbDown-<1s|3s|6s|9s>.jpg (32), logs stills-idx1.txt, stills-idx4.txt,
  bubble text from the DOM, page errors 0 on all 32. Shooter: shots31.mjs here (AR's, times 1/3/6/9 s).
- On all 8 runs: +1 s no bubble; +3 s and +6 s 'Stand still. Glowworms wake for still sloths!' with +1 waiting; +9 s 'Slide your thumb
  down to climb down.' BEFORE (AR's stills, same layouts): 'Stand still' still up with the climb-down waiting, about 13 s on the phone.
- A first build without NODE_ENV=development had no __engine hook: every load said NOT STARTED. Rebuilt; those empty logs were replaced.
- +9 s is my addition to the brief's +1/+3/+6: at +6 s the 5 s card is still within its reading time (it came at about +2 s), so +6 s
  cannot show the cut. Noted so it is not read as a miss at +6.

## Polish check
- 31-idx1-a1f0fd44c-side-normal-firstClimbDown-9s.jpg (sideways, Normal), looked at as Matt on a phone: Pokey stands at the trunk-down's
  top, the trunk and the floor below in clear view, glowworms lit; Dot's card top-left, whole, not cut, over dark ground, reads 'Slide your
  thumb down to climb down.', 'Skip tips' and '+1' readable; Dot the hummingbird beside him. The tip names the thing he sees. Good.
- 31-idx4-a1f0fd44c-up-easy-firstClimbDown-9s.jpg (upright, Easy): Pokey at the trunk top, the trunk running down to the next floor
  under him; Dot's card at the bottom, whole, clear of the HUD and the screen edge, same line. Good.
- '+1' still waits behind the climb-down on every run (what it is: not read in this box; likely the next lesson there). Named.
- The other 30 stills were judged by their logged bubble text (identical per time across all 8 runs), not each opened. Named, not claimed.

## Lessons applied
- D50: each setting's default help (Normal Tips, Easy Help), a fresh device, in the sweep and the stills.
- Planted RED on the base first (0/4) and GREEN on the fix (4/4); no test loosened (law 22); nothing pinned by a roll number (D151): the
  test reads list index 4 by its place in the list, the sweep every layout.
- Each count names its base file (CI #124); no claim without its counts line (CI #93).
- Checked the fact before acting (law 3): whether the still tip fires by place or at start, tested in the engine, not assumed.

## Learned
- A headless sweep of the real engine + real queue reads all 100 layouts x 4 in about 9 minutes, where fresh page loads would take 11
  hours: prove queue logic there, then spot-check on the page.
- A dev-mode stills build needs NODE_ENV=development as well as --mode development, or the __engine hook is compiled out.
- State the DONE bound in the tool's own words (from arrival or from the ask) before sweeping; two fair readings can differ by the
  card's own start delay.
- Proposed rule change (for the lead): none to level.md; a line for gates.md: "a Dot timing claim names its zero (arrival, ask, or card
  start) and its bound."
