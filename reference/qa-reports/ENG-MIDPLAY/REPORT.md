# ENG-MIDPLAY: the readers of Pokey's middle that decide play (REPORT)

**STATE (draft, 7:22 PM ET): items 1-6 coded and pushed; bar (a) running; one finding sent to the lead (8-2 child Normal).**
Base 2b2428a60 (t-eng-w4mid; code 2ea813937), branch t-eng-midplay, code head decb7bceb.

**NEXT STEP:** (filled in at the end)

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


## Moved stages, traced (bar a; the lead's rulings)
Every moved run was replayed on 71d05dbba with ONE reader at a time switched back to base's read (a scratch tree, nothing committed;
`tools/revert1.sh`, `revert82.sh`): the reader whose switch-back gives base's row exactly is the cause.

**8-2, child Normal (the lead: ACCEPTED, 7:19 PM).** One seed moved: seed 5, 330.5 s / 4 lives / 1 hit -> 442.8 s / 8 lives / 0 hits, pass
both (summary: lives 376 -> 380, median 390 -> 395.9 s, PASS 37/40 both). Cause: the heart-fall gap (item 2). With heartFall's read
switched back, seed 5 replays base exactly; kick, band or danger switched back each still give 442.8 s / 8 lives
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

**1-5, expert Normal:** one more animal cleared by punch (50 -> 51; left 112 -> 111). Not traced (not worse; the lead: fine, named).

## Found, not mine
- Upright, a net knot's own view (4-5's first knot, on its spot) puts him 44 px from the left edge and Dot beside him half off the
  screen (camera x 2636 on base and head alike; stills knot45-on-*-upright).

## Learned

## Hours and cost
