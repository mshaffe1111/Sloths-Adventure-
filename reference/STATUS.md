# Status (one page; rewritten, never appended). Lead: session_01FhBbYNaMzqjyr4Y3Ldjhke. Written 12-04 5:25 PM ET.

Rules: `reference/RULES.md`. CHECKED = the lead saw it himself; REPORTED = a helper said so. Every time here comes from `date`.
Today's full log until 5:25 PM: `reference/archive/status/2026-12-04-log.md`. Yesterday: `reference/archive/status/2026-12-03.md`.

## Matt's rulings today
- 3-1 stays on the engine (level maker); 3-2 is the direct one. Matt plays both and judges the two ways.
- One game inspires each level. His picks: 3-3 Inside, 3-4 Rayman Legends, 3-5 Metroid Dread, 3-6 Donkey Kong Country, 3-7 Metroid,
  3-8 Klonoa, 3-9 Undertale. A board pitched each one, and Matt took a mix for all seven (`reference/plans/W3-ONE-GAME.md`, pages
  `reference/design/v2/3-3.md`..`3-9.md`). 3-9: the board's mix, beat 9 is the friends' chimney, the cub's collar kept.
- 8:40 PM, Matt played the link: "looks like it can be deployed". The lead said not yet: the suite has named reds (one REAL in 3-1:
  wood under tall stone), so no PR until all green + one full suite on the exact head + the lead's play + his "push". Estimate given:
  tomorrow evening at the earliest, more likely Sunday, before MON 6 PM.
- RULING (Matt, on the kit question): NO WHOLE KIT. World 3 goes ONE LEVEL AT A TIME, each released when ready: a level's own new
  pieces, then the level, then release. RULES.md's flow ('a world's whole kit before any level') must be rewritten to this.
- RULING: 3-3 NEXT, its pieces start TOMORROW MORNING (Sat 12-05): K3 glowworm thread -> K4 cat eyes (one lane); K5 giant pacer ->
  K6 giant body + camera -> K7 frog line (one lane); `reference/plans/W3-KIT.md` on 93a3470db. Guess ~12.25 engine h, $196-245; art
  115-190 GPU-min (~$5-9 of $25.6 spendable); the level after (~3 h, $35-60). 3-1 and 3-2 still ship first. Biggest risk: the giant's
  painted walk (never made on HF). RULING 8:48 PM: see below.
- RULING (Matt, 3-3's exit): ITS LAST STAMP BREAKS THE PACKED MUD WALL; Pokey follows its prints out (no lying-down ramp; the
  lie-down stays only at the breather). The giant's art: Hugging Face first (CLAUDE.md: the lead decides each job, logs it in
  HF-SPEND.md); Matt's Gemini sheets only if HF fails, asked then. Every new Dot/Pokey line still needs his word.
- 8:46 PM Matt: WRAP AT 10 PM tonight. ENG-REDS hard stop moved to 10:00 PM (push + REPORT by 9:55 PM); REL-W3 stops shards 5/6
  at 9:50 PM if not done (CUT logs), pushes by 9:55 PM. Both archived after (cost read first).

