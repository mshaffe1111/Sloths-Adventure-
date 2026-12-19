# ENG-DOTQ: the level's NEW line goes first (Dot's queue), and the kit's line about a thing waits behind the level's line naming it

Engine lane. Brief: reference/handoffs/briefs-1219/eng-dotq.txt (ccr-30301e37-pzupmq 9ee472b93). Start **11:44 AM ET** (date).
Base **60e9d8e5a** (release-0.10.15, REL-45 M3). Branch **t-eng-dotq**. Code head **647d1f6a9**; report and logs after it.
Every row below was CHECKED by me (ENG-DOTQ) with its log, unless it says REPORTED.

## The rule (the lead's GO 11:50 AM; F1/F2 rulings 12:19 PM)

THE LEVEL'S NEW LINE GOES FIRST. A line the level lays (ownLine: laid, its teach, its warn) not yet heard this stage (ownFirst) is said
at its place. Still ahead of it: a must or a warning (they cut in at once; the level's line comes back after, in full), a first-time
hazard lesson up inside its 1.5 s minimum, Pokey in danger, the stage-start goal card. Nothing else.
- F1 (blink floor): a card that has LANDED keeps the screen 0.5 s before the level's line comes in; one not yet landed is cut at once.
- F2 ((c), the lead's words): a kit line about a THING that a level's laid line ahead names (known place, within 600 px ahead) does not
  start; it waits behind the laid line and is dropped as taught once the laid line shows. A kit line SHOWN before he comes near the
  laid line stays as it was (then the laid line is the repeat, the 12-17 ruling).

## What changed (file:line on 647d1f6a9)

dotGuide.ts (GuideQueue):
- :625 `ownFirst`: a waiting line of the level's own not yet heard (never started this stage by key or words, or coming back to be read in full).
- :576-596 `ownCutIn`: the level's new line comes in AT ONCE over a general card (kit tip, lesson, goal line, aside, help tip), seen or not; the goal
  line waiting holds the level's other lines but not its new one (:576); a card that has LANDED keeps GUIDE.blinkMs first (:579, F1); a card cut
  before it has EVER had its minimum time comes back once, right after (:596, `shownMin` :617, `markShown` :620).
  Was (ENG-DQ 12-10): over a general card only after that card's 1.5 s minimum (a repeat or a card not landed at once, QUEUE4).
- :770 `best`: the goal line goes first among the waiting lines, except before the level's new line.
- :539 `cutsIn`: no general line cuts in while the level's new line waits; :544 the goal line does not cut in over the level's new line before
  that line's whole reading time, nor while it waits.
- :377 `heldBack` + :330 `TickEnv.laidAhead` (F2 in the queue): a general line whose thing a laid line names just ahead neither starts nor cuts in
  (:674 push's cut-in, :878 tick's).
- :163 `GUIDE.blinkMs` 500; :293 `Showing.landedAt` (set in onScreen).

dotTips.ts :284 `LAID_AHEAD_PX` 600, :293 `laidAhead(thing, hints, x, dir)` (dir by the stage's travel; no stage ids).
engine.ts :11084 the kit's tip is not sent while laidAhead (F2 at the send, beside teachDue); :8461 the guide view carries the stage's hints.
dotGuideView.ts :110 `GuideView.hints`. components/dot/DotGuide.tsx :1160 the env's `laidAhead` from the view.

Tests: src/game/queueLaid.test.ts (new, 5a-5i). Rewritten to the new rule by the lead's GO (12:14 PM), each named "ENG-DOTQ replaces ENG-DQ's
1.5 s floor": dotOnTime.test.ts "1. up ..." and "1. no fair minimum ...", dotTeach.test.ts "a teach line comes in at once over a lesson ...".
Tools (reference/qa-reports/ENG-DOTQ/tools): pagebot-dotq.mjs (DIRECT-48's pagebot48 + a queue spy tagging the page's own queue; cards tapped
by GAME time), plays-dotq.sh, analyze.py (laid lines' landing x and the flicker count from the spy).

## PROOF (fill-in below)
