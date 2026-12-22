# DIRECT-49B report: finish 4-9 "Nothing Climbs My Cliffs" (the merges, its own reds, the bar)

## FIRST: where it stands, and the exact next step
STOPPED at 7:51 PM ET (date) on the lead's order (his 7:28 PM: "your final REPORT ... and stop"). Code head **9b8f32205** (the four merges,
the join 69ad4d9d2, 4-9's flags and four test-file rulings); the branch tip carries only evidence on top. **4-9 does NOT ship yet:** upright
it is over the frame bar (1.53x 4-3, bar 1.2x), and it always was (the 12-19 head is 1.52x today; 12-19's own 1.28x was already over 1.2x,
so this red was there to be seen that day). The engine line owns the fix; ENG-SPIREFOOT owns the foot and the look down.

**The exact next steps, in order:**
1. **The engine line brings 4-9's upright frame under 1.2x 4-3.** The layer runs (logs/prof-layers/, patches as .txt) say where: the
   wall's round stamps (spireArt.ts:369 stampRound) cost the most: off, the walk's p95 falls 34.2 -> 22.8 ms (11.4 saved, 151% of the 7.6
   to lose); the backdrop behind the tower (engine.ts renderSpire's renderScenery) next: 7.4 saved (98%). At x 7500 a 4-9 frame makes
   183 setTransform and 120 drawImage calls; 4-3 makes 0 and 41. Repeat: `reference/qa-reports/DIRECT-49B/tools/layers.sh <throwaway worktree of the head> <outdir>`
   (tools/layer49.py beside it applies one patch; never commit it), and the bar itself:
   `SPIREPROF_Q=0 node tools/perf/spireprof.mjs http://127.0.0.1:<port>/ 4-9 412x915 1 30 <dir>` interleaved with 4-3, 3 runs each
   (reference/qa-reports/DIRECT-49B/tools/quietpass.sh does it with the control), on a QUIET box (no suite, no bots).
2. **ENG-SPIREFOOT** (the lead's lane): the rock's flat cut under the foot; the look down's view to play with the panel for a walking
   player.
3. **Then merge those heads into t-direct-49b** and run ONCE on the result: the whole unit suite (`npx tsx --test --test-concurrency=3`
   over CI's file set, logs/suite-9b8f32205/files.txt), the 9 walker tests outside that set plus `npx tsx tools/engine/registrycheck.ts
   --stage 4-9` (the list: logs/walkers-list.txt; the 13 outside the suite set, the mixer's 3 are inside CI's), the lock against
   lock/lock-base-86afcd6a7.json (`npx tsx tools/engine/lockall.ts --layouts 4 --check <it>`: 4-9, 9-3 and 4-7 move, as accepted),
   the frame pass upright (above), and the four page plays (`bash reference/qa-reports/DIRECT-49/trace/traces49.sh <dir> <port> "<bot>
   <setting> <orient> loff"`, ONE call per play with its own port: a shared port failed once). No suite has finished on any head of
   mine: two were stopped by the lead's orders (below).
4. The lead plays 4-9 to her door; REL releases it.

Programs: every one I started is stopped (the suites, the walkers, the bots, the vites, the page runs); checked with ps at 7:50 PM.

Start 5:00 PM ET, stop 7:51 PM ET (both from date): 2 h 51 min (budget 2 h 30; the lead moved the hard stop to 9:00 PM for the frame work). Cost: get_session returned no cost field for this session (checked 7:51 PM). Base 45d74bfbbe267b9c75fa3d7d5ab313d46cb035ae (release-0.10.17's tip, code head 86afcd6a7).
Branch t-direct-49b. Final head 9b8f32205 (code); the branch tip is evidence only. Everything below is CHECKED by me (my run, the log named, on this branch) unless it says REPORTED.
Times are pasted from `date`, except where this report names a miss (two message headers, below).

## Step 1, the merges (one merge commit each; tsc clean after each)
| # | Head | Commit | Conflicts, each read from both sides |
|---|---|---|---|
| 1 | t-eng-loadfast b4fa0963f | 1b4a22076 | 7, exactly the named. cast.json, w4.json: generated files: regenerated from the cleanly merged CATALOG-MASTER.csv (`catalog_master.py --emit`); checked: every row either side added is in, none either side removed came back, no other world file moved. lay.ts: union (the release's moss / slide rocks / edge exit, the spire's looks). journalMet: capuchin ['4-8'] (DIRECT-49) and the eaglet card stays retired (REL-48 E). pieces/index: the release's kinds + LOOK_DOWN_PIECE. storyNoTwice: both panels (slide.rest, spire.look). spireprof.mjs: the release's whole (ENG-47DRAW's; the branch's lines are its older subset, diffed). zones.test.ts: the release's whole (untouched by the merge). |
| 2 | t-eng-zoomflush fea4b9a4e | 13ed16a04 | 0 |
| 3 | ENG-CARDLIFE job 4 5a1648f77 | bc54571d9 | 5, exactly the named. dotGuide (3 hunks): the release's side each (ENG-47FIX nearX / heldFor, the wayNear push that already holds cutBack); job 4's clean hunks kept (gustLane, begin()'s filter). engine.ts: job 4's ruling-(B) form of the release's gustCarded skip. gustOnce.test: job 4's (a superset). The two ENG-CARDLIFE report files: job 4's (the later writes). MY MISS, caught before the commit: a first `checkout --ours` on dotGuide also dropped job 4's two clean hunks (gustOnce 7/8); redone hunk by hunk: 8/8. |
| 4 | t-direct-49 373b213d0 | d82c598af | 0 (no src) |
| 5 | release-0.10.17's joined code head 69ad4d9d2 (the lead's 6:48 PM; checked an ancestor of release-0.10.17's tip bb6206ab3) | 9b8f32205 | 0. Game code: engine.ts / heroPoint.ts (ENG-BREATH breathFrom: the breathing rows' aim; 4-9 lays none), level47.ts. |

Counts on d82c598af (logs/a-d82c598af/): levels.test 13/14 (red 7: 4-9's flags), zones.test 20/21 (red 7: 4-7's zones, red on the base 45d74bfbb too: logs/zones-BASE-45d74bfbb.txt), stageSheets 8/9 (#794), directLevel49 9/9, gustOnce 8/8, queueThree 7/7.

## Step 2, 4-9's own reds
- **a. The flags** (data; the lead's GO 5:20 PM, then his 6:42 PM "move them"): 6 flags became 23, one table `FLAGS_49` (level49.ts), each on its ring's own solid shelf (never a crumbling ledge, a stone, a frond's stand or a gust lane), Easy's heart by each, clear of the petals. A flag whose next thing is a move stands 80-130 px before that move's mouth on BOTH settings, so he comes back where it shows (the spire is round: only about 250 px either side of him faces the camera). The 7 before a door or the climb stand on calm ground (ring 2's and ring 6's last on the far face). Met-order gaps 780-2050 (< 2300); the last, 34700, 1340 from her door (< 2000).
  Commits 0ab614021 (17 more flags) and 06aa84922 (14 moved: 3550->3790, 4900->5190, 8150->8210, 9720->9810, 15600->15780, 17000->17185, 21050->21180, 22400->22730, 27600->27860, 28800->29240, and the ring-start 1920->2270, 6620->6990, 14210->14330, 26270->26340).
  directLevel49.test: the old "a flag a ring" pin became: the first flag of each ring, ring by ring; every flag in its ring's stretch, on solid shelf, not crumbling, not a stone, not in a gust lane, not on a frond stand; a flag whose next thing is a move 80-130 px before its mouth; met-order gaps < 2300, the last < 2000; on Easy a heart within 260 px. `# pass 9 # fail 0`. PLANTS, each red on its own clause (logs/flags2/): a flag 400 px early (15780 -> 15380: "stands 510 px before its move's mouth"); onto a crumbling ledge (7250); into lane B (21500); a gap to 2400 (11150 -> 13550); Easy's heart 400 px off.
- **b. #794** (the lead ruled it done here, test file only): the built 4-9 DOES draw the falls sheet: engine.ts:10109 (renderSpire) `if (far > 0.02) drawFallBodies(...)` on the far face; W4_FALL_STAGES naming 4-9 (stageSheets.ts:178) is right; the test's detector (stageSheets.test.ts:113) read only `proto.w4.falls`. bc6757c9b: the detector also counts a built spire whose far face comes round (farness > 0.02 at some x). Before 8/9, after 9/9; PLANT 4-9 out of the list: red; PLANT 4-1 (no falls) in: red. stageSheets.ts and the engine untouched (logs/794/).
- **c. w4RealReach**: 4-9 in the default STAGES (96ff8f409). 4-9 alone: 1/1 (logs/b/). SPIRE3 agrees: realReach goes through the doors.
- **d. zones**: 4-9 lays 4 gust rows = 4 wind zones built, 4 asked (a scratch replica while zones.test stopped at 4-7: logs/b/zones-4-9-replica.txt). On the final head zones.test is 21/21 (REL-49's ruling B answered by ring 4's lanes).
- **e. inherited reds, on d82c598af**: dotOutKnot "4-8 vine knot" GREEN 1/1; artUse nestEmpty GREEN 1/1; w4Runtime knot and boulder rows GREEN 15/15; coveragecheck "move:door" RED, but PASS on the base: it came with merge 1 (ENG-49B piece 3 dbd0a1f76, route.ts MoveKind 'door'). Laid on the lead's ruling: 9afd896fd (meter-coverage.json move:door, his text): before FAIL (1), after PASS, coveragecheck.test 8/8 (logs/meter/).
- **Two more reds found and laid on the lead's rulings, test files only:**
  - levels.test "4-9 has water below the spawn" (hidden behind the flags): the spire kit refuses waterY (spireKinds.ts:25). 3b2250db2: a stage with a spire and no waterY must PROVE no fall leaves the world from the built stage (ground to the bed edge to edge; every floor above lies over a floor below). Before 13/14, after 14/14; PLANTS red: a gap in ring 0; a ring-3 shelf past the world's edge; waterY off 4-8 (the old line; 4-6, named in the ruling, is an ascent this test skips, so its plant stayed green and proved nothing) (logs/water/).
  - dotTips.test.ts:263, red from merge 3 (job 4's `zoneLine(z, ...)` call between the wait and the mark cut the test's source slice): red on 5a1648f77 alone, green on the base. 4a03475a3, the lead's second choice: the slice ends at the kind's own `const zl = zoneLine(z, `. 14/14; PLANT zoneHinted before the wait: red; PLANT job 4's call out: green (logs/dottips/).

## Step 3, the bar
Every count below is copied from its log.
| Bar line | Result | Log |
|---|---|---|
| The test files that walk every level, each in its own process | The list by grep (`generateAllLevels()` or a loop over the levels): 244 files; 231 inside the suite's file set, which runs each file in its own process (the suite runs below); the 13 outside it (the mixer's 3 are in CI's set) were started on 9b8f32205 and STOPPED by the lead's order for the frame pass (7:11 PM) before a result. By name, on 9b8f32205 (logs/join/): levels 14/14, zones 21/21, stageSheets 9/9, directLevel49 9/9; on bc6757c9b-d82c598af: storyNoTwice in the suite, w4Runtime 15/15, w4RealReach 4-9 alone 1/1, gustOnce 8/8, queueThree 7/7. registrycheck --stage 4-9: started, STOPPED with the walkers. | logs/a-*, logs/b/, logs/join/, the grep: logs/walkers-list.txt |
| The whole unit suite | THREE runs, NONE finished, each stopped on the lead's order. (3) 9b8f32205 at 7:28 PM: stopped 7:31 PM at 1005 results, 0 not ok (logs/suite-9b8f32205-b/). (1) bc6757c9b, 5:32 PM, concurrency 2: "stopped at src/game/gen2/rollLay.test.ts and src/game/gen2/rolledFlags.test.ts, not finished" (the lead's order, 7:11 PM): 2593 results, ONE red: dotTips.test:263 (merge 3; fixed by 4a03475a3). (2) 9b8f32205 (the final code head), 7:06 PM, concurrency 3: 925 results, 0 red, stopped for the frame pass. | logs/suite-bc6757c9b/, logs/suite-9b8f32205/ |
| reach49, both settings | on 06aa84922 (the moved flags): normal "levelCheck ok true; shrine reached true; collected 50; missed 0; traps 0"; easy "shrine reached true; collected 73; missed 0; traps 0" | logs/flags2/reach49.txt |
| castBots 4-9 seeds 1-40 both settings, fake input | bc6757c9b: 360 runs (expert is Normal-only, castBots.ts:39), 0 strands, every run to the shrine, fastest 172.7 s (> 2:20), no-rescue passes kid N 28/40, kid E 40/40, adult 40/40 both, child N 39/40, child E 40/40, middle 40/40 both, expert N 40/40; medians kid 203.6/190.0, adult 200.2/197.1, child 411.5/299.7, middle 224.3/210.2, expert 200.9. On 06aa84922 (the flags moved): ROWS IDENTICAL, 360 of 360 | logs/castbots/fake.txt, rows-fake.jsonl; logs/castbots2/ |
| castBots, --input touch | bc6757c9b: 360 runs, 0 strands, fastest 171.3 s; no-rescue passes kid N 28/40, kid E 39/40, every other row 40/40 | logs/castbots/touch.txt, rows-touch.jsonl |
| Every miss, named (x, ring, seeds) | FAKE: kid N ring 1 x 5454 (frond 3's stone, vine 5120) seeds 10,18,23,26,32,36,38; kid N ring 1 x 6196 seed 26; child N ring 1 x 6132 seed 15 (8 tries); kid N ring 2 x 7958 (run A, vine 6900) seed 22; x 9330 / 9337 / 9551 (run B, vine 8100) seeds 39 / 17 / 18,22; kid N ring 5 x 28491 (glide 2, vine 27750) seeds 8,15,22. TOUCH: kid N ring 1 x 5454 seeds 2,28,31,38, x 5459 seed 15; ring 2 x 7827 / 7926 / 7991 (run A) seeds 21 / 4 / 19, x 9127 / 9142 (run B) seeds 33 / 26; ring 5 x 26991 (glide 1) seed 17, x 30194 (glide 3's stone) seed 3; kid E ring 2 x 9531 (run B) seed 35. Each: "backed out by the climb at x V 3 times". The lead's ruling (6:31 PM), on the page evidence: the bot's thumb, not the level's data. | logs/castbots/misses-*, trace/kidN/ |
| The kid on Normal, on the page (the lead's 6:13 PM) | Frond 3's stone did NOT miss on the page: seeds 18, 10, 23, 36 upright and 18 sideways, no fall into ring 1's zone. Run B DID, seed 18 both shapes, once, then crossed next try. A crumbling ledge (110 px) is 97 css px upright, 79 sideways; the stone (160) 142 / 116. A run-B miss cost 8.0 s upright / 8.4 s sideways to stand at the run's mouth again (8.5 / 8.9 s to be on the run). What tells him why: the ledge he leaves breaks (its debris); nothing else. | trace/kidN/sheet-runB-s18-*.jpg |
| drawcheck 4-9 alone, both shapes | on 9afd896fd: "✓ 4-9 port", "✓ 4-9 land", "PASS (110 s)"; a note, shrunkOver2_5x 0.13 at spot 3 (x 35890), spireCtx.ts:145 (fails over 32) | logs/drawcheck/ |
| The frame pass | RED, the engine line's (the lead's branch 3). First pass (6:43-6:56 PM, the suite's two workers running throughout, both stages under the same load): upright 4-9 47.6 / 45.3 vs 4-3 26.8 / 28.2; sideways 4-9 35.4 / 32.4 vs 4-3 40.2 / 32.7 (passes); the look down's old 130.5 ms spike gone (max 74.3 / 41.9). QUIET PASS (the lead's order; 7:14-7:26 PM, both suites stopped, load 0.93 at the start), upright, work p95, 3 reps interleaved: 4-3 on 9b8f32205 23.1 / 26.3 / 22.7; 4-9 on 9b8f32205 38.2 / 35.3 / 34.9 (median 1.53x); 4-9 on DIRECT-49's 12-19 head 5299a4bc4 35.2 / 32.8 / 35.9 (median 1.52x). Frames over 50 ms: 4-9 head 8 / 3 / 3, fewer than 4-3's 16 / 49 / 11. Spots, head vs 12-19 head: 36.6/40.2, 37.8/38.8, 32.8/29.1, 37.1/38.3, look down 35.9/27.9 (max 42.1 vs 125), her ledge 29.2/23.0. So 4-9 was always over 1.2x upright on this box; the merges did not cause it. The CPU profile (shares): x 7500, 52.9% on the restore after Pokey's sprite (heroSprite.ts:404, where the spire's stamps, the falls and the backdrop are flushed), 33.5% an unmapped setTransform; x 35200, 61.1% unmapped setTransform, the panel's art 3.3%. | logs/prof/, logs/prof-quiet/ |
| The lines trace, four page plays (fresh vite each, outside the repo, lessons off, a fresh save) | adult N upright 201.8 s, adult N sideways 201.2 s, kid E upright 192.9 s, kid E sideways 192.4 s: "shrine", 0 lives lost, 0 page errors, 0 console errors, every line "ok" in order, none cut, "BAR PASS"; the door line on time on kid Easy (lag 50, both shapes). The panel 'spire.look' played in all four (play held at x 35099 for 5-6 s of wall time at one game time). Kid E upright's first try never reached the page (its vite could not take the port: failed-first-try/), re-run on its own port. | trace/logs-9afd896fd/ |
| Ring 4's gust cards | Fresh save (the four plays): TWO cards, the chime tip and the gust line (ruling B: the gust teach is kept on a save that never learned gusts). A save with gusts and chimes taught (PB_SEEN): kid E (Help) ONE card, "Chimes! Wind's coming." x 20324; adult N (Tips) none. Those two ran with lessons ON (my runner left out lessons=off): they read ring 4 only. | trace/taught/ |
| The respawn (the lead's 5:20 PM and 6:42 PM) | Every moved flag (14), both shapes, and 21050 / 22400 before the move: "max drift 0 px, end drift 0, max |vx| 0, max |windV| 0, grounded after 1 s true", 0 page errors. The still at 1.5 s shows the mouth: the frond stands' glow, the vine band, the chime post, and at the crumble / hop / glide flags the shelf's end right of him with the next ledge peeking round. | respawn/, respawn2/ |
| Stills, both shapes, the beats and every flag | stills/sheet-beats-*.jpg, sheet-flags-upright-*.jpg (before the move), sheet-named-*.jpg, and each still by name; 0 page errors | stills/ |
| The lock vs the base's code head 86afcd6a7 (--layouts 4) | on 9b8f32205: "lock: 99/102 stages unchanged"; moved: 4-9 (everything); 9-3 "collectibles, dress" (ENG-SPIRE3's own intended line); 4-7 "collectibles": the join's (DIRECT-47C: 4-7 moves the same on 69ad4d9d2 alone). The lead: ACCEPTED. | lock/ |

### The heavy layer, found by taking it away (the lead's 7:28 PM; logs/prof-layers/)
A throwaway worktree of 9b8f32205, never committed; one layer off at a time (tools/layer49.py, each diff as patch-<x>.txt, every patch
tsc-clean), a fresh vite each, the same 30 s upright walk twice, untouched runs at the start, middle and end (p95 34.5, 35.7 / 42.6, 33.9 /
32.3, 32.8: median 34.2; p50 median 29.5). 7.6 ms to lose: 1.2 x 23.1 (4-3's quiet median) = 27.7; 35.3 - 27.7 = 7.6 (the lead's corrected
sum; against the layer runs' own untouched 34.2 it is 6.5).
| layer off | p50 (2 runs) | p95 (2 runs) | p95 saved | share of 7.6 |
|---|---|---|---|---|
| (a) the wall's round stamps (a flat fill in their place) | 17.8, 18.5 | 22.5, 23.0 | 11.4 | 151% |
| (b) the ledges, near and far | 13.5, 13.0 | 31.3, 29.7 | 3.7 | 49% (p50 falls 16 ms: most frames, not the worst) |
| (c) the falls behind the spire | 29.5, 31.6 | 37.3, 40.1 | none | 0% |
| (d) the backdrop behind the tower | 21.9, 21.6 | 27.2, 26.3 | 7.4 | 98% |
| (e) everything through spireCtx (a setTransform per draw) | 28.0, 28.0 | 31.7, 31.7 | 2.5 | 33% |
| (f) the wall's shade strip and the crown | 24.9, 25.3 | 30.3, 30.7 | 3.7 | 49% |
One layer alone clears the bar ((a)), so no pair was run. Calls a frame, untouched, at x 7500 (tools/spirecount.mjs, counts only):
4-9 setTransform 183, drawImage 120; 4-3 setTransform 0, drawImage 41 (its x 7500 spot put him at its x 200; its walk: 0 and 59).
The CPU profile could not say this: it blames whoever flushes (52.9% on the restore after Pokey's sprite at x 7500).
The p50 line, not claimed and not dropped: 4-9's walk p50 is about 30 on the head and about 24 on the 12-19 head.

Rough, named plainly (the lead's calls are in brackets):
- The rock's flat cut under the foot: the spire ends square-cornered in mid air over the falls (x 318 and 1323 upright). [Does not ship: ENG-SPIREFOOT.]
- The look down: a walking player gets the panel (play holds), then walks on and never sees the view go down; it plays only if he keeps standing. [ENG-SPIREFOOT makes the view play with the panel.]
- The pillars: at phone size they read as the shelf going on; I see no stub.
- Sideways the spire is a narrow column (about 230 of 844 px); a crumbling ledge is 79 css px and the next one shows only as it comes round.
- The first still of each placed beat can show Pokey settling (the stills tool sets him down).

## Found, not mine (each sent to the lead)
- zones.test 4-7 "0 zones and 2 pieces laid, 3 asked": red on the base; fixed by the join (21/21 on 9b8f32205).
- The engine queue: a BEHAVIOUR check for dotTips.test:263 on the real engine (a waiting first-time zone line leaves its kind unmarked that frame; let through, it is marked; a gust-carded zone the same), to replace the source slice.
- The bots' queue: headless castBots and the real page DISAGREE at ring 1's frond 3 from the stone (x 5454): castBots' kid on Normal misses it on seeds 10,18,23,26,32,36,38 (fake) and 2,15,28,31,38 (touch); on the page the kid crossed it with no fall on seeds 18, 10, 23, 36 upright and 18 sideways (trace/kidN/).
- pagebot49 does not log story panels (it reads .dg-bub and .sp-text only): the panel's hold shows in its logs only as game time standing still. (My 7:10 PM message said the panel never triggered in the plays: WRONG, read in game time; corrected 7:15 PM.)
- The frame pass upright (Step 3).

## Learned
- Read the clock in the SAME step as the words: two of my message headers (5:36 PM, 6:20 PM) were typed and wrong; corrected to the lead.
- A suite reads the working tree: keep the edits in a side worktree and push from there (I did after 5:40 PM; it kept the suite's tree whole).
- `checkout --ours` on a conflicted file throws away the other side's CLEAN hunks too: resolve hunk by hunk (merge 3, caught by gustOnce).
- A plant that stays green proves nothing: check the test even reads that stage (4-6 is an ascent levels.test skips; 4-8 carried it).
- Game time stops while a panel holds: read a hold in wall time, not game time (my "no panel" was wrong for that reason).
- `*.log` is gitignored here: name logs .txt, or they vanish from the commit without a word. `git mv -k` skips untracked files silently.
- A frame bar needs a quiet box AND a control head measured in the same window; one pass under load said "the merges", the quiet one with
  the control said "always". Taking a layer away answers what a profiler cannot.
- On a round spire a flag 150 px before a move hides the move round the edge: 80-130 px is what shows (now a test line).
Lessons from my card applied: message the lead at each checkpoint and wait for GO before laying; an engine fault is reported, never
patched in the level (#794, water, dotTips, coverage, the frame red: each went to the lead and was laid only on his word, test files only).
