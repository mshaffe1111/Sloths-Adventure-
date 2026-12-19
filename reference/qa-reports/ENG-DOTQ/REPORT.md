# ENG-DOTQ: the level's NEW line goes first (Dot's queue), and the kit's line about a thing waits behind the level's line naming it

**LEFT at the stop (1:52 PM):** gen2/darkBots.test.ts (touched: it imports engine.ts) still running alone, 35+ min; the other 116 files of the
touched + queue set are in (873/875, the 2 inherited). If it finishes, its result goes at the end of logs/qset-head-ec1c74a37.txt.

Engine lane. Brief: reference/handoffs/briefs-1219/eng-dotq.txt (ccr-30301e37-pzupmq 9ee472b93). Start **11:44 AM ET** (date).
Base **60e9d8e5a** (release-0.10.15, REL-45 M3). Branch **t-eng-dotq**. Code head **ec1c74a37**; report and logs after it.
Every row below was CHECKED by me (ENG-DOTQ) with its log, unless it says REPORTED.

## The rule (the lead's GO 11:50 AM; F1/F2 rulings 12:19 PM; repeats 12:52 PM and 1:09 PM)

THE LEVEL'S NEW LINE GOES FIRST. A line the level lays (ownLine: laid, its teach, its warn) not yet heard this stage (ownFirst) is said
at its place. Still ahead of it: a must or a warning (they cut in at once; the level's line comes back after, in full), a first-time
hazard lesson up inside its 1.5 s minimum, Pokey in danger, the stage-start goal card. Nothing else.
- F1 (blink floor): a FIRST showing that has LANDED keeps the screen 0.5 s before the level's line comes in; one not yet landed is cut at
  once. A REPEAT (Showing.rep) yields at once (QUEUE4's rule, 4b/4c as written), and a repeat does not START while a laid line it would
  yield to is due within Dot's flight + the blink floor of his walk ahead (12:52 PM; the window 1:09 PM: repeatHoldPx, derived from
  GUIDE.flyMs 600 + GUIDE.blinkMs 500, so 1.1 s).
- F2 ((c), the lead's words): a kit line about a THING that a level's laid line ahead names (known place, within 600 px ahead) does not
  start; it waits behind the laid line and is dropped as taught once the laid line shows. A kit line SHOWN before he comes near the
  laid line stays as it was (then the laid line is the repeat, the 12-17 ruling).

## What changed (file:line on ec1c74a37)

dotGuide.ts (GuideQueue):
- :637 `ownFirst`: a waiting line of the level's own not yet heard (never started this stage by key or words, or coming back to be read in full).
- :570-608 `ownCutIn`: the level's new line comes in AT ONCE over a general card (kit tip, lesson, goal line, aside, help tip), seen or not
  (was, ENG-DQ 12-10: only after that card's 1.5 s minimum; at once over a repeat or a card not landed, QUEUE4). The goal line waiting holds
  the level's other lines but not its new one (:587). A FIRST showing that has landed keeps GUIDE.blinkMs (:591, F1; a repeat yields at
  once). A card cut before it has EVER had its minimum time comes back once, right after (:608; `shownMin` :629, `markShown` :632).
- :782 `best`: the goal line goes first among the waiting lines, but not before the level's new line.
- :550 `cutsIn`: no general line cuts in while the level's new line waits (it would be cut as it went up: wantLines job 6's move tip was, and
  lost); :555 the goal line does not cut in over the level's new line before that line's whole reading time, nor while it waits.
- :388 `heldBack` + :332 `TickEnv.laidAhead` (F2 in the queue): a general line whose thing a laid line names within 600 px ahead neither starts
  nor cuts in (:686 push's cut-in, :890 tick's).
- :1034 `mayStart` + :335 `TickEnv.laidSoon` (12:52 PM): a repeat of a general line does not start with a laid line due within
  `repeatHoldPx` (:350, 1:09 PM: his speed x (GUIDE.flyMs + GUIDE.blinkMs)).
- :163 `GUIDE.blinkMs` 500; :165 `GUIDE.flyMs` 600 (DotGuide.tsx :155 FLY_MS reads it); :295 `Showing.landedAt` (set in onScreen, :1068).

dotTips.ts :284 `LAID_AHEAD_PX` 600, :293 `laidAhead(thing, hints, x, dir)`, :305 `laidSoon(hints, x, dir, dist)` (dir by the stage's travel;
no stage ids). engine.ts :11084 the kit's tip is not sent while laidAhead (F2 at the send, beside teachDue); :8461 the guide view carries the
stage's hints. dotGuideView.ts :110 `GuideView.hints`. components/dot/DotGuide.tsx :1160-1163 the env's `laidAhead` and `laidSoon`.

Tests: src/game/queueLaid.test.ts (new, 5a-5j). Rewritten to the new rule by the lead's GO (12:14 PM; storySeen 12:52 PM), each named
"ENG-DOTQ replaces ENG-DQ's 1.5 s floor": dotOnTime.test.ts "1. up ..." and "1. no fair minimum ...", dotTeach.test.ts "a teach line comes in
at once over a lesson ...", storySeen.test.ts "a line the stage lays ... comes in over the card up AT ONCE ...".
Tools (reference/qa-reports/ENG-DOTQ/tools): pagebot-dotq.mjs (DIRECT-48's pagebot48 + a queue spy tagging the page's own queue; cards tapped
by GAME time), plays-dotq.sh, analyze.py (laid lines' landing x and the flicker count from the spy), table.py.

## Proof (each with its log under logs/)

| Bar item | Result | Log |
|---|---|---|
| queueLaid.test.ts on base 60e9d8e5a | **1 pass / 9 fail**: 5a, 5c, 5d, 5f, 5g, 5h, 5i, 5j, 5k red; 5b green on base too (named below) | queueLaid-base-60e9d8e5a.txt |
| queueLaid.test.ts on head ec1c74a37 | **10 / 10** | queueLaid-head-ec1c74a37.txt |
| Plants on ec1c74a37 (queueLaid + dotOnTime + dotTeach + storySeen + queueThree), each RED | floor (ENG-DQ's 1.5 s floor back): 9 red incl. the 4 rewritten pins; goal-first, goal-holds, goal-cuts: 5f; no-back: 5a + dotOnTime x2; blink: 5g; rep-blink: queueThree 4b, 4c; rep-start: 5j; window-0.5 (the repeat's hold on the blink floor alone): 5k; laid-ahead (engine send): 5h. (An `order` plant on c5ca0bf34, the level's new line ranked ahead of repeats in `best`, turned NOTHING red: the repeat rule drops the level's line said again first. That bonus was removed as dead code, 12:06 PM.) | plant-*.txt (the diff, then the run) |
| tsc | EXIT 0 | tsc-ec1c74a37.txt |
| generalitycheck | PASS (26 literals, 26 known) | generality-ec1c74a37.txt |
| lockall --layouts 16 --check vs base 60e9d8e5a | **lock: 102/102 stages unchanged** (and on 647d1f6a9 earlier: 102/102). Its "gen2 gained verdicts and drops (not hashed)" line is the check's note on unhashed data, not a change | lock-head-ec1c74a37.txt (base record lock-base-60e9d8e5a.txt, .json.gz) |
| touched + every queue/dot test (117 files: touched.ts 60e9d8e5a, 87, + every dot/queue/story/help/lesson/want file) | 116 files without darkBots: **875 tests / 873 pass / 2 fail**; the 2 are netCaughtRow normal/easy ("not over the card: after it, his first"), the same red on base 60e9d8e5a (qset-base-60e9d8e5a.txt #376/#377): INHERITED (the lead 11:54 AM, REL-45 rewrites it). queueThree, storyNoTwice, every dot/queue/story/help/lesson file green. gen2/darkBots.test.ts (imports engine.ts): **STILL RUNNING at 1:52 PM (35+ min under load): NOT PASSED, not failed**; its run's own output is held behind it (node prints in file order) | qset116-head-ec1c74a37.txt; qset-head-ec1c74a37.txt (darkBots' run) |

### The two 4-8 faults as replays (DIRECT-48's 76da216d5 page timings; Easy is Help, the kid replays run on Help)
(a) fresh, the collar (laid 2850, first lookout 3260, the keeper's must at 3217), where it first goes on the card, base -> head:
| Track | base 60e9d8e5a | head ec1c74a37 |
|---|---|---|
| the page track (290 px/s through 2850), fern first shown | x3158, up 167 ms, cut by the must; back x3851 | **x2874** (386 px before the lookout), up 1,267 ms, cut by the must; back x3851 |
| the page track, fern back as a repeat (QUEUE4's reading) | x3158, up 167 ms, cut by the must | **x2874**, the same |
| 200 px/s | x2853, up 1,800 ms, cut by the must | x2853, the same |
| 240 px/s | x2856, up 1,567 ms, cut by the must | x2856, the same |
| 290 px/s, fern first shown | x5177 (after the must: LATE) | **x2992** (268 px before the lookout), up 767 ms (the fern had just landed: the blink floor), cut by the must; back x5177 |
The must cuts the collar at every speed (the lead: a must still goes at once); the collar is always on the card before the lookout on head.
(a) lessons off (5b: the three rock hits' 1.2 s blink and the keeper's 190 px danger modelled): collar x2858 on head AND base. The rocks line
said again is dropped on the base by the repeat rule (same words): that half of DIRECT-48's lessons-off fault was the old engine's (76da216d5
predates QUEUE3/4). 5b stays as a pin, named green on base (the lead, 12:06 PM).
(b) the spire (laid 18200; the goal line on the card at x18140; the shrine at 18285): base NEVER; head **x18206** (+6). The goal line, up
0.9 s, is cut and is not seen before the shrine on that timing (the lead: "the spire line matters more"). With the base's newer goal pick
(when the shrine comes on screen, here at the horn's wait, x17788) the goal line is seen 5.7 s and the spire still goes at x18206.



## Real-page plays, base 60e9d8e5a vs head ec1c74a37 (the lead's option A, 12:06 PM)
Fresh saves; 4-2..4-6; lessons ON in both shapes (adult Normal upright, kid Easy sideways) and lessons OFF kid Easy sideways (`?lessons=off`);
15 plays a tree, 30 in all. Bot: tools/pagebot-dotq.mjs (DIRECT-48's pagebot48 + a queue spy: every card's start, landing and end on the PAGE's
GuideQueue, tagged so the bot's own reader queue is left out), every card tapped once read, by GAME time (the page here runs at about a third of
real time; DIRECT-48's wall-clock reader would clear cards three times sooner in the game). One vite per stream, each its own worktree.
"Laid lines": each line the level lays (laidlines.ts, the play's setting) where it first LANDS on the card, px from its spot (bar: within
600). "Flicker": cards on screen under 0.5 s and then cut (the lead's count). 1-1 and lessons-OFF upright were cut by the lead (option A).
Logs: page/<stage>-<bot>-<setting>-<shape>-<fresh|loff>-<base|head>.txt and .log.json.gz (the spy's `q`); page/laid-<stage>.json (laidlines.ts on
the base); tools/analyze.py and tools/table.py read them (gunzip the log.json into a folder of the play's name).

| Play | Laid lines, base 60e9d8e5a (px from spot) | Laid lines, head (px from spot) | Flicker b/h | End b / h |
|---|---|---|---|---|
| 4-2-adult-normal-upright-fresh | 1250:+332, 3650:+569, 5500:+201, 8250:+371 | 1250:+351, 3650:+569, 5500:+183, 8250:+381 | 0 / 0 | shrine 145.6s r0 h0 / shrine 145.4s r0 h0 |
| 4-2-kid-easy-sideways-fresh | 1250:+185, 3650:MISSING, 5500:MISSING, 8250:+355 | 1250:+369, 3650:+178, 5500:+182, 8250:+373 | 0 / 0 | shrine 147.5s r0 h0 / shrine 147.1s r0 h0 |
| 4-2-kid-easy-sideways-loff | 1250:+498, 3650:+178, 5500:+283, 8250:+373 | 1250:+544, 3650:+178, 5500:+182, 8250:+373 | 0 / 0 | shrine 147.2s r0 h0 / shrine 147.1s r0 h0 |
| 4-3-adult-normal-upright-fresh | 620:+159, 1990:+351, 7400:+596 | 620:+178, 1990:+306, 7400:+294 | 0 / 1 | shrine 192s r2 h0 / shrine 209.7s r2 h0 |
| 4-3-kid-easy-sideways-fresh | 620:+178, 1990:+224, 7400:+563 | 620:+178, 1990:+178, 7400:+180 | 0 / 0 | shrine 148.4s r1 h0 / shrine 138s r1 h0 |
| 4-3-kid-easy-sideways-loff | 620:+215, 1990:+187, 7400:+176 | 620:+224, 1990:+178, 7400:+176 | 0 / 0 | shrine 184.6s r3 h0 / shrine 184.6s r3 h0 |
| 4-4-adult-normal-upright-fresh | 760:+189, 4390:+76, 6470:+93, 7430:+77 | 760:+171, 4390:+76, 6470:+89, 7430:+77 | 0 / 0 | shrine 154.3s r0 h0 / shrine 154.3s r0 h0 |
| 4-4-kid-easy-sideways-fresh | 760:+236, 4390:+76, 6470:+97, 7430:+77 | 760:+181, 4390:+76, 6470:+93, 7430:+77 | 0 / 0 | shrine 167.1s r0 h0 / shrine 166.6s r0 h0 |
| 4-4-kid-easy-sideways-loff | 760:+181, 4390:+76, 6470:+93, 7430:+77 | 760:+181, 4390:+76, 6470:+89, 7430:+73 | 0 / 0 | shrine 166.5s r0 h0 / shrine 166.6s r0 h0 |
| 4-5-adult-normal-upright-fresh | 760:+185, 5900:+181, 7400:+178, 9960:-121 | 760:+176, 5900:+181, 7400:+178, 9960:-121 | 0 / 0 | shrine 210.4s r2 h0 / shrine 209.9s r2 h0 |
| 4-5-kid-easy-sideways-fresh | 760:+194, 5900:+200, 7400:+178, 9960:-75 | 760:+176, 5900:+181, 7400:+178, 9960:-75 | 0 / 0 | shrine 157.9s r0 h0 / shrine 158s r0 h0 |
| 4-5-kid-easy-sideways-loff | 760:+176, 5900:+181, 7400:+169, 9960:-75 | 760:+176, 5900:+181, 7400:+169, 9960:-66 | 0 / 0 | shrine 157.9s r0 h0 / shrine 158s r0 h0 |
| 4-6-adult-normal-upright-fresh | 1700:+64, 3100:+193, 16300:+159, 18900:+179 | 1700:+64, 3100:+184, 16300:+159, 18900:+179 | 0 / 0 | shrine 147.9s r0 h0 / shrine 148.1s r0 h0 |
| 4-6-kid-easy-sideways-fresh | 1700:+222, 3100:+270, 16300:+168, 18900:+183 | 1700:+212, 3100:+178, 16300:+171, 18900:+174 | 0 / 0 | shrine 130.2s r0 h0 / shrine 130.4s r0 h0 |
| 4-6-kid-easy-sideways-loff | 1700:+194, 3100:+169, 16300:+168, 18900:+183 | 1700:+175, 3100:+178, 16300:+158, 18900:+183 | 0 / 0 | shrine 130.4s r0 h0 / shrine 130.4s r0 h0 |

FLICKER total: base 0, head 1 (15 play pairs)

- **Every laid line on the card within 600 px on all 15 head plays.** Base missed two (4-2 kid fresh: "I've got you." and the chime row).
- **Better on head**: 4-2's chime row in both lessons-ON shapes (+183/+182; base +201 adult, MISSING kid); 4-3's mist line +180-294 (base
  +563-596); 4-6's mist line (kid) +178 (base +270).
- **Later on head, named**: 4-2's leaf line (x1250) +351/+369/+544 vs base +332/+185/+498. It is the stage's FIRST card on every play and
  starts at the same game time on both trees (2.5-2.6 s, as the stage-start hold lifts, nothing ahead of it); the bot stood in a different
  place at that moment (kid fresh: base x1167 at 2.2 s, head x1343 at 2.1 s). Play-to-play, not the queue. Every other line within 20 px.
- **Flicker: base 0, head 1**, named and accepted by the lead (1:31 PM): 4-3 adult N upright, "Reach the shrine to finish the stage." landed
  at x20576 (g 204.43) and was cut IN THE SAME FRAME by the must "A Heartbloom! And it's sitting right on the shrine door..." (urgent: a must
  cuts at once, the GO'd rule). Base had the same pair one frame apart (the goal line started g 186.6, cut by the same must at g 187.2 as Dot
  landed: counted as "cut before landing"). 0 ms on screen; the must's arrival, not the new rule.
- Every play reached the shrine; 0 hits, 0 lives lost, 0 page and 0 console errors on all 30. Rescues (4-3, 4-5: 1-3 a play) are the bot's
  route and appear on both trees.
- Earlier head sets (c5ca0bf34, 47a4efdd1, 647d1f6a9, 33324f1b9) were stopped or superseded as the rulings came; they are not used. The
  first base set (wall-clock taps, 1-1 only) was set aside when the bot was fixed.

## Found, not mine
- **The page runs at ~1/3 real time in this container** (two Chromium streams, 4 CPUs): a page bot that taps by wall clock clears cards ~3x
  sooner in game time than on a real phone. pagebot-dotq.mjs taps by game time. DIRECT-36..48's bots tap by wall time.
- **The real 4-2 replayed in RealPlay on the page's track stalls the engine's clock** near x4500 (it stood still from g ~13.9 s): 5h is a
  toy with 4-2's relation instead. Not chased.
- **netCaughtRow.test normal/easy**: red on base 60e9d8e5a and on head, the same assertion ("not over the card: after it, his first"):
  inherited (the lead 11:54 AM: REL-45 rewrites it). Its re-run after REL-45's merge is the lead's call.
- **4-2's leaf line lands +100-150 px later on some head plays**: it is the stage's first card on both trees and starts at the same game
  time (~2.5 s, when the stage-start hold lifts); the bot was further on at that moment. Play-to-play, not the queue.
- **The bots' routes are not repeatable run to run** (4-3's rescues 1-3 on both trees, end times 148-209 s): compare by the laid lines.
- 4-8 itself is not on this base: its page play is at its release union (the brief).
- **CARRIED (the lead, 1:31 PM; not built): the goal line "Reach the shrine..." still WAITING at the shrine itself**, where it teaches
  nothing. 4-3 adult N upright, head ec1c74a37 (page/4-3-adult-normal-upright-fresh-head.log.json.gz, the spy's `q`): started g 203.8 x20401,
  landed g 204.43 x20576, cut that frame by the Heartbloom must; it came back after the must at the door (base: g 192.37 x20669, the shrine
  at 20700). The lead's carried rule: a goal line not yet shown is dropped once the shrine is in view.

## Learned
- Read the PAGE's queue, not the page: the page bot's own reader keeps a second GuideQueue fed the same lines; a spy on GuideQueue's
  prototype sees both. Tag the queue that sees the screen (seesScreen).
- A hold at the engine's send is not a hold: a line sent before the window opens waits in the queue and starts inside it (4-2's chime
  line, 1 px before the row). Hold it where lines START (the queue), and at the send too.

## Hours and cost
- 11:44 AM to 1:52 PM ET (date): about 2 h 10 min. Budget 1 h 45; the lead moved the plays' hard stop to 2:15 PM. The overrun is four head restarts as the
  rulings came (12:19, 12:52, 1:09 PM) and one page-bot measurement fix.
- Cost: get_session reports no figure for this session; not known here.
