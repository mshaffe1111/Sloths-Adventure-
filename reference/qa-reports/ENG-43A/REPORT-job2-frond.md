# ENG-43A job 2: the frond's runtime test gets its own toy (code head ac8e3fde7, base ae51d398c, branch t-eng-frond41)

Brief: `reference/handoffs/briefs-1214/eng-43a-j2.txt`. It rides 4-1's release, so it is not on t-eng-43a: 4-1's release must not
carry 4-3's pieces.

## What changed (file:line on ac8e3fde7)
- `src/game/direct/frondHarness.ts` (new): toy 4-34 with a stand, a 600 px gap and a far floor. It lays one frond, its spot and its
  bridge, with no level's data. On 4-1's config.
- `src/game/direct/lay.ts`: `DirectLevel.patience` and `withPatience` add a toy's own patience spots and their platforms after its rows,
  as `DirectLevel.rooms` adds its kit rooms. On this base no row lays a frond; it is never a level's.
- `src/game/direct/registry.ts` (directStage) and `src/game/threadFixtureStage.ts` (TOYS, buildThreadFixtureStage) apply the hook. The
  toy is listed as `frond`.
- `src/game/w4Runtime.test.ts`: the frond test now plays the toy, not `RealPlay('4-1')`. What it checks is word for word the same: half
  way, not yet; leaving stops it; the rest finishes it; he walks onto the bridge. No level id in code: generality PASS.
- If job 1's patience rows (t-eng-43a: lay.ts Beat.patience, toy 4-32's frond) land later, a row can lay this toy's frond and the hook
  can go. When the two branches meet, this toy may be replaced.

## The proof (paths under reference/qa-reports/ENG-43A/ on t-eng-frond41)
| bar item | counts line | log |
|---|---|---|
| RED on ae51d398c + t-direct-41 a6dadf329 (the new 4-1) | `not ok 1 - the frond (4-1) ...` `error: "Cannot read properties of undefined (reading 'find')"` `# tests 1 # pass 0 # fail 1` | frond-redgreen.txt |
| GREEN on that scratch with ac8e3fde7 merged (clean auto-merge, tsc EXIT 0) | `ok 1 - the frond (its toy) ...` `# tests 1 # pass 1 # fail 0` | frond-redgreen.txt |
| GREEN on ac8e3fde7 alone | `# tests 1 # pass 1 # fail 0` | frond-redgreen.txt |
| plant: the frond never unrolls (patience.ts) | `not ok 1 ...` `error: 'the rest of the wait unrolled it'` | frond-redgreen.txt |
| generality | `generality check: 103 engine files ..., 26 literals, 26 known` `PASS` | frond-redgreen.txt |
| touched set (89 files, 3 chunks run two at a time, each appended when green) | `# tests 246 # pass 246 # fail 0`, `# tests 275 # pass 275 # fail 0`, `# tests 313 # pass 312 # fail 0` (1 todo), each EXIT 0; 89 `# file` lines | touched-ac8e3fde7.txt |
| lock vs ae51d398c's own record (one run on ac8e3fde7, --check lock-base-ae51d398c.json) | `lock: 102/102 stages unchanged` EXIT 0: a toy moves no stage | lock-head-ac8e3fde7.txt |

## Found, not mine
- None new. Job 1's chunk 5 named four inherited reds in tools/validate/validate.test.ts; that file is not in this job's touched list.

## Learned
- A test that plays a live stage for an engine piece breaks when that stage is rebuilt. Put an engine piece's runtime test on its own toy
  from the start.

## Hours
GO at 9:41 PM ET (the lead's queue). The RED/GREEN was in by 9:48 PM. The touched set ended at 9:59 PM.
