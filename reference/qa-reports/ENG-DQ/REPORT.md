# ENG-DQ: Dot's queue puts the level's own lines on time (every stage)

**NEXT STEP:** (filled at the end)

Branch t-eng-dq from main 717888b01, forward only, every commit [skip ci]. Brief: briefs-1210/eng-dq.txt on the lead's branch. Started
10:05 AM ET (Thu 12-10). The lead's rulings used: B with a first-time lesson coming back once (10:22 AM), 1-1's coach lines in that
rule (10:40 AM).

## What the faults were (CHECKED in the code at 717888b01 and on the page)
1. **A level's line waited behind a general tip.** dotGuide.ts:286 `rank()` put a laid line at info+0.5 = 20.5, under every general tip
   (teach 40); :584-589 a read general move tip stepped aside only for a higher kind that is not a story line (the engine's fern tip held
   to its 12 s cap); :593 a read card gave way only to a laid line (never the best with rank 20.5); cutsIn :409 let the stage's teach line in
   only over info/story, so a lesson card held it its 3x.
2. **A tip about a passed thing stayed.** Nothing in the queue knew where a tip's thing was (DotGuide.tsx:1527 the fern card, engine.ts:3613
   the fern tip, no place); the card up stayed its unread 3x or the 12 s cap. CHECKED: "shows at x848, 983, 2564, 4058" was ONE card up
   18.6 s with its +N badge growing (pagebot.mjs:120 logs a row on every change of the bubble's text); my base play with the queue's own
   events: card #2 story:F 5.3-23.9 s (x857-x4666), then the fern tip x4738-x7175, then the border line x7217 (lag 3,322).
3. **A line queued at the exit was lost.** engine.ts:3888-3909 called the clear card the moment nothing held; it waited only for a piece's
   exit moment or the cheer. The level line intends PLACEMENT (directLevel34.test.ts:79-80, directLevel35.test.ts:68), which needs fault 1
   fixed; and nothing guarded a fast player or a held queue.

## What changed (file:line on the head)
- `src/game/dotGuide.ts`
  - :302 `ownLine` (a laid story line or the stage's own teach line), :305 `general`, :308 `firstTime` (a lesson, the coach, a mechanic's
    first line); :311 `rank`: a laid line ranks just above every general tip (the stage's teach line still first).
  - :460 `ownCutIn` (called from tick :645): a level line waiting comes in over a GENERAL card once that card has been on screen its
    1.5 s minimum (GUIDE.minShowMs); at once if the card is not yet on screen (Dot still flying in: it goes back unseen, right after;
    `seesScreen` :365, set by DotGuide). Never over a warning, a must, the help ladder's line or the control test; not while danger, the
    goal card or a camera moment holds the screen. The cut card counts as seen, except a first-time lesson: it comes back once, right
    after, unless its move is done or it is stale (`again` :247, the repeat rule at :613). The tap's lesson carries to the next card.
  - :448-452 cutsIn: a general line never cuts a level's card before its reading time (once read it may, and the card counts as heard).
  - :689 a card that has had its reading time gives way to the level's next line (was: only a laid one); :682 the same for a level's move
    tip; :690 a laid story card keeps its reading time before giving way and then counts as read (was: 2 s, and lost).
  - :115 `GuideLine.pastX`, :274 `TickEnv.behind`: :608 a general tip whose thing is behind him is dropped waiting (a cut card too);
    :656 one up goes once read (not its 3x, not its cap).
  - :428 `ownPending`: a level line still to be said, or up and not yet read: what the clear card waits for.
- `src/game/dotBehind.ts` (new): `thingBehind` (500 px past it, the way the stage travels; never on a climb up or down), `hiddenFindX`.
- `src/game/engine.ts`: :1086 `linesHold` + :3919-3929 the clear card waits at the door while the guide has a level line to say or read,
  at most EXIT_LINES_MAX_S (:505, 10 s), a new tap ends it (read at the frame's start, :1977-1981), the wait kept out of the stage's
  time (exitHeld); :3634/:3637 the fern tip and its reminder carry the find's x (`GuideOpts.pastX`, :511).
- `src/game/dotLines.ts`:194/:308 `pastX` through engineGuideLine; `src/App.tsx`:892 passes it on.
- `src/components/dot/DotGuide.tsx`: :285 `linesHold`, hooked onto the engine each frame :983; :287 `behind`, in the env :1044; :311
  `seesScreen`; :1543 the wayside fern card carries the hidden find's x; :575/:336/:345 engine lines' `pastX`.
- Tests: `src/game/dotOnTime.test.ts` (19, the queue's rules), `src/game/dotOnTimeEngine.test.ts` (4, the real engine: the exit wait and
  the fern tip's place). Rewritten to the lead's ruling (they asserted the old "never cut a lesson mid-read for the stage's teach line"):
  dotTeach.test.ts:49, dotTeachRank.test.ts:43 and :60, storySeen.test.ts:80.

## The proof
(filled at the end)

## Found, not mine
(filled at the end)

## Learned
(filled at the end)

## Minutes and cost
(filled at the end)
