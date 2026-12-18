# ENG-QUEUE4: the goal line seen on 1-1, and a repeat never pushes a teach line past its thing (Dot's queue)

**LEFT at the stop (7:48 PM):**
- 4-4 tapped not re-run on fa3eec972 (the untapped play was, page5/).
- The line that drops 4-2's wind line behind a long card (base and head alike) is not pinned (see the page2 notes).
- Whether a goal line up ~1.0 s before the shrine stays on the clear screen is not checked.
- 4-8's page play is NOT mine (the lead's ruling, 6:26 PM): the queueThree 4b/4c replay stands in, and the merge lane plays 4-8.

Engine lane, a fresh session. Brief: reference/handoffs/briefs-1215/eng-queue4.txt (the lead, 12-17 evening).
- Start **6:03 PM ET** (date). Budget 1 h 15; hard stop 7:48 PM.
- Base **217e7ea6a** (origin/t-eng-queue3, the lead's start message). Branch **t-eng-queue4**. Head **fa3eec972** (code; ba1e4c7a2 before the lead's
  6:16 and 6:59 PM rulings, which I read only at 7:05), logs and this report after it.
- Inherited reds, by the lead's ruling, named and not chased: storyNoTwice #3 and mistLook "2 shown, 390x844" (#7 in its file).

## What changed (file:line, on fa3eec972)

