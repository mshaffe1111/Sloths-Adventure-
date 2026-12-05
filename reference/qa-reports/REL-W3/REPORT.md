# REL-W3: one line = 3-1's release line + t-ready-31 + direct 3-2 + the stump fix (branch t-w3)

## EXACT NEXT STEP (stamped Fri Dec  4 18:27:58 EST 2026 by `TZ=America/New_York date`)
WAITING for the lead's word on step 5 (six shards, a frozen worktree) on t-w3 code head **7b07986ea** (pushed; logs on top). The lead
builds the link from 7b07986ea in his own container. 7b07986ea = 1f735659f (81463da0d + t-tape31) + the sky fix (origin/t-eng-sky e086cf654,
code 1f4ad055c; the lead's 6:27 PM GO): 0 conflicts; tsc EXIT 0; veilVignette 6/6; weatherDrift 4/4; `DRAWCHECK_SCENARIOS=3-1,3-1-sky`
PASS with ALL FOUR played (32-33 counted frames each, 196 platforms = seed 9): 3-1-sky sideways 6.74 (was 7.74), upright 7.09; 3-1
sideways 5.67, upright 6.17 (logs/sky-*-7b07986ea*.txt). Open: the reds named below (engine-line lane), the drawcheck gate defect.

## Step 2: the reds of the landed line, named (the lead's 4:24 PM GO; no test edited; logs/reds/)
| file | red | label | proof |
|---|---|---|---|
| standIn31 | 0/2 with the old stand-in | LIST: fixed by the re-pick (2/2 on 81463da0d) | land-standIn31-*.txt |
| libstage | test 3 'clean on both = listed' | INHERITED by the landing: red on 56831c3f2 and on 3cd147ebc (old list), extras 2 3 5 6 10 12; libstage's 'clean' (verdicts) lacks the list search's finish probe + quiet line | libstage-*.txt |
| libstage | test 2 (old list only: seed 1's beats) | LIST: fixed by the new list | libstage-3cd147ebc-oldlist.txt |
| w3Sig31 | test 4 PLANTED (signature 4 vs 5) | THORN 34861eb7c: green on 56831c3f2, red on 34861eb7c alone | w3Sig31-*.txt |
| w3Sig31t | test 4 PLANTED (slots 8 vs 10) | THORN 34861eb7c: green on 56831c3f2, red on 34861eb7c alone | w3Sig31t-*.txt |
| w3Tower | tests 4, 5 (w3-root-down laid by no roll) | INHERITED: red on 56831c3f2 and on 34861eb7c alone, the same text | w3Tower-*.txt |
| finishProbe | test 3 (seed 7, planted kit: expected 1 refusal, got 0) | THORN 8ff568bf on the dropair base: 7/7 on b14816cd2; red from 8ff568bf on; on 8b9b7279a, 49e81fbf2, caeaa4324 the whole file fails at setup (hazard.untaught), so the base alone masks it | finishProbe-*.txt, tape31-finishProbe-1f735659f.txt |

## drawcheck 3-1-sky sideways: what tips it (logs/drawcheck-bisect/README.txt)
On 3cd147ebc (the old list, seed 7) one piece out at a time, 3-1-sky alone, layout matched (204 platforms, the same 4 spots):
minus the stump fix 7.46 PASS (upright 7.18); minus direct-32 7.54 (7.26); with all 7.54 (7.27). New site protoArt.ts:1034
drawPerchArt +0.087 per frame. Minus t-ready-31: NOT A RESULT (t-ready-31 brought the harness sky scenario: 0 played, PASS printed).
The bisect along the line was CUT: before thorn 3-1 Normal has no clean seed, so the page runs the 24-seed walk.
**Gate defect, CHECKED:** `DRAWCHECK_SCENARIOS=9-9-nosuch` prints PASS, EXIT 0 (logs/drawcheck-unknown-scenario-3cd147ebc.txt).

## Landing and the link (the lead's 4:24 PM GO)
| check | result | log (logs/) |
|---|---|---|
| merge origin/t-eng-thorn e8e02d2c3 (code 34861eb7c + test 86967f1c5 + reports) | 3cd147ebc, 0 conflicts; `git diff bc43db166 3cd147ebc -- src tools` = w3ThornGaps31.test.ts only, so the scratch list check holds | |
| the list 781f2dd8 + pickStandIn.mts on t-w3 itself | 81463da0d: seed 7, list index 1; standIn31.ts byte-identical to the scratch re-pick; tsc EXIT 0; standIn31 2/2 EXIT 0 | land-*.txt |
| vite build / chunkcheck / build.py / smoke | EXIT 0 / PASS / 417 files (limit 480) EXIT 0 / OK | link-*-81463da0d.txt |
| stills (stills.mjs, BUSY_MS 300000) | 3-2 N/E, 3-1 E, **3-1 N all start**: 0 page errors, 0 console errors, 0 non-200; first still 10/10/17/18 s UNDER LOAD (not timings). Opened all 8: 3-1 Pokey at the grotto mouth, HUD whole; 3-2 the crystal cave, Dot's line | link-stills-81463da0d.txt, stills/link-81463da0d/ |
| `DRAWCHECK_SCENARIOS=3-1,3-1-sky` | **FAIL**: 3-1-sky sideways drawImageScreens 7.74 at spot 3 (x 640, the exit floor) > 7.5; the rest pass. Same code + OLD list (3cd147ebc, seed 7): 7.54, FAIL. ENG-THORN's 34861eb7c alone (same old list): PASS. Spots fixed, clock fake (limits.json): not load | link-drawcheck-3-1-*.txt |
| firstframe vs a15fc4993 (quiet box, load 1.2; interleaved, 2 rounds; Skip tap to STEADY) | 3-1 Normal 7.7 / 6.6 s vs 6.6 / 7.8 s; 3-1 Easy 8.0 / 8.0 s vs 7.4 / 8.0 s; 0 page errors; no slower than Matt's link | firstframe-81463da0d-vs-a15fc4993.txt |
| merge origin/t-tape31 8c153b4ee (the lead's 5:14 PM word) | 1f735659f, 0 conflicts, src unchanged; tsc EXIT 0; tapeTrack 4/4; finishProbe 6/7 (test 3: THORN, below) | tape31-*.txt |

drawcheck opens `?layout=1` (tools/perf/run.mjs:83) = layout variant 2 (stageGenerator.ts:2819 adds 1) = the list's index 2
(seedList.ts:220): seed 7 on the old list, seed 9 on the new.

## 3-1's list on scratch bc43db166 (the lead's GO, 2:39 PM ET)
| check | result | log (logs/) |
|---|---|---|
| fill (`--merge --in-order`, 4 parts, then `--combine` in the order file's order) | 69 old + 31 fresh = 100 of 100; fresh refusals 25 (13 'the first climb-down is not an introduce', 12 'no way to the exit'); parts 456-558 s each | list31-fill-part*-, list31-fill-combine-, list31-fill-order100.json |
| tsc | EXIT 0 (list; again with the stand-in) | list31-fill-tsc-bc43db166.txt, list31-fill-tsc-repick-bc43db166.txt |
| `seedlist 3-1 --check` | PASS: 100 of 100 clean on both settings, finish probe refused 0 (1163 s), verdicts refuse 0, EXIT 0 | list31-fill-check-bc43db166.txt |
| 22 test files (w3 list tests) | 17 green; 5 red: standIn31 0/2, libstage 3/4, w3Sig31 3/4, w3Sig31t 4/5, w3Tower 11/13 | list31-fill-tests-bc43db166/ |
| stand-in re-pick (KIT-W3a's pickStandIn.mts, as dd6455a52 did; paths pointed at the scratch tree) | seed 7, list index 1 (seed 4, index 0, is now a reroll); standIn31 2/2 EXIT 0 | list31-fill-standIn31-repick*.{txt,diff} |

The reds: named in the step-2 table above.

## The line (each merge pushed; never rebased, never force-pushed)
| step | head | what | CHECKED |
|---|---|---|---|
| base | 8b9b7279a | origin/t-eng-dropair (= release-0.10.6 + the world scope + the jump-down fix) | |
| 1 | 36c138bd9 | merge origin/t-ready-31 b14816cd2: 0 conflicts | tsc EXIT 0 |
| 2 | 37ec4d761 | merge origin/t-direct-32 a15fc4993: ONE conflict, src/game/gen2/listed.ts's import line: ours added `import type { W3Decor }` (withStartDecor), theirs added `kitLib32`; kept both. Every other hunk (KITS/WORLD 'w3-32') merged by itself | tsc EXIT 0; 3-2's test `# tests 22 # pass 22 # fail 0` EXIT 0 (logs/step2-directLevel32-37ec4d761.txt, a clean worktree at 37ec4d761); the affected list (29 files, run in that worktree): CUT at 12:44 PM ET by the lead's 12:43 ruling; 28 ok, 0 not ok before the cut (artDress 7, ciTests 4, dotTips 13, easeIn 3); its last files sat 22 min in 3-1 Normal's seed walk (logs/step2-affected28-37ec4d761-CUT.txt): NOT a result for the other 25 files |
| 3 | 49e81fbf2 | the stump fix, t-eng-perch-e code 6b0455673 (R-165.687), by the lead's ruling A (12:25 PM ET) | below |

**Step 2's affected list:** DIRECT-32's `affected-tests-final-head.txt` is TAP output with no file names. I mapped its 344 test titles back to
their files (`affected-files-d32.txt`): 29 files (a superset of the 28; rollGuard and puzzleGateWall found by their template titles).

**Step 3, how it landed (not the branch: its 321 report files stay out).** Code: the 8 files of `git diff 1451a3bfa 6b0455673`
(protoArt.ts, inventory.ts, catalog_master.py, climbTop/perchVine/perchBody/perchFooting/catalogMerge tests) applied 3-way, clean
(`tools/code.patch`); protoArt.ts = the fix + t-w3's own 8 cap lines, CHECKED by diff. Catalog: a cell-level 3-way of CATALOG-MASTER.csv
(base 1451a3bfa; ours changed 0 cells and added 9 rows, w3-cap and w3-trunktop; theirs changed 9 cells + the meets column; overlap 0):
carry-picks.py, then the 4 cells it drops (`tools/threeway-cells.py`), then `catalog_master.py --emit`.
**THE RECIPE IN ENG-PERCH-e's REPORT STEP 3 DROPS CELLS: do not use it again as written.** carry-picks.py carries only `meets` and the
"lead's pick" scales; it loses ENG-PERCH-b's ruling-a walk spans (props-atlas#perch walk_x1 149 and footing text; game/kits/w8#perch
walk_x1 169 and footing text), so W1's and W8's stumps would ship on the OLD spans (426, 348). ENG-PERCH-e's own trial merge lost them too
(its w1/w8 JSONs "0 lines vs t-kit-w3a"). A merge of the master is a cell-level 3-way against the fix's base, never "ours + picks".
Proofs on 49e81fbf2:
- (1) w1.json, w8.json, feet.json perch rows = t-eng-perch-e's (walk_x1 149 / 169, meets 'front'); feet.json byte-identical; the inventory is
  the fix's rows + t-w3's 9 W3 rows, row for row (logs/step3-perchrows-proof.txt).
- (2) the fix's tests, each alone: climbTop 1/1, perchVine 1/1, perchBody 2/2, perchFooting 1/1, catalogMerge 1/1, all EXIT 0
  (logs/step3-49e81fbf2-*.txt); inventory 10/10 and tsc EXIT 0 on the identical tree (logs/step3-A-*.txt). They pass on the recipe-only data
  too (logs/step3-B-*.txt): no test holds the walk span.
- (3) W1: 1-4 layout 1 piece 30 on a dev build of 49e81fbf2, Pokey settled by physics: grounded, his feet on the piece top 5891, frame 291 5849
  260x216, k 0.586, feet x 327 inside the walk span 292..378, the same numbers as ENG-PERCH-e's accepted still
  (stills/stump-w1-1-4-L1-p30-{up,side}.png, 390x844 and 844x390; logs/step3-stump-w1-*.txt EXIT 0). Opened: he stands on the stump's
  top, no ghost vine, no block behind him. W8: no still is possible: no World 8 stage draws a stump. ENG-PERCH-a's scan (its draw-rule model; my copy limited to World 8, the
  new spans, `tools/perchscan-w8.mts`) on 49e81fbf2: 8-1..8-10, 16 layouts, both settings: **0 perch rows, 0 thin rows**, EXIT 0
  (logs/step3-perchscan-w8-49e81fbf2.txt; World 8's fungus and roost pieces go to their own painters, protoArt.ts's branch loop). W8's row
  is held by perchVine.test.ts (it replays W8's bake), green above.

## Step 4: the build for Matt's link (head 49e81fbf2)
| check | result | log (logs/) |
|---|---|---|
| `BASE_PATH=/Sloths-Adventure-/ npx vite build` | EXIT 0 | step4-vitebuild-49e81fbf2.txt |
| chunkcheck | `chunkcheck: PASS` EXIT 0 | step4-chunkcheck-49e81fbf2.txt |
| `build.py "3-1 newest + direct 3-2 + stump fix"` | 417 files (limit 480, 63 free; largest 10.5 MB); holds main's last release d64312fb2; EXIT 0. No dist-published in this container: filesmap.json lists all 416 files, removes none | step4-testlink-build-49e81fbf2.txt |
| `node tools/testlink/smoke.mjs` | `smoke: OK` (title, 1-1, 2-5: 0 problems) EXIT 0 | step4-smoke-49e81fbf2.txt |
| 3-2 Normal, 390x844 | starts: 0 page errors, 0 console errors, 0 non-200; first frame 9 s after load began (8 s of it the script's own waits) | step4-control-firstframe-49e81fbf2.txt |
| 3-2 Easy | starts: 0 / 0 / 0; 9 s | same |
| 3-1 Easy | starts: 0 / 0 / 0; 14 s (1-1 Normal, the control: 14 s) | same |
| **3-1 Normal** | **DOES NOT START.** The page never answers: no first frame in 302 s (the fixed script, alone on a quiet box, 12:55-1:00 PM ET: a screenshot every ~50 s from 52 s, each refused), 0 page errors and 0 console errors in those 5 minutes, so the throw was not seen; stopped at the lead's 5-minute cap. The first (uncapped) visit: the renderer at 100% CPU for 10+ min, no frame, no error, killed | step4-31normal-49e81fbf2.txt; step4-stills-49e81fbf2-CUT-31normal-busy.txt |

Stills (stills/, opened by me): 3-2 Normal and Easy: Pokey on the crystal cave's floor, a glowing petal ahead, the HUD whole; 3-1 Easy:
Pokey at the dark grotto mouth (3-1's still-dark start), waving in the second. Nothing rough seen at this size.
**The cause, CHECKED by reading the code:** the game builds a gen2 stage on the phone through provenGen2Stage (gen2/pipeline.ts:5240-5257):
up to PROVEN.walk = 24 seed builds, then it throws 'no seed of 24 ... builds cleanly'. On this line no 3-1 Normal seed builds cleanly
(ENG-DROP-a: 'hazard.untaught (normal): a hurt drop at x 588..678'; ENG-THORN's lane), so the page's main thread runs all 24 builds.
**The lead's ruling (12:43 PM ET): this build does NOT go on Matt's link** (his link, from a15fc4993, starts 3-1 Normal).

## Start time vs Matt's current link (the lead's ask, 1:02 PM ET; `firstframe.mjs`, logs/firstframe-t-w3-vs-a15fc4993.txt)
Playable = the first moment the page holds 20+ frames a second; 390x844, fresh save, interleaved, 2 runs each; 1-1 and 3-1 open on a story
card (timed from the Skip tap), 3-2 has none (timed from navigation start). a15fc4993's link built the same way (build.py, EXIT 0, 417 files).
| stage | t-w3 49e81fbf2 | a15fc4993 (Matt's link) |
|---|---|---|
| 1-1 Normal | 5.8 / 5.0 s | 5.4 / 5.2 s |
| 3-2 Normal | 4.6 / 4.2 s | 4.4 / 4.6 s |
| 3-2 Easy | 4.3 / 4.0 s | 4.2 / 3.9 s |
| 3-1 Easy | 9.8 / 8.4 s | 9.7 / 9.9 s |
| 3-1 Normal | NO stage frame in 62 s (x2) | 8.0 / 9.3 s |
No slower except 3-1 Normal. 3-1 is the slowest start on both (~9 s after the tap on this container). The first run of this tool timed the
story card's canvas, not the stage (logs/firstframe-INVALID-story-card-timed.txt): not a result.

## Step 5: the whole suite on 7b07986ea (the lead's 6:29 PM GO; frozen worktree /home/user/wt-s5; deploy.yml's test job verbatim, 740 files)
| shard | result | log |
|---|---|---|
| 1 | 683 tests, 681 pass, 1 fail, 1 todo; EXIT 1 end Fri Dec  4 19:13:51 EST 2026 | logs/step5-7b07986ea/shard-1.txt |
| 2 | 821 tests, 816 pass, 5 fail, 0 todo; EXIT 1 end Fri Dec  4 19:05:20 EST 2026 | logs/step5-7b07986ea/shard-2.txt |
| 3 | 921 tests, 919 pass, 2 fail, 0 todo; EXIT 1 end Fri Dec  4 19:11:01 EST 2026 | logs/step5-7b07986ea/shard-3.txt |
| 4 | 809 tests, 809 pass, 0 fail, 0 todo; EXIT 0 end Fri Dec  4 20:12:42 EST 2026 | logs/step5-7b07986ea/shard-4.txt |
| 5 | **CUT** NO TOTALS (cut): 211 ok, 0 not ok reported before the cut | logs/step5-7b07986ea/shard-5.txt |
| 6 | **CUT** NO TOTALS (cut): 185 ok, 0 not ok reported before the cut | logs/step5-7b07986ea/shard-6.txt |

Every red, labelled (no test edited; labels/ holds each run):
| shard | test (file:line) | name | label |
|---|---|---|---|
| 1 | src/game/gen2/worlds/w3Sig31.test.ts:133:1 | PLANTED: box s's two bricks dropped from 3-1's pool -> neither is laid, and the signature goes short without t | THORN 34861eb7c: green on 56831c3f2, red from 34861eb7c on (also red on the kit line 0721eec5e on 12-03, row 12) |
| 2 | src/game/gen2/worlds/w3Sig31t.test.ts:138:1 | PLANTED: box t's two bricks dropped from 3-1's pool -> neither is laid, and the signature goes 2 slots MORE sh | THORN 34861eb7c: green on 56831c3f2, red from 34861eb7c on (also 12-03 row 12) |
| 2 | src/game/gen2/worlds/w3Teach32.test.ts:38:1 | on every roll of 3-2's real row, both settings, every W3_TEACH32 line is laid on a tip socket, said as TEACH,  | DIRECT-32 LINE, known: READY-32 §4 D1 (teach.still) + E3 R-165.638 (top-up ocelot in the glow window); red on b99d45439 and a15fc4993 |
| 2 | src/game/stageQuality.test.ts:85:1 | stages grow from about two and a quarter minutes in World 1 to about four in World 10, and none runs past five | KIT LINE, known 12-03 row 13 (World 4 shorter than World 3, old-builder stages) |
| 2 | src/game/stageQuality.test.ts:180:1 | some forks run the other way round: a quick hollow below, the scenic high lane the long way | KIT LINE, known 12-03 row 14 (forks the ordinary way round) |
| 2 | src/game/zones.test.ts:76:1 | every ordinary World 3 to 10 stage has its zones, and Worlds 1 and 2 have none | KIT LINE, NEW row: first bad 771cfa5ca (KIT-W3a-ak step 7, 3-1 into the listed STAGE_TABLE; 'WIP, NOT green'), merged by c4ba6c442; green on d64312fb2 |
| 3 | src/game/stageSheets.test.ts:24:1 | every hand-built World 3 stage gets the World 3 props and kit; 3-3 its cats too | KIT LINE, known 12-03 row 15 (w3-caps on 3-3) |
| 3 | src/game/stageSheets.test.ts:48:1 | a boss lair and a generated stage get only what they draw | KIT LINE, known 12-03 row 15 (3-1 with hand off gets w3-props) |
| 5 | src/game/gen2/dark.test.ts:481:1 | a RUN off an edge with its OWN dark stop is judged too: Normal roll 22's run off piece 106's left end (699, 56 | t-w3's BASE (dropair), NEW row: first bad 519b26859 (World 3's flown scope 'normal-w3'); green on 0721eec5e, 498acd501, b14816cd2; sent to ENG-REDS (from shard-5-CUT-2h.txt) |
| 5 | src/game/gen2/sporeBots.test.ts:71:1 | the puff's light: put at the rim with the puff dark, the bot stands until it has been lit 1 s, drops, and land | KIT LINE, known 12-03 row 6 (the draft's roll 1 dark drop at (846, 927)) (from shard-5-CUT-2h.txt) |
| 5 | src/game/gen2/sporeBots.test.ts:82:1 | put at the rim as the puff's window is closing (lit 2.8 s, 0.4 s left: less than the way down): he does not dr | KIT LINE, known 12-03 row 6 (the draft's roll 1 dark drop at (846, 927)) (from shard-5-CUT-2h.txt) |
| 5 | src/game/gen2/sporeBots.test.ts:90:1 | PLANT the puff's light off: the bot waits at the rim forever (RED), and darkGaps names the rim (RED) | KIT LINE, known 12-03 row 6 (the draft's roll 1 dark drop at (846, 927)) (from shard-5-CUT-2h.txt) |
| 5 | src/game/gen2/sporeBots.test.ts:96:1 | the laid row's verdicts: darkGaps keeps the puff's 3.2 s window; the light off, it names the rim; no warn, lev | KIT LINE, known 12-03 row 6 (the draft's roll 1 dark drop at (846, 927)) (from shard-5-CUT-2h.txt) |
| 5 | src/game/gen2/sporeBots.test.ts:113:1 | the bot's wait for a clocked light REMOVED (noGlowWait, rule 21's plant): put at the rim with the puff dark, h | KIT LINE, known 12-03 row 6 (the draft's roll 1 dark drop at (846, 927)) (from shard-5-CUT-2h.txt) |
| 5 | src/game/gen2/sporeBots.test.ts:125:1 | flown (3-1.md 'A drop on a puff's light'): from a stand 30 px from the rim, a press that sees the landing lit  | KIT LINE, known 12-03 row 6 (the draft's roll 1 dark drop at (846, 927)) (from shard-5-CUT-2h.txt) |
| 5 | src/game/gen2/sporeBots.test.ts:157:1 | the brick lays it: the recipe is zones.ts's data (SPORE, 3-1's beat), and the glowworms' dark the brick lays o | KIT LINE, known 12-03 row 6 (the draft's roll 1 dark drop at (846, 927)) (from shard-5-CUT-2h.txt) |
| 5 | src/game/gen2/towerWallOn.test.ts:35:3 | going down, an end no catch fits under, 146 px from the right side, runs on into that wall (R-165.668, the kit | THORN 34861eb7c, NEW: green on b14816cd2 and 56831c3f2, red on 3cd147ebc (old list) and 81463da0d (from shard-5-CUT-2h.txt) |
| 5 | src/game/gen2/towerWallOn.test.ts:35:3 | going down, an end no catch fits under, 146 px from the left (mirrored) side, runs on into that wall (R-165.66 | THORN 34861eb7c, NEW: green on b14816cd2 and 56831c3f2, red on 3cd147ebc (old list) and 81463da0d (from shard-5-CUT-2h.txt) |
| 5 | src/game/gen2/worlds/w1Arc19.test.ts:191:1 | R-165.312: raw seed 1 keeps the roost boa on its roost (flag placer) # TODO R-165.312: the flag placer, an eng | TODO (counts in no fail total): R-165.312, the flag placer (from shard-5-CUT-2h.txt) |

Also named today, outside this suite's globs (tools/): libstage test 3 INHERITED (libstage's clean vs the list search); finishProbe
test 3 THORN 8ff568bf on the dropair base (step 2 table above).

## Not mine, named
- 3-1 Normal's seed walk (ENG-THORN, ENG-ROUTE-a): see step 4.

## Slips (mine)
- 1:50 and 2:03 PM ET: told the lead every 3-1 refusal on 8ff568bf and t-w3 was 'no way to the exit', reading seedlist's count line, which
  labels EVERY finish-probe refusal that way (the probe also refuses by 'the first climb-down is not an introduce'). Corrected at 2:38 PM;
  the runs that logged reasons (b14816cd2, bc43db166) used a scratch copy of seedlist.ts that prints each refusal.
- Started step 3's edits in the tree while step 2's tests ran on it: that run was CUT (logs/*-CUT-mixed-tree.txt) and re-run in a clean
  worktree. Every run since is in a worktree or on a tree nothing edits.
- 4:39 PM: listed a drawcheck bisect along t-w3's line (36c138bd9, 37ec4d761, 49e81fbf2) without checking that 3-1 Normal builds
  there; step 4 had shown it does not before ENG-THORN's fix, so the page ran the 24-seed walk and the first step hung 10 min (CUT,
  logs/drawcheck-bisect/). Replaced at 5:02 PM by one-piece-out runs on 3cd147ebc, where the stage builds.
- 4:33 PM: told the lead drawcheck's layout=1 is 'the list's first seed' (seeds 1 vs 4) from a header comment, without reading the
  +1 in rollLayoutVariant; corrected at about 4:35 PM (index 2: seeds 7 vs 9), CHECKED by reading the code and printing both lists.
- My 12:38 PM message to the lead was stamped "12:50 PM": a typed time, not `date`'s. Again at 4:21 PM: a message stamped "4:22 PM"
  from a `date` read 3 minutes earlier, not one read just before sending (send_later's clock: 4:21:55 PM after it went).
- stills.mjs's first skip check counted a skip button's isVisible() ANSWER as "visible", so every visit clicked a missing button 4 times
  (up to 90 s); the first table's "first still at 81-100 s" were that, not the game. Fixed (the value is read); every row above is from the
  fixed script (logs/step4-control-firstframe-49e81fbf2-SCRIPTBUG.txt shows 1-1 at 81 s under the bug, 14 s after the fix).
