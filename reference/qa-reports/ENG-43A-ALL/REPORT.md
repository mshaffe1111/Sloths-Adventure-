# ENG-43A-all: the integration head for DIRECT-43 (head d3f0aa8e8, base 419951bf1)

Asked for by the lead at 4:10 PM ET on 12-15. It is ONE head for DIRECT-43 to merge, holding every 4-3 engine piece accepted after the
shade commit:
- the mist row, a20a39071 (accepted 4:14 PM);
- the find, 8f0e4c1f0 (accepted at 4:52 PM; it is built on the mist row);
- the bud settle, 7f97dfa55 (accepted 4:10 PM).

d3f0aa8e8 is t-eng-43a-find2's code head 8f0e4c1f0 with t-eng-43a-settle's code head 7f97dfa55 merged in (`--no-ff`).

## The merge
- **No textual conflicts.** git merged `src/game/w4Play.ts` and `src/game/patience.ts` cleanly. I read both sides of each:
  - **W4Play's step:** the settle's `over` (on the pad, or over it in a jump) feeds stepPatience. The find's `keep` fires once, inside
    the "level crosses 1" branch, right after Dot reads `say`.
  - **Why the keep can't fire twice:** a leaf has no rise, so it never settles. A bud's bloom stays open (level 1) as its pad settles, so
    the level never crosses 1 again.
  - **patience.ts:** the find's `PatienceSpot.find` field and the settle's `PATIENCE.sink`, `sinkAfter`, `PatienceState.empty` and
    stepPatience's `over` touch separate places.
- **Checked on the union** before its runs: tsc clean; patienceFind, budSettle, mistRow, budArt and noteRow tests `# pass 18 # fail 0`.

## The proof (paths under reference/qa-reports/ENG-43A-ALL/)
| Check | Result | Log |
|---|---|---|
| touched on the union (tools/team/touched.ts 419951bf1: 7 changed sources, 212 files, 4 chunks) | **212 files, 1698 tests: 1697 pass, 0 fail, 1 todo** (chunks of 370, 381, 462 and 485 tests; every chunk `# fail 0`, `EXIT 0`). The one todo is "chase bots (OPEN, todo)" in tools/inspect/chaseBots.test.ts, unchanged since 11-15 and on the base too. | touched-d3f0aa8e8.txt |
| lock --layouts 16 vs the base's own record (the shade commit's) | **102/102 stages unchanged**, EXIT 0 (3264 builds). gen2 gained verdicts and drops, which are not hashed, as on every head since the pad. | lock-d3f0aa8e8.txt |

Each piece's own RED/GREEN, plants, drawcheck and stills are in its own lane folder: ENG-43A-MISTROW, ENG-43A-FIND2 and
ENG-43A-SETTLE.

## Method used
reference/methods/stage-piece.md for the pieces. For the merge: read both sides of every file both pieces touch, even when git merges
it cleanly; check tsc and the pieces' own tests on the union first; then run touched over the whole union and the lock, in a clean
worktree.

## Lessons applied
- **A passed branch is integrated, not just passed (D48).** Three accepted pieces become ONE head that DIRECT-43 merges, not three
  branches beside the line.
- **Check the fact before acting.** A clean textual merge was not taken as proof. W4Play's step and patience.ts were read on both
  sides, and the keep-once claim was checked against the settle (the bloom stays at level 1 as its pad sinks).
- **Every gate runs, every time (law 5).** The whole touched list and the lock ran on the union itself, not only on the pieces.

## Method update (proposed)
stage-piece.md could say: "an integration head of accepted pieces runs touched against the oldest piece's base (here 419951bf1), so one
run covers every piece's files together." That is what was done here.

Written 5:17 PM ET on 12-15.
