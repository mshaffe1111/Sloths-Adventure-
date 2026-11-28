# TAIL-R6-g: 2-1 and 2-4 bots, candidate 97412bf96 vs main 49fdc8cb6 (rule 28, D132)

**Verdict: no red.** Every bot on every seed reaches the shrine with the goal full and no rescue on both trees (360/360 rows a stage a tree,
0 errors). Every moved row is class (ii). No row moved outside the seeds ENG-QUIET-c 74d88d236 rebuilt.
Method: frozen detached worktrees (hashes checked against origin/release-0.10.5 and origin/main; src, tools chattr +i, gen2/proven
writable), `npx tsx tools/inspect/castBots.ts --stage <id> --seeds 1-40 --bots kid,adult,child,middle,expert --setting both --par 2
--rows <file>` on each tree. Rows: {main,cand}-{2-1,2-4}.jsonl (summaries .txt). Diff: `node diff.mjs main.jsonl cand.jsonl <id>`
(diff-2-1.txt, diff-2-4.txt). Frame traces: `npx tsx trace.mts <tree> <stage> <bot> <setting> <variant>...` (firstTimer harms).
## The table (base -> candidate where it moved; shrine and pass out of 40)
| 2-1 | setting | bot | shrine | pass | hits | lives | rescues | gave up/other end | stranded |
|---|---|---|---|---|---|---|---|---|---|
| 2-1 | normal | kid | 40/40 | 40 | 0 | 10 -> **8** | 0 | 0 | 0 |
| 2-1 | normal | adult | 40/40 | 40 | 0 | 0 | 0 | 0 | 0 |
| 2-1 | normal | child | 40/40 | 40 | 0 | 26 -> **27** | 0 | 0 | 0 |
| 2-1 | normal | middle | 40/40 | 40 | 0 | 14 -> **16** | 0 | 0 | 0 |
| 2-1 | normal | expert | 40/40 | 40 | 0 | 9 -> **8** | 0 | 0 | 0 |
| 2-1 | easy | kid | 40/40 | 40 | 0 | 0 | 0 | 0 | 0 |
| 2-1 | easy | adult | 40/40 | 40 | 0 | 0 | 0 | 0 | 0 |
| 2-1 | easy | child | 40/40 | 40 | 0 | 0 | 0 | 0 | 0 |
| 2-1 | easy | middle | 40/40 | 40 | 0 | 0 | 0 | 0 | 0 |

