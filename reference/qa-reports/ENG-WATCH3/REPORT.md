# ENG-WATCH3: Dot watches where he is going, and her cards take turns (REPORT)

**STATE (3:50 PM ET, 12-22): STOPPED on the lead's word (the week's usage). Both jobs done and proved; nothing is running; all is pushed. What is open: the next section.**
Branch t-eng-watch3, base main db5991b36 with MIDPLAY's five commits and 16d9d4f9d on it (commit one, cc375e9a0, alone). Code head **67591be71fda9b9ab150ef8988b6aadc7e542f4d**.

**NEXT STEP, the lead:** it goes into J6, with 5-6 to 5-9 (your word, 12-22). I tried it in scratch on release-0.10.18's head 7ac0dc7a0 (freeze 2 and its PR text): ONE conflict, two
import lines in engine.ts; the lines that work are in join-engine-imports.txt. With them and 4-9's two lines (below): tsc EXIT 0, 123 test files green (1,177 tests),
4-9, 4-7 and 3-7 BAR PASS on the page, adult Normal and kid Easy (logs/door49/joined-with-7ac0dc7a0.txt). Nothing of that scratch tree was pushed.

## Open when I stopped (the exact next steps)
1. **The watch and the cards (this branch's game code, 67591be71) wait for J6's join**, not in J6 or J6.1. Use join-engine-imports.txt and join-w5e.patch; then trace 5-1 to 5-9 with
   linesPage.mjs (the hole named below: World 5's own pieces' tips).
2. **Release A counted whole** on line A with the cured bots (levels/table-after-0130.md, 5-4-crux-on-lineA.txt): 5-2 kid 2, adult 1; 5-3 kid 1, adult 1; 5-4 with its crux kid 2, adult 0.5; 5-1 all 0, the
   lead's easy opener. Line A itself does NOT have the bots' cures: any castRun there without w5/j5/3-rooms and w5/j6/1-air-and-ways reads the bots' leaf fault, not the level.
3. **Release B counted on 1b7f4d35f** (levels/table-J61.md; run 3:39 to 3:50 PM; NOT yet sent to the lead). Normal, every play at the shrine: 5-5 kid 0 [3-4], adult 0 [1-2]; 5-6 kid 3 [4], adult 1 [2]; 5-7 kid 1 [5],
   adult 0 [2], crux at 55% (RED); 5-8 all 0 (the quiet level); 5-9 kid 3 [5-6], adult 4 [2-3] HIGH. Easy: 5-9's kid 2 [0-1] HIGH and a run of 6.2 s; 5-7 one run of 8.1 s, x 1476-2551, new since its walk
   back was made; the rest clean. 5-5's teapot is cured (kid's worst 20 s) and 5-7's long way back too (17.5 s, it was 58 s). Still over 15 s at one place: 5-9's grown-up, 37 s near x 5071 in 3 of 12 plays; 5-6's, 16.7 s in 1 of 12.
   So 5-5 and 5-7 are the two that still need weight: with the leaf in hand they cost a grown-up nothing.
