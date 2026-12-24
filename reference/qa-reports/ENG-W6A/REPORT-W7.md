# ENG-W6A: World 7's one tree

Branch `t-eng-w6a`. Every lane sends its hash here, this is the tree that ships. CHECKED means by me, on the hash named; REPORTED is a lane's own word. World 6: `REPORT.md`.

## Worst first
- **NOT FROZEN.** Waited for: 7-6's last paint with 7-3's last cures (ENG-W6MUD), 7-1's gateway on top of it (DIRECT-64), 7-4's loose stones before the two friends (DIRECT-58), the two commits about the thumbs
  (ENG-W6LIGHTS, after READ-1's go), 7-8's skies. 0.10.23 comes into this tree when it is merged.
- **The whole suite has not run on this tree by me.** REL-52 runs it (1,257 files on db78a544e). My 41 key files on 52fb9dbef: 40 green; the one red was 7-3's pace, cured since.
- **7-1 to 7-10 have not been held against the live game's speed as one**: ENG-LIGHT walks them.
- **World 8's bots, tierBots and the seed lists have not run on this tree.**
- **6-7's level check takes 45 s** (a loaded machine; the others under 2.5 s). It is no new thing: it did before the newest check, and it is the slowest part of levels.test.ts.
- **buildcheck was red here, 417 ms of 150, and means nothing yet**: three other heavy jobs ran beside it. It has to run alone.

## What went wrong, and what holds it now
- **A holy figure stood in the paint of World 7** (a fallen Buddha's head in the near strip, and others). ART-W6 had covered them on 12-23, the strips were never copied into the game, and five new hours were made from the
  uncovered ones. Found when the lead had me list what waits in `reference/art`. Covered in all nine sets; the two sheets with figures in the slide's folder were in every build, because a name put together in code takes the whole
  folder along: they are deleted, and a test holds the six sheets the slide draws. 84 stills looked at after it.
- **A merge brought `gray` back into 7-1.** `noGray.test.ts` asks every hand-made level, its file and its build, both settings.
- **Flags stood behind painted walls in four levels of World 7 and five live ones** (ENG-W6LEAF, `thingsee.mjs`). The engine draws them after the last wall a piece paints, `seenOrder.test.ts`.
- **7-2's one climb stood in brown vines for a moment**, until its green picture was in. It is asked for as the stage starts; `greenLeaf.test.ts` asks every climb of World 7.
- **6-7's cure for a trap broke a rule of the level check** (off the plank's open end he went in under the board). The plank closes the place from wall to wall, and a test walks, drops and jumps off every 6 px of it.
- **"Reach the shrine" came over 7-3's ten chairs.** No test could see a first-time lesson land; `RealPlay.teaches()` lets them, `lessonsWait.test.ts` holds it, and a level says where it wants quiet.
- **7-4's house knew its walls by their width, 30**, and lost them when they became 48. It takes the width from the level.
- **The title card's leaf had never moved**, in any version: its animation asked for a class the icon did not have.
- **The machine ran out of memory** because the queue of a stopped test run went on by itself. `stoprun.sh` stops the queue first.

## Gates taught, never loosened
The paint check knows 7-8's tower and the old court stone as painters of their own; a planted wall nobody draws is red (`towerWallGate.test.ts`). The count of narrow landings leaves out 7-9's bare ledges, where he waits for a
hand; the same ledges without the hall are counted (`stageQuality.test.ts`).
