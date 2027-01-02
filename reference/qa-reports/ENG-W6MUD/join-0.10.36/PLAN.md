# 0.10.36: who does what (tree B; a TRIAL: no release before Matt's word on the front page)

The hash: **7cd17cae3d8024d696c7bad5fb748be1275e3d59**. The go: 6:17 PM ET, 1-1, on the lead's word.

**THE VERSION THAT CAN SHIP: 6733617fef9bde3b1f40a4d77c24d8b872b1a198** (the lead, 1-1, 7:20 PM): the above, the 13 mended story pages, the cure of one test. As soon as its last results are in, and on Matt's word alone. A second commit with seven more pages is an offer on top; the lead takes it only if it is all green.

`bash walk/run-share.sh prepare <hash> <n>` makes the tree ready (minutes, about 6 GB); `bash walk/run-share.sh <hash> <n>` runs a share, each file on its own, the longest first: 20 to 35 minutes with nothing beside it. First the share, then the gate: together they crowd each other out (a clip check broke off so on 1-1).

| Who | Share (226 files or so) | Then |
|---|---|---|
| ENG-W5H | 1 | paint check, whole: `npx tsx tools/engine/paintcheck.ts` |
| ENG-W5T | 2 | draw check `--part 1/3` |
| ENG-W6HERD | 3 | draw check `--part 2/3` |
| ENG-W5G | 4 | draw check `--part 3/3` |
| ENG-STEPFOOT | 5 | clip check as GitHub's browser draws letters: `LETTERING=ci node tools/perf/clipcheck.mjs`; keyboard check; the .test.mjs of gates.yml |
| ENG-W6LEAF | 6 | clip check as it is |
| ENG-W6A | 7 | roadmapcheck and timecheck on a full clone; the store build |
| ENG-W6MUD | | types, build, quick gates, frontcheck, lists walked, lock, buildcheck; 9-5, 9-7, 8-6 with the pad; the pause leaf |

A red is read, not run away: is it on main 85371ac5ba too? Then say so. Nobody changes a test. The answer to ENG-W6MUD: hash, counts, every red by its name with the first lines of its log, what was skipped.
Gone on purpose since 0.10.35: src/game/heroStudies.test.ts (the action studies are out, ENG-W6A), src/game/newLookSoon.test.ts (its tag is out, MENUS); title/carvePlan.test.ts moved to src/front. 14 test files are new.
Tree A, the same without FRONT: 6b4f9ca49c9b477a42012cd2363b15815e0c995c. On it, by ENG-W6MUD: clip check in both letterings PASS (one of them on the hash a small story commit before), draw check of 9-5, 9-7, 8-6, 7-3, 7-6, 1-1 PASS.
