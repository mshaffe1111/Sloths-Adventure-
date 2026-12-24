# ENG-W6A: World 7's one tree

Branch `t-eng-w6a`. Every lane sends its hash here, this is the tree that ships. CHECKED means by me, on the hash named; REPORTED is a lane's own word. World 6: `REPORT.md`.

## Worst first
- **The freeze's own checks are not in this file.** It stands in the frozen tree, and they run on that tree after it: the draw check, thingsee, the paint check, the lock, clip, keyboard, bots, seeds, build. Their results went to the lead by message, with the hash. What stands below ran before the freeze, each on the hash it names.
- **roadmapcheck and timecheck cannot run in my container** (its copy of the repository is shallow). REL-52 ran timecheck on 0a94b7c9f: PASS. Of roadmapcheck's rows REPORTED none is World 7's; GitHub's run answers it.
- **7-9 sideways is still over the bar for slow frames as a hall turns.** REPORTED by ENG-LIGHT: 470 frames over 50 ms where 4-3 has 174; it was 944 before their last cure (no sky is drawn behind solid stone). That cure is in by the lead's word, though at one of ten places 85 px differ by at most 3 of 255. The rest of the work is for the next release.
- **The hang tool does not judge three rooms** that a piece paints whole (7-4's house, 7-8's tower, 7-9's halls). They were looked at by eye.
- **Four things in live 5-3, upright, are small or faint** (a flag at x 27,941, three petals): thingsee passes them, marked "to look at". Not new.
- **Not in, by the lead's word:** the four lids in 4-9 (a shaft on Easy that nobody can leave, DIRECT-64), 607342368's push on trees (READ-1: no), DIRECT-63's 7-5 tools, the removal of World 6's and 7's old generator.

## Checked before the freeze
- Lock, 101601fe5 against the live 0.10.23 (main 1d238af0b): 2,944 of 2,944 builds outside World 7 the same.
- thingsee, e2d9be0a8: PASS on all ten levels and 5-3, both settings, both ways up; 7-6 with the sure hand's play too.
- Draw check: all ten PASS on 819c24c52; 7-4 and 7-10 on 101601fe5, 7-6 on 68fd29d0a, 7-1 on 99b8310cd, 7-9 on d1a505969.
- levels.test.ts: 16 of 16 on 0a94b7c9f. The hang tool names nothing in all ten on 99b8310cd.
- World 1's first twelve story pictures, both ways up: not a pixel changed by cf5421108.
- REPORTED by REL-52: second read clean to 0a94b7c9f; 1,257 test files on db78a544e, red only what is cured since and two old known ones.
- REPORTED by the lead: all ten levels played whole on this tree, by finger, both ways up.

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

- **Taking the gray gate out of World 7's story pictures let World 1's sun bars in** (the drawing list's last case caught whoever had none). It is World 1's own case now (DIRECT-62).
- **A join was pushed before its test had answered** (7-1's arcades: my own time limit cut the run off). It ran again at once, 24 of 24. A run that is cut off is no answer: long tests go in the background, and the push waits.
- **My picture comparison said every World 1 story had changed**; it drew two worlds at once and their forests pushed each other out of memory. The control, the same tree twice, did not catch it; one picture at a time did.

## Gates taught, never loosened
The paint check knows 7-8's tower and the old court stone as painters of their own; a planted wall nobody draws is red (`towerWallGate.test.ts`). The count of narrow landings leaves out 7-9's bare ledges, where he waits for a
hand; the same ledges without the hall are counted (`stageQuality.test.ts`).
`greenLeaf.test.ts` knows 7-7's hung creeper by its own green leaves; without them it is red.