## Lanes now (two of four)
- ENG-REDS session_01FhBbYJzrXcqmVoinDKPCvk (Fable high), started 8:11 PM from t-w3 51f08d53d, branch t-eng-reds, brief
  `briefs-1204/eng-reds.txt`: every named red to green without loosening (REAL fix red-first, or OLD-FACT read from today's roll
  with an assertion at least as strong; the lead reads every test diff), plus drawcheck failing on nothing measured. Checkpoint
  ~8:56 PM, budget ~10:11 PM, hard stop ~10:41 PM. 8:19 PM early note: red 1 drawcheck DONE, REAL, 968024736 (ACCEPTED, CHECKED by the
  lead: diff, 4-case test, 9-9-nosuch EXIT 2); red 2 finishProbe OLD-FACT, re-plant by property (conditions sent 8:21 PM); red 11
  towerWallOn: the cause is rule 4's `q.pit !== 'hurt'`, not bedLip (REPORTED); w3Sig in progress. Its note carried a typed time
  ('8:54 PM'): corrected by the lead. 8:36 PM: RED 11 RULED REAL by the lead (8:37 PM): the test caught a real engine fault
  (tower.ts `cramped` reads a piece's top only; the engine walls him on blocks 50 px+), so the fixture is NOT re-dumped. The underside
  fix moves 3-1 on 8 of 8 lock builds and makes Easy roll 3 throw: it goes to the next engine lane with the gradient breach and the drop
  column, one 3-1 list re-prove for all; towerWallOn stays red and named; the release waits. Asked: a table of wood under tall
  pieces on today's 3-1 list. Reds 2, 3, 4 test diffs READ AND ACCEPTED by the lead (04b639e66), pending whole files on the final head.
  8:51 PM red 5 zones.test (91d8537cd: a listed or direct stage held to the zone kinds its own kit/layout declares) ACCEPTED with one
  addition (the world's own kind laid at least once where the kit declares it): the lead checked 3-1 lays {spore 3, dark 1}, 3-2 {dark 6}.
  8:51 PM rulings on ENG-REDS's checkpoint: RED 6 w3Tower REAL (root-down laid on 1 of 100 listed rolls, cap-down 0 of 100: the pick
  starves a tied brick) -> tomorrow's 3-1 lane with red 11, one re-prove; RED 7 :85 whole-world read ACCEPTED (threshold unchanged, both
  reads printed); :180 '>=' REFUSED (one fork weaker): count every stage's forks with the same strict '>', else red and named. Done in
  its tree (REPORTED): stageSheets :24 REAL (caps sheet preloaded only on 3-1, 3-2), :48 OLD-FACT; w3Sig whole files running.
  9:14 PM: ENG-REDS had not seen the 8:37/8:51 rulings (long turn): resent as one note (priority next). Red 11 option A (a fixture
  from today's list entry 79) REFUSED tonight: tomorrow's lane lands the head-room fix and adds entry 79 as a second case. GREEN and
  diffs read by the lead: 3 w3Sig31 4/4 + w3Sig31t 5/5 (whole, REPORTED counts), 8 w3Teach32 (plus: every direct layout), 9 sporeBots
  7/7 (row by structure), 10 dark :481 by property, 4 libstage sorted compare. Open tonight: :180, the whole-file reruns, seedlist --check.
- REL-W3 session_01FhBbYMXTrDT7rqkoKmkRDR (Opus xhigh), t-w3 7b07986ea (+ logs): sky fix merged 6:28 PM (tsc, veilVignette 6/6,
  weatherDrift 4/4, drawcheck 3-1 + 3-1-sky all four played, PASS). STEP 5 STARTED 6:30 PM: the whole suite, six shards, frozen at
  7b07986ea (60-90 min). 7:26 PM shards 1-3 done (681/683, 816/821, 919/921), every red labelled (REPORTED by REL-W3; shard 2's log
  CHECKED by the lead): w3Sig31 / w3Sig31t = THORN; stageQuality :85, :180 and stageSheets :24/:48 = KIT LINE, known 12-03 rows
  13-15; w3Teach32 :38 = DIRECT-32 line (red on t-build-32 too: READY-32 D1 + R-165.638); zones :76 '3-1: wrong kind of zone' =
  KIT LINE, NEW: first bad commit 771cfa5ca (12-02, KIT-W3a 'step 7 brought forward (WIP, NOT green)': 3-1 moved
  from the draft table to the listed table; bisect 11 steps, REPORTED), merged by c4ba6c442; 3-1 held to the old builder's 'every zone
  is spore' rule: either not counted as gen2 there or it carries a non-spore zone; engine lane). 8:10 PM shard 5 so far: sporeBots x7 = KIT LINE row 6; dark.test :481 = INHERITED
  from t-w3's base (new row; first bad 519b26859, World 3's one flown scope 'normal-w3', sent to ENG-REDS); towerWallOn :35 x2 = THORN 34861eb7c (bedLip vs R-165.668's
  wall run-on; new). SHARD 4 GREEN 809/809, exit 0, 8:12 PM (CHECKED by the lead: shard-4.txt). 8:29 PM shards 5 and 6 CUT at the job's 2-hour cap
  (3 shards + bisects on 4 cores; 5 had 389 ok / 11 not ok incl. 1 todo, 6 had 185 ok / 0; no EXIT: not a result, REPORTED). 8:31 PM
  RE-RUNNING 5 and 6 alone, each its own 2-hour job, same frozen 7b07986ea. 9:16 PM: still running (CHECKED, bec30e5cd): 5 at
  389 ok / 11 not ok, the same 10 labelled reds + 1 todo; 6 at 185 ok / 0; no EXIT yet. 9:17 PM SHARD 6 DONE (REPORTED): 795 tests, 784 pass,
  10 FAIL, 1 todo, EXIT 1. TEN NEW REDS: darkBots :611 :680 :706; lureBots :91 :105 :119 :131 :187 x2 ('skill on: rang false');
  w1Chain :171 (WORLD 1, 'no painted thorn hollow under the chain'). 9:18 PM: REL-W3 labels them by 9:50 PM, w1Chain first: does that
  World 1 stage build byte-identical on t-w3 and main (did t-w3 move a shipped level?). ANSWERED 9:31 PM (REPORTED by REL-W3, logs in its
  labels/): w1Chain :171 builds a TOY (toyCfg 5-7 + W1 chain sections), not a shipped stage; first bad 411f3f598 (ENG-THORN, Normal
  chain sections lose their thorn hollow) = THORN, for the next engine lane. SHIPPED WORLD 1 DID NOT MOVE on t-w3: lockall 1-1..1-10,
  80 builds identical on 8b9b7279a, 411f3f598, 7b07986ea. (main vs t-w3 differ on 1-4 and 1-8 through release-0.10.6's own line
  0721eec5e: 3-1's release, never pushed (no PR after #81, CHECKED); t-w3
  is built on it, so the next push carries those 1-4 and 1-8 changes too: list them in its release notes.)
  9:30 PM SHARD 5 DONE (REPORTED): 703, 690 pass, 12 fail (all labelled before), 1 todo. ALL SIX SHARDS IN on 7b07986ea: 30 failing
  tests (1 + 5 + 2 + 0 + 12 + 10). darkBots x3 + lureBots x6: red on 81463da0d and 56831c3f2, green on b14816cd2 (REPORTED): born on
  t-w3 between t-ready-31 and 56831c3f2; REL-W3 narrowing to 9:47 PM. The line: one line = 3-1 (thorn fix + filled list 781f2dd8,
  stand-in seed 7) + direct 3-2 + the stump fix + t-eng-route + t-tape31 (merged 1f735659f). Naming the reds, no test edited:
  standIn31 fixed by the re-pick; libstage test 2 red only on the old list; libstage test 3 red on both = INHERITED (red on 56831c3f2 too,
  same extras; its 'clean' skips the finish probe: tool gap; no base run, 5:27 PM); w3Sig31 3/4 + w3Sig31t 4/5 = thorn (34861eb7c); w3Tower 11/13 = INHERITED (same two reds, same text, on
  56831c3f2: 'w3-root-down is laid by no roll'; 5:38 PM);
  finishProbe.test test 3 ('today's seed 7', expects 1 gets 0) = THORN on the dropair base (5:35 PM, CHECKED by REL-W3 on 7
  trees: green 7/7 on b14816cd2, red from 8ff568bf on; the base alone fails setup): the planted thorn-storey refusal no longer
  meets seed 7.


