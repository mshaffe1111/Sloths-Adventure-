# KIT-W3a-ar REPORT (R-165.664: Dot's tips on 3-1 fire where their thing is)

## EXACT NEXT STEP (stamped 7:54 PM ET Wed 12-02)
1. Wait on the lead's ruling (below, "Open: the start's own tip holds the climb-down") before any queue change; it touches Matt's
   tap-to-read rule (R-165.175), so it is not mine to pick.
2. Finish the counts on 69dfc4fdb and commit their logs: readers-69dfc4fdb.txt (each Dot reader alone; compare line by line with
   readers-base.txt, expected identical except lessons.test 14 -> 15 and the new climbDownLesson.test 2/2) and
   teachFirstScan-69dfc4fdb.txt (expected as LAND-1202-a g15 on t-batch-1202: PASS, 0 misses; this branch reads 18 listed stages,
   g15 read 17, so the roll count differs). If either is still running in the container, it finishes there; a cut run is not a pass.
3. clipcheck not run (no DOM or text change in this branch: the bubble's words and styles are untouched); run it if the lead wants it.

## What was wrong (the ROOT) and the fix (SHARED CODE, separate commits, no 3-1 data commit)
- src/game/lessons.ts pickLesson checked the grab lesson ('climb': "Flick up into the trunk to grab it.") BEFORE the climb-down,
  and the grab's reach test matched the way-down trunk he was standing on. So on a save that had not had the climb lesson, the grab
  line (its thing, a trunk to flick up into, is not there: he stands on top of it) took the bubble at 3-1's first trunk-down, and the
  climb-down line waited behind it (the lead, seed 4 Easy sideways: 11 s).
- Fix: at a way-down trunk's top the climb-down is checked first, and the grab is never asked of that trunk (atWayDownTop, shared by
  both). A trunk climbed UP, or a way-down trunk seen from its foot, still gets the grab. Every stage that uses the lessons; no 3-1 case.
- Commits: 46ec70bf1 (the exclusion + lessons.test planted case), 69dfc4fdb (climb-down first + the real-engine test). Both shared code.
- 'Then drop!' held at the first trunk-down (seed 7 sideways): already fixed in the base by KIT-W3a-ak's band pass (76c67f415,
  towerTipPass.test). Not touched.
- 'NOT FOUND' in the bubble: not reproduced; the string is nowhere in src (grep -rn over src and public). Likely a 404 body from a
  missing file on the test link, not a Dot line. Open.
- A theory I tested and dropped: that the engine passed Pokey's top (p.y) where the climb-down reads feet. Wrong: in this engine a
  grounded Pokey's y IS the floor's top (he settles at y 580 on a y 580 floor). Reverted before commit.

## Counts (each file alone; base = 3c1a98721, its logs in this folder)
- climbDownLesson.test.ts (NEW: real listed 3-1, real engine lessonTick and camera, fresh device, Pokey set on the floor at the first
  way-down trunk's top, layouts 0 and 3): base 0/2, both "asked: climb" (climbDownLesson-red-base-3c1a98721.txt); fix 2/2
  (climbDownLesson-green.txt).
- lessons.test.ts: base 14/14 (readers-base.txt line); planted RED on base 14/15 (lessons-red-base.txt); fix 15/15 (lessons-green.txt).
- tsc 0; generalitycheck PASS.
- tipwalk --layouts 4 on 69dfc4fdb: PASS, EXIT 0 (tipwalk-69dfc4fdb.txt; expected as g13: PASS).
- storyTipScan --check on 69dfc4fdb: 0 dropped over 18 listed stages, 164 lines read, EXIT 0 (g14 read 17 stages/158 lines on
  t-batch-1202: this branch carries 3-1's list too).
- teachFirstScan --check --seeds 20 and the readers on 69dfc4fdb: see EXACT NEXT STEP 2.
- (An earlier run of readers/tipwalk/storyTipScan/teachFirstScan straddled my mid-run edit of lessons.ts: deleted, not claimed.)

## Stills (FRESH load of the BUILT page, dev build, 3-1 list index 4 = layout 3, roll 17000; spot firstClimbDown, lessons ON)
- stills/31-<hash>-<up|side>-<normal|easy>-firstClimbDown-<1s|3s>.jpg, BEFORE 3c1a98721 and AFTER 69dfc4fdb; log
  stills-firstClimbDown.txt. Page errors 0 on all 16.
- On this roll the first trunk-down is on the START floor. Both before and after, at +1 s no bubble, at +3 s "Stand still. Glowworms
  wake for still sloths!" (3-1.teach.still, the start's own teach) holds the bubble with "+1" waiting: the climb-down. So these stills
  do NOT meet DONE WHEN ("climb-down within a second or two"). The grab defect is gone (proven in the engine test, both layouts), but
  this is a second hold, below.

## Open: the start's own tip holds the climb-down (a ruling for the lead)
On the phone a stage teach line stays until tapped or 3x its reading time (fadeK, R-165.175: about 13 s for 'Stand still'), and a lesson
may cut in only over an info or story line (dotGuide.ts cutsIn). Where the first trunk-down is at the start, the still teach and the
climb-down are due at the same spot; the still teach wins, its thing (the glowworms) IS on screen, so the brief's "never behind a line
whose thing is not there" does not cover it. Options: (A) the climb-down lesson, the way on from where he stands, may come in over a
stage teach line once that line has been up its reading time (cutsIn, shared queue code, planted RED/GREEN); (B) 3-1's arrival tip moves
off the trunk-down's floor (3-1 data); (C) leave it: the card says "Tap here", and a tap brings the climb-down at once. I lean (A):
the way on is the one thing he must know there, and a read card is a fair place to give way. Waiting on the lead.

## Polish check
- side normal +3 s AFTER (31-69dfc4fdb-side-normal-firstClimbDown-3s.jpg), looked at as Matt would on a phone sideways: Pokey stands
  at the trunk-down on the start ledge, the trunk and its glowworms clear below; Dot's card is whole, not cut, top-left over dark
  ground, "+1" badge readable; the card's words are the start's still tip, NOT the climb-down: rough, named above, not hidden.
- The other 15 stills were read by their logged bubble text only (identical lines); I did not open each one. Named, not claimed.

## Lessons applied
- D50 (test what the player gets by default): the stills run each setting's default help (Normal Tips, Easy Help), fresh device.
- L3 / "check the fact before acting": the feet theory was tested in the engine and dropped before commit.
- A planted test goes RED on the base and GREEN on the fix (both tests); runs on a tree I edited mid-run were deleted, not claimed.
- D87: ReadNotifications at the push; messages to '@parent' with counts, no clock times.

## Method used / Method update
- Method: reproduce in the REAL engine (RealPlay + the engine's own lessonTick and camera, as teachFirstScan.walkSaid does) before
  touching the queue; then stills on the built page.
- Method update (proposed): RealPlay's no-harm mode sets invincibleTimer huge, which reads as "hurt" to safeToStop, so NO lesson ever
  starts under it, and its camera never follows. A test of Dot's lessons in RealPlay must set safe = false (damagePlayer stubbed),
  invincibleTimer 0, and bind the real updateCamera. Worth a line in gates.md or realPlay.ts's header.

## Learned
- "Nothing asked" in a harness is first a harness question (blink, camera), not a game one: two of my four reds today were the harness.
- pickLesson's ORDER is a teaching decision: two lessons can match one spot, and the first wins for 6 s (lessonQuietUntil).
