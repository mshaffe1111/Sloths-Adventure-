# ENG-QUEUE4: the goal line seen on 1-1, and a repeat never pushes a teach line past its thing (Dot's queue)

Engine lane, a fresh session. Brief: reference/handoffs/briefs-1215/eng-queue4.txt (the lead, 12-17 evening).
- Start **6:03 PM ET** (date). Budget 1 h 15; hard stop 7:48 PM.
- Base **217e7ea6a** (origin/t-eng-queue3, the lead's start message). Branch **t-eng-queue4**. Head **ba1e4c7a2** (code), logs and this
  report after it.
- Inherited reds, by the lead's ruling, named and not chased: storyNoTwice #3 and mistLook "2 shown, 390x844" (#7 in its file).

## What changed (file:line, on ba1e4c7a2)

**Ruling 3: the goal line is picked when the shrine first comes on screen, and nothing harmless holds it.**
- lessons.ts:417 `GOAL_LESSONS` ('shrine'): the stage's goal is seen before the end of the stage or never.
- lessons.ts:518 pickLesson: the shrine is picked when it is ON SCREEN and ahead of him. It was picked only within NEAR.thing (340 px).
- engine.ts:8142 lessonTick: the lessons' 6 s breather does not hold the goal's lesson back (as the swing's is not held).
- lessons.ts:609 its line is `soon`: it does not wait out Tips' 30 s gap or busy limit.
- lessons.ts:614 its line comes in over a card up the way a hazard's first line does (`hazard`; ENG-QUEUE ruling 1's cut-in: not over a
  must, a warning, another hazard's first line or the level's own teach card, and only after that card's minimum time).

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

## Item 3: 4-2's "Hear the chimes? A gust is coming. Ride it!" (x5500) is dropped as a repeat of the kit's chime teach. STOPPED here (the lead's call)

- dotSay.ts:53-58 (ENG-CHIME): a line that names its thing (`named`, thing 'chimes') is not queued while another line about that thing is
  up or waiting.
- The kit's "Chimes! Wind's coming." (w4.chime, thing chimes) was queued at x5149 and was still WAITING when the row came at x5508.
- So DotSay.allows drops the row before the queue.
- REPORTED, from ENG-QUEUE3's base queue spy log (page/4-2-adult-normal-sideways-lon-base-c609c46d2/queue.json): the row has the engine's
  send at x5508, but no queue push. The kit line was pushed at x5149/x5176 and shown at x6685.
- My own 4-2 plays below show the same.
- Whether the row stays, and whether the kit line should be the one that goes, is level data and the lead's call (rule 3).
- Found on the way, not fixed: the kit line that "won" was shown ~1,100 px after it was queued.

## Why no bot plays 1-1's opening (one line)

TOOL, REPORTED from the bots' own rescue notes in ENG-QUEUE3's logs (not chased): the opening's banks are a double jump high ("the way on
is 253 px up", middle bot at x2216; the adult "fell back down from here 3 times" at x283), and the first-timer bots fall back from them.
I read it as the bots' climbing at a step taller than one jump, not an engine fault. I did not test that claim. For proof, a RealPlay
play of 1-1's last stretch stands in (below).

## Bar

(filled in below as each run ends)