**Ruling 3: the goal line is picked when the shrine first comes on screen, and nothing harmless holds it.**
- lessons.ts:417 `GOAL_LESSONS` ('shrine'): the stage's goal is seen before the end of the stage or never.
- lessons.ts:518 pickLesson: the shrine is picked when it is ON SCREEN and ahead of him. It was picked only within NEAR.thing (340 px).
- engine.ts:8142 lessonTick: the lessons' 6 s breather does not hold the goal's lesson back (as the swing's is not held).
- lessons.ts:609 its line is `soon`: it does not wait out Tips' 30 s gap or busy limit.
- The lead's ruling 6:59 PM: the goal line goes NEXT once the shrine is on screen (`GuideLine.goalNext`, lessons.ts:615).
  - dotGuide.ts:531 cutsIn: it comes in over ANY card up (a must and a hazard's first line included) once that card has had its minimum
    time.
  - dotGuide.ts:733 best: it goes first among the lines waiting.
  - dotGuide.ts:558 ownCutIn: no level line cuts in while it waits.
  - engine.ts:8137 and :8148: it goes ahead of a lesson waiting for a safe stop, and it does not wait for one (it is a line, not a pause).

**Rulings 1 and 2: a repeat yields to a NEW teach line.**
- dotGuide.ts:290 and :732 `Showing.rep`: a card that has been on the card before (the same key started earlier, or the same words heard
  this stage).
- dotGuide.ts:545-550 ownCutIn: a repeat up gives way AT ONCE to the level's own NEW teach line (one not said yet). It no longer holds it
  for its minimum time.
  - The danger and hold checks still apply.
  - A must line still goes first: it cuts in over any card as before.
  - Nothing else changes: a first showing still has its minimum time.

## Why the fern clue is shown twice on 4-8 (item 1)

- It is ONE push: DotGuide.tsx:1697 says it once a run (`run.F`). It is not a line meant to come back at each place.
- At 2.7 s Dot was still flying in with it when the level's rocks teach came at 3.2 s. ownCutIn's `unseen` branch counts a card never on
  screen as not said and puts it back first in line (dotGuide.ts, ownCutIn `unseen`).
- So it came back once the rocks card was tapped (10.4 s, x2627). The page bot read its words in the bubble at 2.7 s, so to a player it is
  the same words a second time.
- That repeat was up when the collar teach came at x2850. ownCutIn held the teach for the repeat's minimum time, counted from Dot's
  landing (onScreen resets startedAt).
- Then the keeper's must line came at x3217, so the collar teach waited behind it until x3832.
- Under the new rule the repeat steps aside the moment the collar teach is waiting.

## Item 3: 4-2's "Hear the chimes? A gust is coming. Ride it!" (x5500), found, then BUILT by the lead's ruling (6:16 PM)

**On the page (head fa3eec972, 4-2 untapped, page2/4-2-adult-normal-sideways-lon-untapped-head2.txt): the row is ON THE CARD at
x5554, +54 px from its spot.**
- The kit's "Chimes! Wind's coming." was waiting from x5268. The row took its place at x5554, and the kit line was dropped there.
- The engine sends the kit tip again each frame of the chime's warning. Those sends come while the row is up, so they are repeats and
  are refused.
- The kit line never reached the card. The row's second "Dot" entry at 19.2 s is the same card after its "+2" badge cleared.

**Built:**
- The level's own line for a thing whose kit line is only WAITING (never up, never said) takes that line's place.
  - dotSay.ts:60 allows lets it in; dotSay.ts say drops the waiting kit line; dotGuide.ts:486 `waitingUnsaid`.
- Once a line about the thing is up or has been said, the laid line is still a repeat (ENG-CHIME's rule stands).

**Why it was lost (on 217e7ea6a):**

- dotSay.ts:53-58 (ENG-CHIME): a line that names its thing (`named`, thing 'chimes') is not queued while another line about that thing is
  up or waiting.
- The kit's "Chimes! Wind's coming." (w4.chime, thing chimes) was queued at x5149 and was still WAITING when the row came at x5508.
- So DotSay.allows drops the row before the queue.
- REPORTED, from ENG-QUEUE3's base queue spy log (page/4-2-adult-normal-sideways-lon-base-c609c46d2/queue.json): the row has the engine's
  send at x5508, but no queue push. The kit line was pushed at x5149/x5176 and shown at x6685.
- My own 4-2 plays below show the same.
- The kit line that "won" was shown ~1,100 px after it was queued.

## Why no bot plays 1-1's opening (one line)

TOOL, REPORTED from the bots' own rescue notes in ENG-QUEUE3's logs (not chased): the opening's banks are a double jump high ("the way on
is 253 px up", middle bot at x2216; the adult "fell back down from here 3 times" at x283), and the first-timer bots fall back from them.
I read it as the bots' climbing at a step taller than one jump, not an engine fault. I did not test that claim. For proof, a RealPlay
play of 1-1's last stretch stands in (below).

## Bar

**New tests, one per ruling** (src/game/queueThree.test.ts, after ENG-QUEUE3's 1 and 1b):
- 4a: the goal line is SEEN (up its minimum time) before the shrine on a fresh save.
  - It plays the real engine on a toy row with a flag before the shrine.
  - Three cases: flag 1,500 px back at 180 and 300 px/s; flag 2,500 px back at 180 px/s.
- 4b: a teach line for a thing ahead is SEEN before its thing, and the must line still goes first.
- 4c: a repeat yields to a new teach line at once.
- 4d (item 3): a laid line takes a WAITING kit line's place. A kit line already shown makes the laid line a repeat.
- 4e: the goal line goes NEXT. A hazard's first tip up keeps only its minimum time, and a tip that comes meanwhile does not go ahead.
- 4b and 4c play 4-8's opening as queue lines, with DIRECT-48's page timings at 200 and 240 px/s:
  - the fern clue cut unseen at 3.2 s;
  - the rocks card tapped at 10.4 s;
  - the collar teach laid at x2850;
  - the keeper's must line at x3217;
  - the lookout at x3260.

| | base 217e7ea6a | head fa3eec972 |
|---|---|---|
| queueThree | **2 pass / 5 fail**: 4a-4e red (logs/queueThree-base-red-217e7ea6a.txt) | **7 / 7** (logs/queueThree-head.txt) |
| 4a at 300 px/s, flag 1,500 back | the goal line never shown | shown at x5260, the shrine at x5800 |
| 4b/4c at 240 px/s | the collar teach at x3168, up 267 ms before the must line | at x2856, up 1,567 ms |

**Plants** on fa3eec972, each RED (logs/plant-*.txt: the diff, then the run):
- shrine-near: the old 340 px pick. 4a red.
- shrine-breather: the 6 s breather holds it. 4a red.
- shrine-gap: not `soon`, so Tips' gap holds it. 4a red.
- goal-next: no `goalNext`. 4a and 4e red.
- repeat-off: the repeat keeps its minimum time. 4b and 4c red.
- laid-takes-place: dotSay's old rule. 4d red.

**The queue tests whole.** 21 files: chimeOnce, dotGuide, dotGuideDown, dotGuidePlace, dotGuideRoom, dotLines, dotOnTime,
dotOnTimeEngine, dotTips, helpLineWait, helpRung, helpRungFlight, lessons, lessonResume, climbDownLesson, queueBeats, queueThree,
storyNoTwice, storySeen, w5Order, goalLine.
- Head fa3eec972: **243 tests / 242 pass / 1 fail** (logs/queue-tests-head-fa3eec972.txt).
- Base: **238 / 237 / 1** (logs/queue-tests-base-217e7ea6a.txt).
- The one fail, on both, is storyNoTwice #3, "the panels are the act card lines...", inherited.

**tsc** EXIT 0 (logs/tsc-fa3eec972.txt). **generality** PASS (logs/generality-fa3eec972.txt).

**Touched.** logs/touched-fa3eec972.txt.
- First line: `# touched fa3eec972... base 217e7ea6a...`, then 78 `# file` lines.
- **552 tests / 551 pass / 1 fail.** The fail is mistLook "2 shown, 390x844...", inherited.
- That file alone on base is 9 / 8 / 1 with the same test red (logs/mistLook-base-217e7ea6a.txt).

**Lock.** lockall --layouts 16.
- Recorded on 217e7ea6a: logs/lock-base-217e7ea6a.txt and its .json, "wrote 3264 builds of 102 stages", EXIT 0.
- Checked on ba1e4c7a2: **lock: 102/102 stages unchanged**, EXIT 0 (logs/lock-head-ba1e4c7a2.txt).
- Checked on fa3eec972: **lock: 102/102 stages unchanged**, EXIT 0 (logs/lock-head-fa3eec972.txt).

### 1-1, fresh: a RealPlay play of its last stretch (the bots cannot play its opening)

The tool is tools/lastStretch.ts.
- It runs the real engine with its own lessonTick and camera, through the page's queue path, on Tips with a fresh save.
- He walks the floor under him; a step to another floor counts as a jump.
- Base and head, untapped and tapped. Logs are in logs/real/.

| From, speed | base 217e7ea6a (untapped / tapped) | head fa3eec972 (untapped / tapped) |
|---|---|---|
| x26000, 250 px/s | never / x34133, **49 px PAST** the shrine | x33550, 534 px (2.1 s) before / the same |
| x29000, 250 px/s | never / never | x33550, 534 px (2.1 s) before / the same |
| x31000, 250 px/s | never / never | x33750, 334 px (**1.34 s**) before / the same |
| x31000, 320 px/s | never / never | x33752, 332 px (**1.04 s**) before / the same |

- The shrine is at x34084. Base shows the goal line before the shrine 0 of 8 times; head **8 of 8**.
- Four runs, by rule, with their numbers: in the two x31000 rows the shrine first comes on screen at x33750 / x33752. The run's view is
  960 px wide and the totem stands high (y590).
  - At 250 px/s the gap's first tip was up 3.3 s (more than its minimum). At 320 px/s nothing was up.
  - Either way the goal line went up in that very frame (its send and its start are the same x).
  - He reaches the shrine 1.34 s / 1.04 s later, before its 1.5 s minimum ends.
- Whether the card is still up on the clear screen: NOT checked. RealPlay has no page; the line was still up when the run stopped, 60 px
  past the shrine.
- The ba1e4c7a2 runs (6 of 8, before the goal-next ruling) are replaced; their logs were overwritten by these.

### Real page plays on head fa3eec972 (after the 6:16 and 6:59 PM rulings): page2/, page3/

| Play | Laid lines | The goal line | Kit chime / the row | 0 rescues, 0 hits? |
|---|---|---|---|---|
| 4-2 untapped | "I've got you." +216; **the row +54 (x5554)**; warm air +473 | x14794 | the kit line waited from x5268, was dropped as the row came, and was never shown | yes |
| 4-2 tapped | "I've got you." NOT SHOWN; the row NOT SHOWN; warm air +482 | x14842 | the kit line was SHOWN first at x5278 (before x5500), so the row is a repeat (the ruling) | yes |
| 4-2 tapped, a second play (page3/) | "I've got you." **+124**; the row NOT SHOWN; warm air +418 | x14777 | the kit line was shown first at x5241, so the row is a repeat | yes |
| 4-3 untapped | fern +39; mist +524 | x20098, 602 px before the shrine. The Heartbloom card came in over it at 2.0 s (past its minimum) | — | yes |
| 4-3 tapped | fern +104; mist +441 | x20117, 583 px before the shrine; then the Heartbloom card | — | yes |

- On tapped plays the kit line reaches the card BEFORE the row's spot (the cards ahead of it clear faster), and the ruling makes the row
  a repeat. On the untapped play the row wins.
- "I've got you." was missing in the first tapped head play and shown at +124 in the second. None of the new code touches it: item 3
  acts only on lines that NAME a thing, and goal-next only on the shrine's line. I read it as a bot-run difference (the gap tip, a move
  tip, held the card from x3793).
- **The wind's first line missing on 4-2's tapped head plays: NOT my change; base drops it the same way under the same timing.**
  - Shown with a spy bot that taps EVERY card after 4 s and logs the queue (tools/pagebot-queue-tapall.mjs).
  - The same play on base 217e7ea6a and on head fa3eec972 (page4/):
    - On both, "I've got you." (with the tap hint) holds the card 12.2-18.1 s / 12.3-18.3 s.
    - "Gusts blow on a beat." waits from 13.2 s / 13.4 s.
    - The next card goes up at 18.1 s (base: the kit chime) / 18.3 s (head: the row, by item 3).
    - The wind line leaves the queue 1.5 s later (19.6 s / 19.8 s), at that card's minimum time. It is NEVER shown, on base or head.
  - What drops it is NOT pinned to a file:line. It is not DotSay.keep's same-mech drop: the wind line's mech is 'gusts', the row's and the
    kit's 'chimes'. Its timing is the next card's minimum.
  - The earlier base and ba1e4c7a2 tapped plays showed it because that bot cleared "I've got you." sooner.
- 4-4 untapped on fa3eec972 (page5/), all four laid lines shown:
  - ropes +116; chimes +30; horn +124; "Somebody's..." **+76** (base +68).
  - The goal line at x20305, 665 px before the shrine (base: 240).
  - 0 rescues, 0 hits. The same lines in the same order as base.

### Real page plays, lessons ON, adult Normal sideways, fresh save, base 217e7ea6a vs head ba1e4c7a2 (before the rulings)

Tools: tools/plays4.sh.
- UNTAPPED uses ENG-QUEUE3's spy bot; only the "I'll wait" card is tapped.
- TAPPED uses DIRECT-48's bot (tools/pagebot-tapped.mjs, a copy); every card is tapped once read.
- Each log ends with ENG-QUEUE3's laid-line check. Logs: page/<stage>-adult-normal-sideways-lon-<untapped|tapped>-<base|head>.txt.
- tools/compare.py page prints each card's first showing, base vs head.
- Every play reached the shrine with 0 rescues, 0 lives lost and 0 hits.

| Stage, cards | Laid lines (base → head) | The goal line (base → head) | Other differences | Worse? |
|---|---|---|---|---|
| 4-2 untapped | "I've got you." +336 → +235; "Hear the chimes?..." (x5500) NOT SHOWN on both; warm air +528 → +510 | x15125 → x14869 (the shrine x15400) | the flag lesson at x10651 → x11963; the climb-down at x11232 → x6494 (78 s). At 37 s the base bot stood on that trunk's top (y2123) and the head bot did not (y2197): the bot's path. Only one shrine on 4-2, so the new pick cannot fire mid-stage | no |
| 4-2 tapped | +569 → +483; NOT SHOWN on both; +464 → +464 | x15118 → x14810 | the trunk grab at x11568 → x14206 and the flag on the way back: the bot's path | no |
| 4-3 untapped | fern +39 → +31; mist +524 → +505 | **never (still waiting at the end) → x20043**, 657 px before the shrine (x20700) | none: every other line in the same order within 130 px | no, better |
| 4-3 tapped | fern +215 → +39; mist +524 → +496 | **never → x20172**, 528 px before | the climb-down and the gap tip in the other order (x1439/x3840 → x3840/x1559): the bot's path | no, better |
| 4-4 untapped | ropes +61 → +116; chimes +34 → +26; horn +80 → +120; **"Somebody's..." +68 → +200** | x20730 → **x20267** (the shrine x20970: 240 → 703 px before) | the same lines in the same order. The whole run sits ~0.5 s later from the horn on (horn 45.9 → 46.4 s, "Somebody's" 54.0 → 54.6 s, flag 60.1 → 60.7 s): play-to-play timing, as ENG-QUEUE3 saw on 4-3. My queue change only starts a level's line SOONER (over a repeat) | one laid line 132 px later, from timing; named, not hidden |
| 4-4 tapped | +144 → +134; +34 → +18; +32 → +52; +60 → +16 | x20756 → x20353 (214 → 617 px before) | the same lines in the same order | no |

- All 12 plays reached the shrine with 0 rescues, 0 lost and 0 hits.
- On 4-3 the goal line is seen on head and never on base.
- On 4-2 and 4-4 it comes earlier on head: 300-460 px before the base's place.

## 4-8 kid Easy sideways fresh (the collar teach before x3260): not mine (the lead's ruling, 6:26 PM)

What stands in for it, CHECKED: queueThree 4b and 4c, 4-8's opening as queue lines with DIRECT-48's page timings.
- At 240 px/s the base starts the collar teach at x3168, up 267 ms before the keeper's must line cuts it. That is the page's
  pattern: x3832 after the must.
- The head starts it at x2856, up 1,567 ms, before the must at x3224.
- The scratch trees and their parents, never pushed:
  - wt-48b: 217e7ea6a + d12899647;
  - wt-48: ba1e4c7a2 + d12899647;
  - each with -X theirs, plus one commit dropping a duplicate `chimed` line.
  - They do not type-check, so they were not used.
- Why no merge: t-direct-48 d12899647 sits on e0b7ba89a, before ENG-QUEUE, QUEUE2 and QUEUE3's queue work. A merge has 37 conflicted
  files; `-X theirs` gives 0 markers but 57 tsc errors. tools/play48.sh runs the play once a real merge exists.

## Found, not mine

- **4-2 on base:** the kit's "Chimes! Wind's coming." is queued at x5121-x5379 and waits behind the wind's first line and "I've got
  you." until x6676-x6991, past the first chime (x5950). Item 3's rule now drops it when the row comes. Where no laid row names the
  chimes, the kit line's own wait is still a queue question (ruling 1).
- **A hazard's first tip shown 13 px past its gap holds its 5 s reading time** (1-1 RealPlay, x31000). The goal line now goes over it
  after its minimum time. Other lines still wait behind it.
- **The page bots' route is not repeatable run to run** (4-2's trunk and flag lessons, 4-3's two opening tips). Compare plays by the
  laid-line check and the line order, not by every lesson's x.
- I read the lead's 6:16, 6:26 and 6:59 PM messages only at 7:05: they sat unread in this session's queue while I worked.
- The plays job hit the session's 30-minute background limit during 4-4's head plays, and 4-4 was re-run on its own.

## Learned

- A card's clock restarts when Dot lands (dotGuide.ts onScreen). A card cut "unseen" in her flight comes back as the same words:
  read any "said twice" on the page with that in mind.
- A level branch on an older engine line cannot be proven against a queue fix by a scratch merge. Ask for the merge first, or prove it on
  queue lines with the page's timings.

## Hours and cost

- 6:03 PM to 7:39 PM ET (date): 1 h 36 min. Over the 1 h 15 budget, inside the 1 h 45 stop. The overrun is the lead's two later
  rulings, read at 7:05.
- Cost: get_session reports no figure for this session; not known here.