4. **Not checked:** the "first breathing pot" wait the tool names on 5-7 at x 1060 may be a wrong name for another pause; 5-4's kid worst 32 s at x 4743 in 1 of 12; 5-5's slow child on Easy, 37.5 s at x 16895.
5. **Guessed, not measured:** a person's error in 5-5's leap (eye/j5/5-leap-with-error.5-5.patch), and the eye's spreads (ENG-BOTS2's).
To run the table again: levels/table.sh.txt ($S is a scratch folder holding ENG-BOTS2's patches). On J6 and later only the leap patch is laid; the table says so out loud when a tree lacks the leaf cure.

## How it meets ENG-W5E's late-lesson rule (e5dfd3ed6)
The two rules do not fight: ENG-W5E drops a World 5 lesson whose thing has gone by (`place`) and a line 4 s after its moment (`moment`); mine decides who goes first among the lines still
alive. In GuideQueue.tick theirs runs first, and a line on a moment never reaches my waiting clock (an either/or), so nothing is counted twice. Merging them gives five clashes in three files, all
answered in join-w5e.patch: DotGuide.tsx (both import lists, with my storyHoldPx for wholeHoldPx; `lessonDotLine(lesson.id, undefined, lesson.held, run.world)`), lay.ts (their moment
namers and my passX) and engine.ts, the one that matters: hints due in one frame, where BOTH exceptions must stay, `h.on === undefined && !hintHere(h, p.x, feet)`, and feet are
`heroFeet(p)`, not y + height. CHECKED on that merge in scratch: tsc EXIT 0, the 125 test files that touch the guide green (chunkGate only once the workflow folder was in the tree). **One hole to
look at in J6:** my hold looks ahead for lessons, zones and chimes, not for World 5's own pieces (their tips come from w5Play), so a wayside line in World 5 can still be cut by a piece's
first tip and come back. Trace 5-1 to 5-9 with linesPage.mjs after the join; if it shows, newThingSoon (engine.ts:8372) should read the pieces' places too.

## For the level builder
- `says: [{ x, text, teach: true, passX }]`: **passX** is where a line's ONE spot is behind him (a door: the x just past its mouth). On the ground
  there the line goes, up or waiting. The lay refuses a passX not past its x. Never set it on a line about a stretch: it would go half-read.
- Two story lines within 600 px are one moment: the second waits for the first, however far he runs on. Over 600 px apart, a second line still
  waiting past its window is dropped, as before.
- A wayside line waits for free road: his reading time ahead with no line of the level's, no first-time lesson, no new thing's first line.
- `node tools/inspect/linesPage.mjs --port N --stages 4-7` traces every card on the real page in about 20 s a play (`--why` says what a wayside
  waits for, `--draw --shots dir --cards key` takes stills, `--frame 100|300` plays a slow phone). Start vite after your last checkout.

## Job 1: the watch
**An animal's middle is its x** (fight.ts bodyRect, the drawing, the rim, the shadow). A scan by TYPE (tools/foeMidScan.mts: 2,191 files, 912 reads)
found three wrong reads, and the gate a fourth: the kick reach (engine.ts:5147), the floor under an animal leaving, twice (castPlay.ts:464, :473),
and what stands on a rock (gen2/rollLay.ts:51). All read `foeMid` (src/game/watchReach.ts) now. Gate: heroMidRead.test.ts.
**One reach, leaning the way he faces: 212 px ahead, 168 px behind, 150 px up or down** (watchReach.ts), read by Dot's watch
(dotGuideWatch.ts:92-108) and by the cards' and panels' safe-to-stop (lessons.ts cardSafe, engine.ts:8786). Thrown things: 240 px round a point 22 px
ahead of his middle. Fixed with it: safe-to-stop looked only at the nearest animal across, so one on a ledge far below hid one beside him.
**No animal holds back a lesson ABOUT animals** (the lead, 12-22; lessons.ts:461). Every other lesson still waits for one at hand.

### Against the live game (db5991b36): 62 stages with an animal, 3 bots, seed 1 = 183 plays (CHECKED)
| | live | head |
|---|---|---|
| shrine / hits / lives / rescues | 141 / 1427 / 483 / 348 | 141 / 1420 / 482 / 348 |

Dot's tips lean only while he faces left (9,738 s of 53,326): 169 s judged otherwise. 66 plays on 36 stages move. **The first thing to move in each: a lesson
SOONER in 58, one GAINED in 6, later in 2, lost in 0** (logs/watch/moves-by-stage.txt, a row a stage). Better for a child: 64 of 66, a lesson said before he
reaches the thing. Not better: 7-5's gap lesson, adult 0.8 s and child 5.4 s later (an animal 190-212 px ahead holds it, as ruled; both still say it).
**Lessons live has and the head has not, each named** (logs/watch/lost-live-vs-ff9adc358.txt; why: lost-why.txt):
- NOT SENT, 2: 9-8 kid E `eagle` (the climb's lesson took the turn 1.8 s before the eagle came low, inside the 6 s breather) and 10-5 adult N `heart` (the
  bounce's lesson took it at 102.2 s). 9 are gained.
- NOT SAID, 13: 1-3 kid E, 8-9 child N, 8-9 kid E, 9-3 adult N, 10-7 child N `checkpoint`; 5-6 child N `tough`; 6-9 kid E, 8-9 adult N `heart`; 9-3 adult N,
  9-8 kid E `eagle`; 9-6 kid E `climb`; 10-5 adult N `bounce`; 10-6 child N `power`. 12 traced: each waited 9-13 s behind other lessons and went; 9-8's is the
  one never sent. The bots' copy of the queue ends there; on the page a lesson dropped unseen goes back to the engine and is taught at the next thing of its kind
  (DotGuide.tsx takeDropped). 8 others are gained.

## Job 2: the cards
| Fault | Now | Where |
|---|---|---|
| way.4-7 started 4 s before the first climb's lesson, was cut, came back | a wayside card waits while a first-time lesson, a new thing's first line (a zone, the chimes) or the level's own line is due inside its reading time; its moment waits with it; then once, whole | lessons.ts:587 lessonAhead (asks pickLesson itself, on the ground ahead), engine.ts:8362, dotGuide.ts givesWay |
| card timers on the wall clock: her flight, the fade, the goal card | on the stage's time (DotGuide.tsx run.play; playTimers.ts). The wall clock is left to how often the page is measured, the finger's trail and the Skip tips button's guard against a stray thumb and its note | cardTurns.test.ts lists them |
| only the last hint due in a frame was said | every one within 600 px of him, in order; from a later flag the far ones still count as passed | engine.ts:3843, dotTips.ts:321 |
| two laid lines close together: the second dropped (3-7's last line, 3-6's second) | the second waits for the first | dotGuide.ts Waiting.after |
| a tip waiting out its 30 s gap kept this moment's line off an empty card (3-9's story line lost) | the line of this moment goes ahead | dotGuide.ts tick |
| a camera moment took a story card down for good on Tips (3-3) | it comes back, whole | dotGuide.ts:837 stepAside |
| a held wayside line ran out of its 600 px behind a new thing's first line (4-6 kid: live says it, the head had lost it) | its moment stands still under that line too | dotGuide.ts tick, `firstTime` |
| the rope's second step was taken down as it came (3-7: 5 showings of 0.1-0.4 s) | "grab on" 1 s from landing, then "creep along" while he hangs | lessons.ts:407 |
| the page guessed a frame late whether he had hold | the engine says it with the lesson | engine.ts onLesson `held` |
| a done lesson's card blinked away | it keeps 1 s after landing, then goes | GUIDE.doneGraceMs |
Kept: a move tip done early stays its reading time (Matt, R-165.175).
**Cost:** the look ahead runs only while a wayside card waits, at most 5 times a second of play: 0.02-0.32 ms a look on this machine (4-7, one of 1.18 ms, the first).

### 4-9's door (the lead's ask): one place, engine.ts:8321 stepPassTips
The card was up **8.5 s**, now **4.0 s**, gone as he passes through, adult Normal and kid Easy (logs/door49/). Two lines, against release-0.10.18's head 7ac0dc7a0:
`git apply reference/qa-reports/ENG-WATCH3/door49-level49.patch` (checked: it goes on), and in engine.ts stepSpireDoor, right after
`Object.assign(p, { x: f.x, y: run.door.y, vx: 0, vy: 0, grounded: true });` (line 10104 there): `this.stepPassTips();`. Two more places the short grace is seen:
3-7's rope (two stills in stills/) and 4-9's rope cards (0.4 and 0.2 s blinks before; 1.0 s, then 5.6 s).

## The bar (CHECKED, counts copied from the logs)
| What | Result |
|---|---|
| Tests first red, then green | job 1 on the base `# pass 9 # fail 8`; cards `pass 2 fail 9`; 4-6's case red with the rule off, `# pass 14 # fail 1`. Now watchLean 9/9, cardTurns 15/15 |
| Lines on the page, 3-2 to 4-8, adult Normal upright and kid Easy sideways (32 plays, 67591be71, logs/lines/) | 20 BAR PASS, 12 with a line named below. NOT every line once and whole |
| Slow machine: 4-7, 4-6, 3-7, both bots, at 30 and 10 frames a second and at a third of the speed (18 plays) | **head 18 of 18 BAR PASS; live 4 of 18**. The same number of cards at all three speeds in each play; a card lands up to 178 px apart, and one wayside 640 px (4-7 kid) |
| castBots, ten levels, seeds 1-12, base cc375e9a0 beside ff9adc358 | 1,080 runs, 1,063 the same; PASS to FAIL 1 (9-3 adult Normal 9: the foe lesson is now taught and the order shifts), FAIL to PASS 3. On d3315fefd, 4-5, 5-6, 7-5, 9-3: byte for byte the same rows as ff9adc358 |
| Lock against live db5991b36 | 102 of 102 unchanged (ff9adc358; no layout code since) |
| tsc, generalitycheck | EXIT 0; PASS, 26 literals, 26 known |
| Test files | the 114 that touch the guide, the cards or the lessons, on d3315fefd: all green, 1,069 tests. Before it 185 files on 5c90b1135 and 9de6a8ffb: all green at the end. No red left, inherited or mine |

**The 12 plays with a line named:** both bots, 3-2's note, 3-3's wayside and 3-6's fern line shown twice (half, then whole: right by the rule); 3-5's "I used to be good at
quiet" and 3-8's "It goes the speed it goes" never said, by either bot. **Both are lost on live as well** (3-5 and 3-8 kid Easy checked). 3-8 is one bead room almost from start to end and a
room hushes story lines, so that line can never be said there: a new place or a ruling is needed. Kid only: 4-5's wayside twice, and 4-8's rocks line cut after 1.2 s of 6.0.

## Tests I changed, by name
- dotOnTime.test.ts, case 14: **corrected by the lead's word, 12-22.** The rule is his back edge 500 px past the thing; the case was written when px was
  read as his left edge. Now both ways: 499 is not behind, 501 is, half the width from the view's pw. Red on main's dotBehind.ts:
  `going right: his back edge 499 px past it`, `# pass 19 # fail 1` (logs/dotOnTime-red-main-db5991b36.txt). It was red from commit one (MIDPLAY's
  change); MIDPLAY's report does not name it.
- dotCardHit.test.ts finds the fade by its new source text (`run.play < run.fadeUntil`); what it asserts is the same.
- midPlay.test.ts and heroMidRead.test.ts: ruling B's case and its listed exception are gone with ruling B; watchLean.test.ts has the new reach.
- lessons.test.ts: "a foe just behind him" is at 158 px, inside the ruled 168 (it was 180). waysideOnce.test.ts looks the card's reading time ahead.
- stageStart.test.ts and w5Order.test.ts keep a copy of the watch: it reads the shared reach now.

## Owed, open, not mine
- **3-8's and 3-5's wayside lines are never said, on live either.** 3-8 is one bead room nearly end to end and a room hushes story lines: lay it as the level's own line on calm ground past the
  last beads (the lead agrees; old ground, so it waits). 3-5's cause is not traced.
- 1-9's eagle stretch reads an animal's x + width (w1Arc19.ts:384): open by the lead's word, fixing it moves a shipped layout. rollLay's carries() also
  takes `y + height` for an animal's feet, which is not where they are: not touched.
- Still shown half, then whole: 3-2's note (the level's next line is 557 px on), 3-3's wayside (a camera moment),
  3-6's fern line (the gap lesson, a hazard). 4-5 kid's wayside: he was caught in a tangle, and the tangle's own two lines ("Hold still.") come by that
  moment, not by a place, so nothing can see them coming.
- The bots' copy of the queue has no wayside lines, no card timing and no "taught again later": page truth comes from linesPage.mjs only.

## Learned
- Scan by type, not by text: three of the four wrong reads sat under names a grep would have skipped.
- Put the page on its own clock and a slow phone is a number (`--frame 300`), the same every time, and 20 s a play.
- One waiting line that may not start can silence every line behind it. When a line is lost, ask first what is standing in front of it.

## Hours and cost
Start 9:27 AM ET. The two jobs ran to 10:58 AM and again 11:16 AM to 12:32 PM, with the lead's levelcost and table work between and inside; budget 12:27 PM. No dollar figure is given by get_session.

## Also built here, on the lead's word (tools only, no game file)
- `npx tsx tools/difficulty/levelcost.ts 5-4`: what a level costs: straight runs, tries lost by bot, the crux, the lead's bars PASS or RED. One count, settled with ENG-BOTS2: any fall or hit
  that costs a heart, a life or his place, each moment once, plus a storey climbed again.
- `node tools/difficulty/leveltable.mjs --dir <scratch>`: the nine World 5 levels side by side on each lane's newest head. Tables in levels/, the bot patches merged by hand in eye/.
