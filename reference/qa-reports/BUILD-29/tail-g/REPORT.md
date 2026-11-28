# TAIL-29g: 2-9's seed lists 1-5..1-9 on frozen a2d3a384b (gates only, no code)

Stamped 12:49 PM ET, Sat 11/28 (from `TZ=America/New_York date`). Branch t-build-29-tail-g from ffed6234f. Role: content, effort high.

## Frozen tree
`git worktree add --detach /home/user/frz-a2d3 a2d3a384b`, node_modules linked, then `chattr -R +i src tools && chattr -i src/game/gen2/proven`.
Write refused (proved): `echo x > src/zz.txt` and `echo x >> tools/engine/seedlist.ts` both gave "Operation not permitted". After the runs: HEAD still
a2d3a384b1bbf5f126fbcdf9244b4b602b06e9be, `git status --short` empty. The art branches (art-director, art-raw-2026-11-07) were fetched the way deploy.yml:37 does.

## Verdicts (`npx tsx tools/engine/seedlist.ts <s> --check`, one at a time, in series)
| list | verdict | counts line | ran |
|---|---|---|---|
| 1-5 | not run here | stopped about 20 s in on the lead's word: already PASSED on a2d3a384b in TAIL-29b (150 seeds). Not a result from this box | - |
| 1-6 | PASS | the verdicts refuse 0 of 100 listed seeds; PASS (100 seeds, each clean on both settings) | 12:28:48 to 12:42:27 PM ET (cold compile included) |
| 1-7 | PASS | the verdicts refuse 0 of 100 listed seeds; PASS (100 seeds, each clean on both settings) | 12:42:27 to 12:46:08 PM ET |
| 1-8 | PASS | the verdicts refuse 0 of 100 listed seeds; PASS (100 seeds, each clean on both settings) | 12:46:08 to 12:46:53 PM ET |
| 1-9 | PASS | the verdicts refuse 0 of 100 listed seeds; PASS (100 seeds, each clean on both settings) | 12:46:53 to 12:49:25 PM ET |

No red, so nothing was re-run on main 49fdc8cb6. Full logs: seedlist-<s>.txt here (.log is gitignored; the .txt files are exact copies).

## Timing (for gates.md's "about 2 min a list")
1-6, the first list in a fresh container, took 13 m 39 s; the next three took 3 m 41 s, 45 s and 2 m 32 s. The cold compile and cache
warm-up land on the first list, so a container's first list should be budgeted at about 14 minutes, not 2.

## Docs gates before push
roadmapcheck PASS, knowncheck PASS, timecheck PASS. In the shallow clone, roadmapcheck and timecheck fail as "couldn't run" (they need the
full history), so I ran `git fetch --unshallow` first.

## Lessons applied
D30/D42 (every time is pasted from `date`), D36 (`git status -sb` before the commit, `git ls-remote` equals HEAD after the push), D53 (fast docs
gates before a docs push), and dispatch-packet's frozen-tree rule (chattr, with proven left writable).

## Method update
- Worked: the frozen tree and a single serial chain with 2-minute `until` waits. The lead's mid-run skip of 1-5 cost about 20 s.
- Failed: `git add` of *.log is refused by .gitignore. Save logs under .txt names from the start. A container's first seedlist run is about 14 min, not 2.
- Edit proposed for the lead (gates.md row 8 time column): "about 2 min a list warm; the first list in a fresh container about 14 min".

## Exact next step
None for this box: 1-6..1-9 PASS on a2d3a384b, and 1-5 PASSED in TAIL-29b. The lead folds the four counts into the BUILD-29 gate table.
