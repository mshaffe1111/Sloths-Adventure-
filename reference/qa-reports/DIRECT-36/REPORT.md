# DIRECT-36: 3-6 "Grandma's Things" ("all ferns look alike"), the whole level as data (report)

**Start 1:44 PM ET (read and plan); GO 2:00 PM (the lead's correction: its first message said 2:02); this report 5:18 PM (12-10).** **The level's data was final at dde46e1aa, 3:49 PM: 109 min against my 2 h.** From then to 5:18 PM, checkpoint (c) waited on the engine line's ENG-36H fixes (the lead's ruling: its time, not the level's), plus the stills, the traces and the suite on the final head.**
**Cost:** $32.69 for the whole session at 5:18 PM (get_session `usage.cost_usd`; it was $4.37 at GO).
**Branch:** t-direct-36, from a8f7e6d27 (ENG-36Z frozen), with ENG-36G merged at d6a4cddeb (2e61b059f) and ENG-36H merged at b02077a8c (9520d035f), 5a13798f1 and f1e41126b (6c0887576), the final engine code.
**Final head d6b1aec89 (code 6c0887576).** Every log of (c) names its head on its first line. The commits after it are this report, its logs and its stills. Every claim is CHECKED by me on that head unless it says otherwise.
Tools are in this folder:
- `shoot36.mjs`: the stills;
- `trace/`: the lead's LEAD-1209 pagebot.mjs and trace.py; says36.mts and traces36.sh are mine;
- `probes/_trace36.ts`: a run's lives, jumps before each, rescues and seconds per beat;
- `probes/_dead36easy.ts`: deadProbe on Easy.

## WHERE IT STANDS (12-11, 10:30 AM ET; GO for the day 10:11 AM)
- **Matt approved 3-6's words at 12-11 10:11 AM, all as written:** the nine lines (the lamp line as two cards), and the five things' names. Only the comment at dotLinesData.ts:207 changed; no line text did.
- **PART 1 DONE on 170b83f9e** (ENG-36R 98be3f7e7 merged). Every log names its head:
  - tsc EXIT 0;
  - registrycheck 3-6 EXIT 0;
  - the touched tests 119/120 (the UI-22 fail below, ruled to ENG-36R);
  - castBots 1-40: 360/360, dark.unlit 0, 0 lives, 0 rescues, every run's row in the log;
  - the 4 traces: BAR PASS;
  - the walked probe from 13200: the wrong line 1.7 s, the rude line during the crouch, both ways.
- **PART 2 NEXT** (ENG-36R's final hash: job 7 the rock cover's scale, job 8 UI-22): merge, then tsc, stagePlanGoals, drawcheck 3-6, and the stills (every find, door 1 and door 2 closed and parted, the grotto mouth before he goes in, Easy's plaque, both ways).

### Yesterday's close (8:23 PM ET, 12-10)
- **NEXT:** merge ENG-36R's final hash (the lead sends it). Then, on the merged head, each log headed by it:
  - tsc, directLevel36.test and the files 36R touched;
  - castBots 3-6 1-40 with the rows (dark.unlit empty, 0 lives);
  - the 4-run lines trace (BAR PASS);
  - the walked crouch probe;
  - the find, door and Easy stills, and the strip both ways;
  - this report, final.
- **Merged so far:** ENG-36G, ENG-36H (f1e41126b), ENG-36K (39708af4b).
- **Since 36K:**
  - the first rude fern moved to 17400 (the lead's (A)), 9a3b344f2;
  - the walked probe proves the rude line on screen during the crouch, walked from 13200 (logs/fernwalk-probe.txt).
- **On the 36K head:**
  - tsc 0, directLevel36 13/13, petals green;
  - castBots 360/360 with 0 lives and 0 unlit rims;
  - the crouch lines on the page, both ways.
  The traces and stills there were stopped by a container restart; the lead held them for the 36R head (its doors move).
- **THE FULL SUITE'S 10 FAILS** (12-10, on d5b8b8a41, code 6c0887576, logs/test-suite.txt: 5252 tests, 5239 pass, 10 fail, 3 todo). Who fixed each, and the log where it is green now (logs/tests-touched.txt, on 170b83f9e, ENG-36R 98be3f7e7 merged):
  1. petals.test "spread out", two gaps over two screens: **me** (0cf043008, petals at 13000 and 26620). Now `ok 65`.
  2. pickups.test "no pickup sits inside a platform", the things inside the fern-door gates: **ENG-36R** (the door's thing clear of its gate). Now `ok 66`.
  3. goalsEasy R-165.336, 3-6 Easy asks round(2 x 0.6) = 1: **ENG-36R** (job 1; it also changed my test 1's Easy expectation). Now `ok 39`.
  4-9. helpRungFlight, the six "three splashes off the liana over the water" tests (written for the old generated 3-6): **ENG-36R** moved them to 3-8. Now `ok 41`-`ok 46` (3-8 easy and normal, screen, pad, keys).
  10. main's TODO R-165.312 (w1Arc19.test.ts:191): a TODO on main, not a fail of this work; not re-run here.
  **New today, not one of the 10:** stagePlanGoals UI-22, `not ok 83`: "3-6 easy (roll null): the map says 2, the stage asks 1". It is the engine's test meeting ENG-36R's job 1. The map shows stageDescription(l, d), "Find 1" on Easy, but the test reads l.description. The lead ruled (c): ENG-36R fixes the test (job 8); it is re-run in part 2.
- **Open on ENG-36R** (the lead, 8:19 PM): the find words print the thing's id ("GRANDMA'S BUTTONTIN!"), and a bright-lime shape sits behind the last door (09a-last-door). No change in level36.ts for either.
- **Ruled, no change tonight:** the two old 3-6 hint rows (hint.3-6.search, hint.3-6.dark) are never said in the new 3-6. They are dead rows of the old generated plan (protoStage.ts:2673/:2693) and go on the Next list.
- **Engine follow-up:** a fern's crouch line waits 8 s behind any card (dotGuide.ts:739, storyGapMs).

## What it is
- **Files:**
  - src/game/direct/level36.ts (the level);
  - its line in direct/registry.ts;
  - src/game/directLevel36.test.ts (13 tests);
  - 9 rows in dotLinesData.ts (`say.3-6.*`);
  - 3-6's row in stagePlan.ts: goal 5 → 2 with `count: 2`, the lead's ruling A. The words are unchanged; the map reads "...Find 2 of them." The end card still counts "N of 5".
- **World:** 34,950 x 1,600. Floors at LOW 1400, MID 1100 and HIGH 800; the nook shelf is at 500. Cliffs are 300 px, each with a vine 24 px before it (the lamp toy's).
- **Dot's light:** from x 1,550 to the end. The lamp check passes as the level is laid.
- **The words:** Matt's seven (PROPOSED, his answer pending), held verbatim in the test.
  - Line 1 is two cards, his words unchanged (ruling A, 2:32 PM): one card holds 12 words at most (dotLines.test).
  - The second of each pair, and Pokey's "Hold it steady", are laid where Dot's queue first shows them (the lines trace).

| beat | x | what |
|---|---|---|
| 1 the boot-dark doorway | 0-2000 | a lit glade; the dark from 1200; the glowworm 1450; her light from 1550; "I'm holding the light." 1700, then "Not because I'm brave..." 1950 |
| 2 the confession clearing | 2000-5600 | the wrong fern 3200 (crouch: "Nope. That one's just a fern. Probably."); then 4200-5200, five alike, the THIMBLE at 4700 glinting in her light |
| 3 the first fern door | 5600-6900 | the SPECTACLES' door fern 5736; the hollow 5800-6400 is the way on; Pokey "It's a door." 5900; Dot's reply 6750 |
| 4 vines up into the dark | 6900-11500 | cliffs up at 7500 and 8400; ENG-36G's glowing mushrooms 8700-8860 lead to the nook vine 8900; the nook shelf (y 500) holds the BROOCH fern 9150 (secret 1); a step on the high walk with a wrong fern |
| 5 the glowworm pool | 11500-13000 | down to MID; awake glowworms, a shine, a flag, a heart; THE DEW DECOY, a wrong fern 12700 under a sleeping glowworm; "That was just dew. Dew is a liar." 12900 |
| 6 all ferns look alike | 13000-24200 | ledges every 700 px, up 40 and down 40 (she shows a step down of 40 from its rim); 16 wrong and rude ferns; Pokey "Hold it steady..." 14300; the first RUDE fern 17400 ("See? Rude. I told you.": 3,100 px past Pokey's line, so the 8 s queue wait has passed); the curtain hollow 23000-23600 (the fern toy's, its stair in three steps of 40), mouth facing back behind the curtain 23662, the LOCKET 23260 (secret 2) |
| 7 the root bridge | 24200-25200 | a required root over 900 px of soft water (Normal 190 up, Easy 170: 3-4's numbers); an awake glowworm over the root cap at its start |
| 8 the crumbling climb | 25200-29700 | the crumble taught over solid floor (25500); three runs of three level shelves (the lamp toy's), a pillar between runs, a dip under each (Normal 90 px, Easy 40); a vine up the cliff; on the landing the toy's 110 px pit, its rims glowing, soft moss under it (Easy: a floor) |
| 9 the last fern door | 29700-33350 | down twice, an awake glowworm over each drop's foot; the BUTTON TIN's door fern 31586; the biggest hollow 31650-33350, ENG-36G's grotto wall, the way on |
| 10 out | 33350-34950 | "Some! Of... however many..." 33750; the shrine 34550 |

Also laid:
- **Flags:** 21, every gap 1,500-1,900 px, no exception; one just before the climax.
- **Easy:** a heart 120 px past every flag.
- **Petals:** rows at most 1,600 px apart.
- **Ditches:** 15, 80 px wide and 40 deep, never a hazard. 7 sit at the foot of the ferns run's steps down and 8 on plain walks. The test keeps them clear of every fern, flag, petal and heart.

## The bar (each counts line copied from its log)
On d6b1aec89 (code 6c0887576) unless it says otherwise:
- **tsc:** EXIT 0 (`logs/tsc.txt`).
- **directLevel36.test:** 13/13 (`logs/directLevel36-test.txt`); "bots to the shrine: 20/20; the quickest 148.7 s".
- **The full suite:** on d5b8b8a41 (code 6c0887576): 5252 tests, 5239 pass, 10 fail, 3 todo (see WHERE IT STANDS for each fail and its owner). The first run was cut at 2,933 results by my own timeout (logs/test-suite-cut-2933.txt).
- **castBots 3-6 seeds 1-40, both settings** (`logs/castBots-3-6.txt`, every run's row in `-rows.jsonl`). Run on 145d24199; the lead's ruling holds it: ENG-36H's diff since touches only the HUD.
  - `kid    normal PASS 40/40; under the floor 0; time median 156 s (min 153.1); hits 0 lives 0 (none)`
  - `kid    easy   PASS 40/40; under the floor 0; time median 153.9 s (min 148.8); hits 0 lives 0 (none)`
  - `adult  normal PASS 40/40; under the floor 0; time median 152.1 s (min 150.2); hits 0 lives 0 (none)`
  - `adult  easy   PASS 40/40; under the floor 0; time median 149.7 s (min 146.5); hits 0 lives 0 (none)`
  - `child  normal PASS 40/40; under the floor 0; time median 429.9 s (min 386.3); hits 0 lives 0 (none)`
  - `child  easy   PASS 40/40; under the floor 0; time median 285.6 s (min 249.3); hits 0 lives 0 (none)`
  - `middle normal PASS 40/40; under the floor 0; time median 206.5 s (min 196.7); hits 0 lives 0 (none)`
  - `middle easy   PASS 40/40; under the floor 0; time median 188.8 s (min 178); hits 0 lives 0 (none)`
  - `expert normal PASS 40/40; under the floor 0; time median 177.8 s (min 169); hits 0 lives 0 (none)`
  - `# runs 360; dark.unlit 0; rescues 0; lives 0`
  - **Quick median** (kid and adult): Normal 153.3 s (2:33), Easy 150.9 s (2:31). Never under 2:20; the minimum is 146.5 s.
  - **Finds, as per-run medians:** 3 in every tier and setting (the 3 path things; no bot takes a secret).
- **The lock vs a8f7e6d27** (`logs/lock-vs-a8f7e6d27.txt`, on 145d24199): `lock: 101/102 stages unchanged`, only 3-6 moved (intended), EXIT 0.
- **drawcheck 3-6 alone** (`logs/drawcheck-3-6.txt`, on 145d24199): `✓ 3-6 port`, `✓ 3-6 land`, PASS, EXIT 0.
- **The lamp check (no blind jump):** lampFaults passes as the level is laid (the lay throws otherwise).
  - darkRims: every rim the bots cross is shown by her light or lit by an awake glowworm over its landing (test 8).
  - In all 360 castBots runs, dark.unlit is empty.
- **The lines trace** (`logs/traces/`, 4 runs: adult Normal upright and kid Easy sideways, each fresh and with lessons off): all 4 `BAR PASS`, every line `ok`, lag 10-467 px. Every run at the shrine, 0 lives, 0 rescues, 0 page errors.
  - It traces the 7 laid lines.
  - The two crouch lines (wrong, rude) are held only by the played RealPlay test, and **they never show on the page** (below).
- **Stills** (`stills/`, 124 files: every beat, 390x844 and 844x390, Normal and Easy at 2x, no page errors; `logs/shoot36.txt`):
  01a-doorway-dark, 01b-doorway-her-light, 02-clearing-glint, 02b-ditch-plain-walk, 02c-thimble-find, 03a-first-door-opening (the second find: plaque 2/2 lit, the "2 of 5" box, no goal line), 03b-door-line, 04a-trail, 04b-nook-fern, 05a-dew-flash, 05b-dew-line, 06a-ferns-run, 06b-rude-fern, 06c-root-curtain, 06d-hollow-locket, 06e-ditch-ferns-run, 07-root-bridge, 08a-crumble-teach, 08b-crumbling-climb, 08c-landing-pit, 09a-last-door, 09b-grotto, 09c-drop-foot, 10a-exit-line, 11-card ("Grandma's things 2/5").
  The find strip with Dot's card up, both ways, is in `stills-strip/` (frames 0-5, 0.1 s apart, and a sheet of each).

## What changed from the plan, and why (each forced by a run, CHECKED)
1. **The crumbling climb.**
   - Rising shelves over water drowned the kid and the adult; runs of 4 drowned child 104 times in 8 runs.
   - Now the lamp toy's own form: crumbles over dips. Crumbles were never proven over water.
2. **The landing pit.**
   - Every life lost (child 22, middle 12, expert 7, kid 2) was there. Each was a jump from 15-50 px short of the lip that fell short (`logs/pit-deaths-before.txt`).
   - 110 px is ~80% of a jump: it fails the over-water rule and STAGE-RULES.md:362. Soft moss under it now; 0 lives in every tier.
3. **Length.**
   - The first lay ran a quick 105 s. It grew to 37,500 px, then 2,550 px of plain walk was trimmed (the lead, 3:01 PM).
   - The root bridge grew to 900 px, play rather than walking.
4. **Easy's dip.** The first one ran into the cliff and stranded the middle bot. Each dip now has solid ground at both ends.
5. **The goal is 2** (ruling A): the exit is never locked.

## Rough, named
- **ENGINE FAULT 1, FIXED by ENG-36K (merged): the fern crouch lines never showed on the page.**
  - Matt's line 2 ("Nope. That one's just a fern. Probably.") and line 3 ("See? Rude. I told you.") are said through `guide(f.say, 3)` (engine.ts:10651).
  - On the page they never appear in 8 s, with or without a card up (`logs/fernline-probe.txt`, `probes/fernline.mjs`, `stills-fernline/`).
  - The crouch counts: the fern's puffAt is set.
- **ENGINE FAULT 2, FIXED by ENG-36K (merged; the strip is re-shot after 36R): her card jumped.** Upright, at a find, her card drops about 60 px between strip frames 1 and 2, as the score pill and "+500" appear. In frames 0-1 the "+500" sits over the card's right end. Sideways it shifts about 12 px. The "N of 5" box itself comes in at frame 5, clear of her card.
- **My stills tool** first walked to the shrine with the right key alone and stopped in the last ditch (a ditch wants a hop). It now stands him just before the shrine. The level is not at fault: every bot hops out.
- **Pace.** The quick median is 153.3 s on Normal and 150.9 s on Easy: over the 2:20 floor, at the bottom of the lead's 2:35-2:45 aim (2:34 and 2:31).
- **The secrets.** No bot takes either of the two (the brooch's nook, the locket's hollow), so the castBots finds are the 3 path things in every tier. The secrets are proven only by the stills (04b, 06d) and the level check (reachable).
- **Child Normal.** 430 s against 286 s on Easy. It is the same 1.3-1.5x in every beat (logs/child-time-per-beat.txt): the bot's Normal profile, as on 3-5 (467/344). It is not the dips: 0 soft falls, 0 loops.
- **deadTime (inspector).** The longest quiet stretch was 3.8 s both ways before the trim. Normal's total (91 s) is over the probe's 36 s budget. The lead ruled the probe is not World 3's bar (it does not count crouches or glowworm waits).
- **Ditch scenery.** World 3's ground flora draws tiny bones on some floors, one ditch included. It is not laid by me; the lead says leave it.
- **The landing's pit** is no danger now (soft moss on Normal, a floor on Easy). The climax's crumbles fall into dips. 3-6 costs no life on either setting, as the lead accepted.
- **The trace runs.** These are the adult on Normal upright and the kid on Easy sideways; the others are not traced.
- **Three later cards** are laid where Dot's queue first shows them, not at the moment the lines belong to: lamp2 2100, door Dot 6950, Pokey 14300. The words are unchanged.

## Learned (what would have made this level faster)
1. **Run the lines against dotLines.test before laying them.** Matt's line 1 was 13 words against the 12-word cap. One `npx tsx --test src/game/dotLines.test.ts` right after adding the rows would have shown it in a second.
2. **Read the lamp's rule (dark.ts lampLightsRim: a landing at most 40 px under the rim) before choosing step heights.** All my 50 px steps and dips, and the toy's 55 px stair, failed it. castBots' PASS line does not read dark.unlit, so it hid this. Sum the rows' dark.unlit on every run.
3. **Never edit the working tree while a page run (vite dev) reads it.** One round of stills and traces ran on mixed files and had to be thrown away. Run page tools from a frozen worktree (`git worktree add`), as I did from then on.
4. **Measure the second-card lag before laying a pair.** Dot's queue keeps 3-7 s between cards, so a pair 60 px apart shows its second card 600+ px on. Lay a reply where the queue shows it: about 400 px on at a walk.
5. **Over water, only what the toy proved.** Crumbles were proven over dips, never over water; the toy's pit had no water under it. Both drowned the bots here. Copy the toy's ground, not just its shelves.
6. **Trim against flag gaps.** Every interior cut shortens one flag gap; pick cut windows inside a gap of 1,800+.
