# ENG-MIDPLAY: the readers of Pokey's middle that decide play (REPORT)

**STATE (9:26 PM ET): items 1-6 done; two findings await the lead (3 and 4: pass drops, item 4's danger watch); every bar item run but (a), which covers 19 of the 88 touched stages (plus item 6's 4-5 and 4-9).**
Base 2b2428a60 (t-eng-w4mid; code 2ea813937), branch t-eng-midplay, code head **decb7bceb** (later commits: report and logs only).
The lead's rulings: 8-2 ACCEPTED (7:19 PM); items 5 and 6 ACCEPTED (7:41 PM); 8-6 RULED A (7:52 PM); 8-9 adult Easy, the same reader, read as covered by A (sent 8:02 PM, no reply). Findings 3 (5-9) and 4 (6-5), PASS drops, the same reader: awaiting the lead's ruling, sent 9:12 PM.

**NEXT STEP (the lead):**
1. Rule on finding 3 (5-9) and finding 4 (6-5): three runs go from pass to fail, every one from Dot's danger watch (item 4) by the
   one-reader replays (below); so do 8-6, 8-9 and 6-6's worse runs. My recommendation: hold item 4's inDanger line back (one line, and
   midPlay.test.ts's danger case) and give the danger watch's reach its own job with a design call (ahead only, or less behind).
2. (a) is not finished: the stages under "NOT RUN by this lane" below. ENG-MIDCAST ran the list from the back on decb7bceb: 10-10 back
   to 8-7 (22 stages), then 8-1 and 7-10 (its 9:21 PM message; its report has the results). The lists did NOT meet. Run by neither (they
   continue tomorrow, the lead 9:07 PM): 6-9 7-1 7-3 7-5 7-7 7-9 8-3 8-5 8-8 1-4 1-10 2-1 2-2 2-4 2-6 2-7 2-8 2-10 3-2 3-5 3-7 3-9 3-10
   4-1 4-2 4-6 4-10 5-1 5-2 5-3 5-4 5-5 5-6 5-7 5-8 5-10 6-1 6-2 6-3 6-7 6-8 6-10 7-2 7-6 7-8 (45). Same rule for each: a tier worse is traced with `tools/revert2.sh` and sent.
3. 4-9 (item 6's ground knots): run, identical base vs decb7bceb; its bots fail 0/40 on base too (inherited, below).
4. Lift the code commits (after the ruling on item 4's inDanger line) 42c6f04e6, 71d05dbba, 7dbeba09e, 1e71434f3, decb7bceb. Files: `src/game` engine, dotBehind, dotGuideWatch,
   protoStage (a comment), w4Kit, w4Play; tests midPlay (new), heroMidRead, chaseCamera, waitHelp, slitCue.
5. Nothing to recommit for the tier calibration (byte-identical); firstRun11's pick does not move.

## What changed (file:line on decb7bceb)
| Item | Where | Was | Now |
|---|---|---|---|
| 1 kick reach | `engine.ts:5074` somethingToKick | `cx = p.x + p.width / 2` (22 px ahead) | `heroMid(p)`; `cy = heroFeet(p) - p.height / 2` (the same point as before) |
| 2 heart-fall gap | `engine.ts:10305` heartFall | `cx = p.x + p.width / 2` | `heroMid(p)` |
| 3 tip band | `engine.ts:3762` | `feet = p.y + p.height` (48 px low) | `heroFeet(p)`; `protoStage.ts:95` StageHint.band's comment said "y + height" |
| 4 Dot's readers | `dotBehind.ts:18-19` thingBehind; `dotGuideWatch.ts:95` inDanger | `px` as his left edge / `px + pw / 2` | his back edge, `viewLeft` going right and `viewRight` going left; `viewMid` |
| 5 chase camera | `engine.ts:7784`, `:7790` | aim from `p.x + p.width / 2` | aim from `heroMid(p)`, plus `p.vx / RUN.follow` over the chase span |
| 6 "Not there!" cards | `w4Kit.ts` WAIT_OFF_LINE, WaitCue.down; `w4Play.ts` stepWait(.., on), slitDown | down when the piece is done | down the frame he is on the place |

Item 4 note: thingBehind's comment says "his body BEHIND_PX beyond it", and the brief named the left-travel line. Read through the view
helpers both lines change: going left he was judged past a thing 22 px late, going right 22 px EARLY (px is his middle, not his left
edge). Both now use his body's back edge. These are Dot's lines, but the bots read them too: firsttimer.ts keeps the page's tip queue
(GuideQueue, inDanger) to know when a tip is on screen, so items 4 and 6 can move bot runs (castBots below).

Item 5: how the framing meets all three of the lead's conditions (no option chosen past the brief: no backMin change, no loosened test).
- At a full run the eased camera trails its aim by what RUN.follow's ease trails a moving aim: 34 px at 285 px/s, upright. That trail
  is why the misread's 22 px mattered: read honestly, the view at a run showed 22 px less ahead, 0.93 s.
- Over the chase span the aim now LEADS by that trail (`p.vx / RUN.follow`), exactly as the widened swing's aim already does (`engine.ts:7897`).
  At a run his middle settles at the aim, held no nearer the edge behind than keepHeroX's HERO_KEEP 44 px (his whole body in).
- Measured (chaseCamera.test.ts, unchanged 1 s check, plus a new guard that his drawn body stays inside the view every frame of the run):

| Screen (px of world across) | base 2b2428a60: seen; his middle across; body in | head decb7bceb |
|---|---|---|
| Normal 390x844 (416) | 1.03 s; 13%; 13 px | 1.03 s; 14%; 13 px |
| Normal 412x915 (405) | **1.00 s**; 13%; 13 px | **1.03 s**; 14%; 13 px |
| Normal 844x390 (1169) | 1.03 s; 31%; 300 px | 1.03 s; 30%; 310 px |
| Normal 915x412 (1199) | 1.03 s; 31%; 310 px | 1.03 s; 30%; 320 px |
| Easy 390x844 / 412x915 | 1.07 / 1.03 s | 1.10 / 1.07 s |
| Easy 844x390 / 915x412 | 1.13 / 1.13 s | 1.13 / 1.13 s |
| narrow 360x800 (printed, not held) | 1.00 s | 1.03 s |
| narrow 320x782 (printed, not held) | 0.90 s | 0.90 s |

The same two files on base (logs/chase-base-2b2428a60.txt): chaseCamera all `ok`, and heroMidRead RED, naming the four lines this job
moved (engine.ts:3760, :5071, :7780, :10300 on base). The body guard (`bodyIn >= 0`) is green on base too: keepHeroX already kept his
body in while the misread aimed him 22 px too far back. The misread's harm was the 1 s it was quietly buying, not his body off screen.

On the page, 1-8's chase with a REAL run (the right key held, vx 268 at the shot, on the flat log 13881..14676),
`stills/cmp-chase18key-run-{upright,sideways}.jpg`:
- upright: his middle 62 px (base) -> 47 px (head) of 440 across, his back edge about 22 px in;
- sideways: 371 -> 351 px of 1199. The view shows 15 px (upright) and 20 px (sideways) more of the run ahead.
- The head upright frame caught him mid-blink (faded): the shot keeps him unhurtable, which blinks him. That is the shot, not the change.
- `cmp-chase18run-*` (a run pinned by the clock) is NOT evidence: the engine's own physics slowed his vx between frames, so the camera
  never saw a steady run. Kept and named, not used.

## Pictures, item 6 (the real page, 2x, Normal, upright 412x915 and sideways 915x412; `stills/`, base | head as `cmp-*`)
Each wait place shot twice on a fresh page: "off" (held still off the place until the "Not there!" card is on screen) and "on" (on the
place 1.3 s, the piece held just short of done: past the page's 1.5 s least read time from the card going up, inside its 3.4 s).
`reference/qa-reports/ENG-MIDPLAY/midplayshoot.mjs`; rows with the card state per shot in `logs/shoot-*.txt`.

| Place | off: card | on (head): card | on (base): card |
|---|---|---|---|
| 4-5 first net knot (2634 off, 2680 on) | UP, both shapes | gone, both shapes | gone (bumped by the knot's own line: "Hang still under the knot. I'll untie it.") |
| 4-9 first ground knot (7434 off, 7384 on) | UP, both shapes | gone, both shapes | gone (bumped: "Flick up to hop up or over.", +4 waiting) |
| 4-5 slit (8218 off, 8348 on) | UP, both shapes | gone, both shapes | **UP**: "Not there! Hang still here, by the tear." (`cmp-slit45-on-upright.jpg`) |

Polish check (looked at, 2x): on the place he stands or hangs on his ring, Dot beside him, no "Not there!" card in any head shot; the
line that follows is Dot's own (4-5: "Hang still under the knot. I'll untie it."). Upright at 4-5's first knot the knot's view puts him
44 px from the left edge with Dot half off it, on base and head alike (Found, not mine).

## Proof (CHECKED by ENG-MIDPLAY; logs on this branch, `reference/qa-reports/ENG-MIDPLAY/logs/`)
| Bar | Counts line | Log |
|---|---|---|
| toys, items 1-4 (`src/game/midPlay.test.ts`: kick reach, heart-fall gap, tip band, Dot's behind and danger; each just inside / just outside its reach, both sides of him, real engine) | base 2b2428a60 `# pass 0 # fail 5` EXIT 1; head `# pass 5 # fail 0` | toys-red-base-2b2428a60.txt, toys-head-wip.txt |
| toys, item 6 (8 new: waitHelp.test.ts rows 1, 1-timed, 3 x both settings; slitCue.test.ts x both settings) | base `# pass 2 # fail 8` (the 2 are the slit's existing far-knot tests the name filter also caught); head waitHelp `# pass 39 # fail 0`, slitCue `# pass 13 # fail 0` | waitcards-red-base-2b2428a60.txt, waitHelp-head-wip.txt, slitCue-head-wip.txt |
| item 5: chaseCamera.test.ts (1 s check unchanged; new body guard) + heroMidRead.test.ts (known list now empty) | head `# pass 7 # fail 0`; base `# pass 6 # fail 1` (heroMidRead names the 4 lines) | chase-head-lead.txt, chase-base-2b2428a60.txt |
| (b) 1-1 calibration, `tierBots.ts --stage 1-1 --tiers child,middle,expert --seeds 1-40 --setting both --calibrate` (BOTS.md's command) on decb7bceb | **byte-identical** to the committed calibration-main.jsonl (`cmp`): 0 of 200 runs moved, every check and pieceSeconds the same; nothing to recommit; firstRun11's pick cannot move | calibration-head-decb7bceb.jsonl, calcmp-committed-vs-head-decb7bceb.txt |
| (b) tierBots.test.ts whole on decb7bceb | `# pass 9 # fail 0` EXIT 0 | tierBots-test-head-decb7bceb.txt |
| (c) lock vs 2ea813937 (base 2b2428a60 has identical src and tools), `lockall.ts --layouts 16`, recorded on base, `--check` on decb7bceb | `lock: 102/102 stages unchanged`, EXIT 0 (3264 builds; the "gen2 gained verdicts and drops (not hashed)" line is the known one) | lockall-out-base-2b2428a60.txt, lockall-check-head-decb7bceb-vs-base-2b2428a60.txt |
| (c) generalitycheck on decb7bceb | `26 literals, 26 known` PASS EXIT 0 | generality-head-decb7bceb.txt |
| (c) tsc on decb7bceb | EXIT 0 | tsc-item5.txt |
| (d) every test file importing a changed file (engine, dotBehind, dotGuideWatch, w4Kit, w4Play, protoStage, heroPoint), plus chaseCamera, slitCue*, waitHelp*, midPlay, heroMidRead; one process each, on decb7bceb (tierBots.test run whole above) | 141 files, `# pass 982 # fail 0`, no file exited non-zero. Not run: files that reach engine.ts only through realPlay (the release's full set) | touched-tests-head-decb7bceb.txt |
| (e) drawcheck 1-8 and 4-3 alone (`DRAWCHECK_SCENARIOS=1-8,4-3`; every castBots run paused), both shapes, on decb7bceb | `✓` 1-8 port, 4-3 port, 1-8 land, 4-3 land; `played 4 of 4 asked`; PASS (96 s), EXIT 0 | drawcheck-1-8-4-3-head-decb7bceb.txt |
| (a) castBots seeds 1-40 both settings, base 2b2428a60 vs head | see the table below | cast/ |


## castBots (bar a): seeds 1-40, both settings, base 2b2428a60 vs head
The head is 71d05dbba (items 1-4) for every stage but 4-5 and 4-9 (decb7bceb): 71d05dbba..decb7bceb changes only the chase camera (only
1-8 has a chase span, and RealPlay doesn't run its camera there: `logs/chase-span-survey.txt`) and the World 4 wait cards (only 4-5 has
net knots and the slit, only 4-9 ground knots: `tools/w4survey.ts`), so the two heads play every other stage the same. Order: the
stages two or more readers touch first (`logs/stage-order.txt`, from the layout-1 survey `logs/survey-stages-layout1.txt`). Limit,
named: the survey read layout 1 on Normal; a stage with an animal, cage or boss only on other layouts or on Easy is not in the list.
The heart-fall list is the brief's (layout 1 lacks 8-9's).

| Stage | head | EXIT base/head | base vs head | what moved and why |
|---|---|---|---|---|
| 1-5 | 71d05dbba | EXIT 0/0 | 1 moved: expert N | expert N: +1 animal punched (50 -> 51); not traced (not worse) |
| 8-2 | 71d05dbba | EXIT 0/0 | 1 moved: child N | child N seed 5 worse: the heart-fall gap (item 2). ACCEPTED 7:19 PM |
| 8-6 | 71d05dbba | EXIT 0/0 | 4 moved: child N, expert N, middle E, middle N | child N seeds 9 (worse) and 29 (better), expert N seed 24, middle N seed 8: Dot's danger watch (item 4). RULED A 7:52 PM. middle E better (-1 hit), not traced |
| 8-9 | 71d05dbba | EXIT 0/0 | 5 moved: adult E, adult N, child N, expert N, kid N | adult E seed 4 worse: Dot's danger watch (item 4), ruling A. adult N, child N, kid N better; expert N same hits (boa/jaguar split); not traced. Normal 0/40 INHERITED |
| 1-1 | 71d05dbba | EXIT 0/0 | identical, all 9 lines |  |
| 1-2 | 71d05dbba | EXIT 0/0 | identical, all 9 lines |  |
| 1-3 | 71d05dbba | EXIT 0/0 | identical, all 9 lines |  |
| 1-6 | 71d05dbba | EXIT 0/0 | identical, all 9 lines |  |
| 1-7 | 71d05dbba | EXIT 0/0 | identical, all 9 lines |  |
| 1-8 | 71d05dbba | EXIT 0/0 | same counts, all 9 lines (order of a list only: child N, middle N) |  |
| 1-9 | 71d05dbba | EXIT 0/0 | 2 moved: child E, kid N | child E better (hits 88 -> 87); kid N the same 258 hits (boa 209 -> 210, eagle 51 -> 50); not traced (not worse) |
| 2-3 | 71d05dbba | EXIT 0/0 | identical, all 9 lines |  |
| 2-5 | 71d05dbba | EXIT 0/0 | identical, all 9 lines |  |
| 2-9 | 71d05dbba | EXIT 0/0 | same counts, all 9 lines (order of a list only: child E, middle E) |  |
| 3-1 | 71d05dbba | EXIT 0/0 | identical, all 9 lines |  |
| 5-9 | 71d05dbba | EXIT 0/0 | 4 moved: adult E, child E, expert N, kid N | FINDING 3: child E seed 35 and kid N seed 10 PASS -> FAIL, child E seeds 9 and 15 more hits: Dot's danger watch (item 4). Expert N, adult E better |
| 6-4 | 71d05dbba | EXIT 0/0 | 1 moved: child E | child E better (17 -> 16 hits); not traced |
| 6-5 | 71d05dbba | EXIT 0/0 | 3 moved: adult N, child N, middle E | FINDING 4: child N seed 30 PASS -> FAIL: Dot's danger watch (item 4). adult N +1 life (not traced); middle E better |
| 6-6 | 71d05dbba | EXIT 0/0 | 1 moved: child N (order of a list only: adult E, adult N, child E, expert N, kid N, middle E) | child N seed 17 worse (+1 life, +19 s; pass kept): Dot's danger watch (item 4). Every other line the same counts |
| 4-5 | decb7bceb | EXIT 0/0 | identical, all 9 lines |  |
| 4-9 | decb7bceb | EXIT 0/0 | identical, all 9 lines | every bot 0/40 on base too (shrine only after rescues): INHERITED |

NOT RUN by this lane (69): 6-9 7-1 7-3 7-5 7-7 7-9 8-3 8-5 8-8 1-4 1-10 2-1 2-2 2-4 2-6 2-7 2-8 2-10 3-2 3-5 3-7 3-9 3-10 4-1 4-2 4-6 4-10 5-1 5-2 5-3 5-4 5-5 5-6 5-7 5-8 5-10 6-1 6-2 6-3 6-7 6-8 6-10 7-2 7-6 7-8 7-10 8-1 8-7 8-10 9-1 9-2 9-3 9-4 9-5 9-6 9-7 9-8 9-9 9-10 10-1 10-2 10-3 10-4 10-5 10-6 10-7 10-8 10-9 10-10

## Moved stages, traced (bar a; the lead's rulings)
Every moved run was replayed on 71d05dbba with ONE reader at a time switched back to base's read (a scratch tree, nothing committed;
`tools/revert82.sh`, `revert1.sh`, `revert2.sh`): the reader whose switch-back gives base's row exactly is the cause.

**8-2, child Normal (the lead: ACCEPTED, 7:19 PM).** One seed moved: seed 5, 330.5 s / 4 lives / 1 hit -> 442.8 s / 8 lives / 0 hits, pass
both (summary: lives 376 -> 380, median 390 -> 395.9 s, PASS 37/40 both). Cause: the heart-fall gap (item 2). With heartFall's read
switched back, seed 5 replays base exactly; kick, band or danger switched back each still give 442.8 s / 8 lives (behind was
not replayed on 8-2: heartFall alone already gives base exactly)
(`logs/trace82/revert-*.txt`). The fall log (`trace82/heartfall-log-seed5-head.txt`): at t 215.7 s, and again at 257.6 s, he fell with his
true middle 17993, 177 px before the gap 18170..18644. Read 22 px ahead that was 155 px, inside the gap's 160: a heart on base, a life
on head; the run differs from there.

**8-6, Normal (the lead: RULED A, 7:52 PM).** Four runs moved, pass 40/40 everywhere (`trace86/diff-8-6-normal.txt`):
- child seed 9: 293.9 s, 0 lives, 3 hits (boa 3) -> 333.1 s, 2 lives, 9 hits (boa 10, pit 1)
- child seed 29: 291.3 s, 4 hits -> 292.8 s, 3 hits
- expert seed 24: 157 s, 2 hits -> 156 s, 3 hits (boa)
- middle seed 8: 187.2 s, 2 hits -> 186.4 s, 3 hits (boa)

Cause: Dot's danger watch (item 4, dotGuideWatch.ts inDanger), NOT the kick reach. With only inDanger switched back, all four replay
base exactly; kick, heartfall, band or behind switched back, all four stay head (`trace86/revert-8-6-cmp.txt`). The bots keep the page's
tip queue (firsttimer.ts:1112: no new tip while an animal is at hand) and heed its tips, so a tip that starts at another moment shifts
their timing by the boa. Flip log, child seed 9 on head (`trace86/dangerflip-log-child9-head.txt`, 44 flips): every one is a boa
190-212 px AHEAD of his true middle (e.g. the boa at 20506, 199 px ahead: 177 from the misread, 24 frames). Read 22 px ahead it was
"at hand" (DANGER.foeDx 190); now it is not, so a tip may start; one 168-190 px behind now counts. DANGER.foeDx is not moved;
nothing is re-tuned. The old misread leaned the watch 22 px ahead of him, the way he usually travels. Whether it should lean ahead on
purpose is a design question for later, not this job (the lead).

**8-9, adult Easy (the same reader as 8-6: ruling A covers it).** One run moved: seed 4, fails on both at a sealed door,
213.1 s, 3 hits (boa 2, jaguar 1) -> 212.1 s, 6 hits (jaguar 4, boa 2) (summary: hits 354 -> 357, PASS 7/40 both, lives and median
unchanged). Only inDanger switched back gives base exactly; kick, heartfall, band or behind switched back stay head
(`trace89/revert-8-9-cmp.txt`). Flip log (`trace89/dangerflip-log-adult-easy4-head.txt`, 150 flips): animals 199-208 px ahead (boa,
jaguar) now clear, 185-189 px behind now at hand. Better on 8-9: adult Normal (hits 606 -> 600, lives 104 -> 103), child Normal
(1029 -> 1026), kid Normal (722 -> 721); expert Normal the same 549 hits. INHERITED on 8-9: every Normal tier PASS 0/40 on base and head.

**FINDING 3: 5-9, PASS drops (the lead rules; awaiting the lead's ruling, sent 9:12 PM).** Five runs moved (`trace59/diff-5-9.txt`):
- child Easy seed 35: PASS -> FAIL (shrine 242.2 s, 1 hit -> sealed door 220 s, 11 hits)
- kid Normal seed 10: PASS -> FAIL (shrine 141.8 s, 1 hit -> sealed door 125.6 s, 5 hits)
- child Easy seed 9: 2 -> 8 hits; seed 15: 3 -> 12 hits, 0 -> 1 life (both still pass); kid Normal seed 7: 2 -> 1 hit (better)

(summary: child Easy PASS 36 -> 35/40, hits 129 -> 154; kid Normal PASS 20 -> 19/40, hits 138 -> 141; expert Normal hits 60 -> 59 and
adult Easy median 118.7 -> 117.9 s, better.) Cause: Dot's danger watch alone. With only inDanger switched back all five replay base
exactly, both flips pass again; kick, band or behind switched back, all five stay head (`trace59/revert-5-9-cmp.txt`). Flip log, child
Easy 35 on head (`trace59/dangerflip-log-child-easy35-head.txt`, 104 flips): 67 are spiders 168-190 px BEHIND his true middle now "at
hand" (e.g. the spider at 18998, 187 px behind; 209 from the misread), 37 spiders 190-212 px ahead now clear. Mostly the behind side:
a tip is held back while a spider sits just behind him, so tips start later and the bots, heeding them, end 2 of 80 runs at a sealed
door.

**FINDING 4: 6-5, a PASS drop (the lead rules; awaiting the lead's ruling, sent 9:21 PM).** child Normal PASS 4 -> 3/40: one run, seed 30, shrine 491.9 s, 13 lives
-> sealed door 360.6 s, 3 lives (`trace65/diff-6-5-child-normal.txt`; the summary's lives 113 -> 103 and hits 530 -> 520 are this run
ending earlier). Cause: Dot's danger watch alone: with only inDanger switched back seed 30 replays base exactly; kick, band or behind
switched back, it stays head (`trace65/revert-6-5-cmp.txt`). No flip log taken (time). Not traced: adult Normal lives 5 -> 6, hits
203 -> 205 (PASS 9/40 both); middle Easy better (137 -> 134 hits). 6-4: child Easy better (17 -> 16 hits), not traced.

**6-6, child Normal (worse, pass kept; the same reader).** One run, seed 17: 310 s, 0 lives, 1 hit -> 329.2 s, 1 life, 0 hits, shrine
both (summary: lives 54 -> 55, median 318.5 -> 321.6 s, PASS 26/40 both). Only inDanger switched back gives base exactly; kick, band or
behind switched back stay head (`trace66/revert-6-6-cmp.txt`). Every other 6-6 line has the same counts (list order only).

**1-5, expert Normal:** one more animal cleared by punch (50 -> 51; left 112 -> 111). Not traced (not worse; the lead: fine, named).

## Found, not mine
- Upright, a net knot's own view (4-5's first knot, on its spot) puts him 44 px from the left edge and Dot beside him half off the
  screen (camera x 2636 on base and head alike; `stills/knot45-on-*-upright.jpg`).
- 8-9 Normal: every tier fails 0/40 on base and head alike (inherited).
- 4-9: every bot fails 0/40 on base and head alike (inherited): they reach the shrine, but only after rescues (e.g. expert Normal:
  "shrine rescued" on 38 seeds, "time" on 2). Its first run under heavy load passed castBots' 30 min limit on both trees (EXIT 124,
  `cast/*-timedout1800.txt`); re-run with a 60 min limit: EXIT 0, identical.
- On the page the knots' "Not there!" cards are often bumped by the stage's other queued lines before he reaches the spot (4-9: "Flick
  up to hop up or over.", +4 waiting), so base and head can look alike on screen there; the engine now takes the card down either way.
- The tangle's ("Over here! Hang still right beside me.") and the frond's ("Stand still right here, by the frond.") cards are left to come
  down when the piece is done: their words still hold while he is on the place (w4Kit.ts WAIT_OFF_LINE). Say if they should go too.
- Stills that are NOT evidence, named: `cmp-chase18run-*` (a clock-pinned run: the engine slowed his vx, so the camera never saw a run).

## Learned
- A reader can decide play by a route the reader's own file doesn't show: Dot's danger watch (dotGuideWatch.ts) moved bot runs because
  firsttimer.ts copies the page's tip queue and the bots heed tips. To find which of several readers moved a run, replay it with ONE
  reader switched back at a time (tools/revert2.sh): the switch-back that gives base's row exactly is the cause, in minutes.
- castBots at par 2 on two trees plus other runs oversubscribes 4 cores (load 25): stages ran 5x slower and one hit the 30 min limit.
  Run at most two castBots trees at once and pause (SIGSTOP the loop, not the run) for drawcheck.

## Hours and cost
6:59 PM ET (start message) to 9:26 PM ET, about 2.5 h: past the 2 h budget, inside the 2 h 45 hard stop; the extra went to castBots and four traces (get_session: created 6:58 PM ET; it reports no cost figure).