- ENG-SKY31 DONE 6:21 PM, ARCHIVED 6:36 PM (1 h 45, $21.54, Fable high): t-eng-sky e086cf654, code 1f4ad055c, REPORT.md. On a sideways view in glow-mote
  worlds the screen vignette rides under the dark veil (one full-screen draw, not two); upright draws exactly as before. REPORTED:
  full drawcheck PASS (base FAIL 1); 3-1-sky sideways 7.74 -> 6.74, 3-3 and 8-4 sideways 1.0 lower; 11 listed layouts drawImage
  under 7.5; lock 816 unchanged; 131/131 tests; tsc clean. CHECKED by the lead: code read (sound); LOOK ACCEPTED on 3-1 (5:53 PM) and
  World 8 (6:27 PM: the lead shot 8-4 sideways base vs fix, `reference/qa-reports/LEAD-1204/eng-sky31-w8-84-side-base-fix-diff.jpg`:
  66-92% of pixels move 1-2 levels of 255; the strings' difference is NOISE: two base runs differ by the same
  293 / 1,765 px; one 8 px firefly glow at the right edge is a little less green). GO to REL-W3 6:27 PM to merge into t-w3.
  Left for the engine lane: list index 9 (seed 43) UPRIGHT fails GRADIENTS 3.00 > 2, INHERITED (w3CapsArt.ts:114 drawTrunkTop;
  fix in its report); upright got no room (6.85-7.30 of 7.5 over 11 layouts).