| 2-4 | setting | bot | shrine | pass | hits | lives | rescues | gave up/other end | stranded |
|---|---|---|---|---|---|---|---|---|---|
| 2-4 | normal | kid | 40/40 | 40 | 0 | 39 -> **37** | 0 | 0 | 0 |
| 2-4 | normal | adult | 40/40 | 40 | 0 | 34 -> **33** | 0 | 0 | 0 |
| 2-4 | normal | child | 40/40 | 40 | 0 | 143 -> **146** | 0 | 0 | 0 |
| 2-4 | normal | middle | 40/40 | 40 | 0 | 78 -> **85** | 0 | 0 | 0 |
| 2-4 | normal | expert | 40/40 | 40 | 0 | 99 -> **103** | 0 | 0 | 0 |
| 2-4 | easy | kid | 40/40 | 40 | 0 | 0 | 0 | 0 | 0 |
| 2-4 | easy | adult | 40/40 | 40 | 0 | 0 | 0 | 0 | 0 |
| 2-4 | easy | child | 40/40 | 40 | 0 | 0 | 0 | 0 | 0 |
| 2-4 | easy | middle | 40/40 | 40 | 0 | 0 | 0 | 0 | 0 |
## Which seeds moved, and why only those
castBots variant v plays provenSeedFor(stage, v) (stageGenerator.ts:2956; the list is gen2 seeds 1..100 in order, so v -> gen2 seed v+1,
printed from the frozen candidate). 2-1 moved on v2, v8, v27 = gen2 seeds 3, 9, 28; 2-4 on v1, v2, v7, v8, v18, v30 = gen2 seeds 2, 3, 8,
9, 19, 31: exactly the seeds within 1-41 whose plans 74d88d236 rebuilt (2-1: 3 9 28; 2-4: 2 3 8 9 19 31). Every other row is identical,
time included. Easy: no row moved but time (Easy has no water lives on either tree).
## Every moved row (all Normal; all shrine, pass, goal 1/1, rescues 0 on both trees; the only change is water lives and time)
2-1 (8 rows): kid v27 1->0, child v27 1->0, middle v27 0->1, kid v2 1->0, child v2 0->1, middle v2 0->1, child v8 0->1, expert v8 1->0.
2-4 (23 rows, lives main->cand): v1 adult 1->2, child 8->6, middle 1->2, expert 5->6; v2 adult 1->2, child 2->3, expert 2->4;
v7 kid 2->0, adult 0->1, middle 2->4, expert 3->4; v8 adult 1->0, child 4->6, middle 1->3; v18 kid 1->0, adult 2->0, child 4->6,
expert 2->1; v30 kid 1->2, adult 1->0, middle 0->1, expert 1->2. Full rows with stuck lists: diff-2-4.txt.
**Class (ii) for every one:** a fair route remains on every moved seed: every bot still clears it (shrine, pass, no rescue), and on each
moved seed at least one Normal bot clears it with 0 or 1 lives on the candidate (2-4 cand min lives: v1 1, v2 1, v7 0, v8 0, v18 0, v30 0;
2-1: 0 on all three). The lives move both ways (2-1 kid -2, child +1, middle +2, expert -1).
## Frame traces (water, one line each: tree, bot, variant, frame f, x)
- 2-1 middle v27: main none; cand f4965 x26142. middle v2: main none; cand f4512 x24904. child v8: main none; cand f8118 x24435.; kid v27: main f3006 x19766, cand none; expert v8: main f2205 x14332, cand none.
- 2-4 middle v8: main f3057 x16942; cand f3048 x16937, f4890 x23604, f4914 x22919.
- 2-4 middle v7: main f3225 x17194, f4224 x22201; cand f2880 x16947, f4224 x22064, f5232 x23574, f5253 x22938.
- 2-4 child v8: main f5622 x16996, f7905 x22121, f9486 x25186, f9513 x24422; cand f5619 x16867, f7566 x22030, f8649 x23653, f8673 x22900,
  f8754 x23220, f9258 x24350. child v18: main 4 (x16337-23620), cand 6 (x16904-24336).
- 2-4 expert v2: main f3795 x22014, f5124 x25099; cand f3054 x17154, f4224 x22158, f4644 x23729, f5121 x25208.
The drownings fall on the same water bands on both trees (x ~16.9k, ~22.0k, ~23.5k, ~24.4-25.2k): the re-laid beats move where a bot
lets go, not whether a dry route exists (the same bots clear the same seeds with fewer lives on the other tree or another bot).
Pushback: none. Unresolved: none of the packet. Turnover note: not touched (no engine code; read-only tail).## Suggestions
- A second drowning within about 1 s of the first (24-27 frames, x back about 700) shows on BOTH trees (main 2-4 child v8 f9486->f9513;
  cand middle v8 f4890->f4914, middle v7 f5232->f5253, child v8 f8649->f8673): a respawn into the bot's next let-go. Not new in 0.10.5, not
  a fail (every run passes); worth an Engine/Critic packet: trace the respawn point vs the log beat on those frames (fair to a child?).## Method update
castBots' seed n is the stage's n-th list seed counted from 0 (gen2 seed n+1 on a 1..100 list): a tail should print the gen2 seed it maps
to (trace.mts does) so a moved row is matched to the rebuilt seeds by fact. castBots takes about 5 min a stage a tree at --par 2 on 4 cores.
Lessons applied: D7/D24 (mapping read in code), D36 (own worktrees, frozen), D59 (no run left in the background), D30 (no typed times).