## MATT'S LINK UPDATED 6:36 PM (CHECKED by the lead): version 1796427361-457f, built from t-w3 7b07986ea
Holds: the stump fix, the newest 3-1 (thorn fix, filled list, stand-in seed 7), direct 3-2, the sky fix. Build 417 files, smoke OK;
3-1 taped to the door on that dist (Normal sideways 89.6 s, Easy upright 88.6 s, 0 hearts, 0 drift, 0 page errors; stills looked
at: Pokey at the door upright; sideways he is off screen at the door, the camera lag); 3-2 opened on it both ways and 3-1 sideways
(0 problems, stills looked at). Published 20 files, 19 removed; every live file's sha matches the dist (index.html carries the
artifact's base-style wrapper and loads assets/index-Bx6hqcZA.js); build.py --published done in scratchpad/w3wt.
## 3-1 and 3-2, where they stand
- 3-1 (CHECKED by the lead from TAPE-31's stills): at the door 12/12 on the built page (N/E x up/side x seeds 7, 2, 9), 0 hearts
  lost. Its list: 100 seeds, --check 100/100 both settings, finish probe refused 0 (REPORTED by REL-W3). LENGTH FLAG: the probe's
  perfect way takes 85-92 s; the 2-minute rule is judged by the stageTime model (fast alpha 0.8), not by a real quick player.
- 3-2 (CHECKED): the lead played t-w3 81463da0d to the exit on all four at 4:52 PM, 0 lives lost, 0 page errors.

## Engine-line items found, not fixed. NEXT LANE drafted: ENG-REDS (`briefs-1204/eng-reds.txt`, suite to zero reds), sent when step 5 ends
1. drawcheck passes when nothing is measured (an unknown scenario prints PASS, exit 0): it must fail on fewer results than asked.
2. The tower's catches can close a signature brick's drop column (225 Easy, 200 Normal); the finish probe keeps them off the list.
3. 3-1's real quick-player time against the 2-minute rule. 4. The sideways camera lags a 390 px drop at 3-1's exit (~1 s).
5. Empty ground squares are stamped (~0.3 screen, paintTile). 5b. 3-1's start: 6.6-8.0 s to steady on BOTH t-w3 and Matt's link,
   10-43 frames in its first 5 s (3-2 ~150) (REL-W3 5:40 PM, 0 page errors; t-w3 no slower than the link). 6. libstage test 3's contract gap. 7. The thorn-made reds above (w3Sig31, w3Sig31t, finishProbe.test 3: re-plant, never loosen).
8. Older: 'normal-w3' reuses jump limit 143 (real 139/129); the expert bot's 3-1 rescues; the painted root anchor; upright dark
   framing; stageQuality's oldGen list leaves direct levels out (not agreed yet).
Then the full suite once on the exact head before any release.

## Cost and clock today (CHECKED from session records unless marked)
Boards 33-39 ~$47 (12:33-2:10 PM) | KIT-W3 $3.11, 9 min | ENG-THORN $38.89, 2 h 38 min | ENG-ROUTE-a $23.95, 1 h 15 min |
TAPE-31 $4.57, 28 min | archived 5:24 PM from 12-03: DIRECT-32 $35.67 (3-2 direct, 2 h 11 min), READY-31-a $30.18, ENG-DROP-a $27.63.
KIT-W3's guess for World 3's kit: ~66 engine h (52-85), engine $1,050-1,310, music $25-50, HF art $27-41 against $25.6 spendable
(balance ~$35.6, a15fc4993 HF-SPEND.md:184; this branch's copy is stale).

## Promised to Matt
- The stump fix on his link: KEPT 6:36 PM (with the fixed 3-1 and the sky fix), a day late against this morning.
- 3-1 ready for "push": not today (told). MON 12-07 6 PM ET: the decision point (levels live, hours and dollars per level).

## After the link round
1. Rewrite RULES.md's flow and the cards for the direct way and the board. 2. 3-3 direct, clock on, once the kit is decided.
Held, not landed: wall band trim d581d2576; intro rise cca4cf441; 4-2's pillar strip; 10-1's post.

## The lead's own misses today
The 9 AM yes/no was missed (no wake armed). Out 2:42-4:21 PM on worker restarts; Matt's kit question cut three times (sent as
text). 5:24 PM: a message to ENG-SKY31 carried "5:26 PM", typed, not read from `date`. 8:37 PM: the red 11 ruling to ENG-REDS carried
"8:38 PM", typed ahead of `date` (8:37:46); STATUS corrected. 8:51 PM: the red 5 note to ENG-REDS and
STATUS carried "8:52 PM", typed ahead again; corrected. From now on the time comes from `date` in the same command that writes it.
