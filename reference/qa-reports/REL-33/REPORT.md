# REL-33: release 0.10.7 candidate (3-3 "Footprints in a Circle")

**NEXT STEP (8:04 AM ET Mon 12-07):** waiting for the lead's GO-2 message with the t-direct-33s hash, then merge 2. DRAFT: this page
fills in as the steps finish.

Brief: `reference/handoffs/briefs-1207/rel-33.txt` on origin/ccr-30301e37-pzupmq. Branch `release-0.10.7`, cut from origin/main
2c2a49d65 (PR #82, release-0.10.6).

## Merges (each --no-ff, by hash, never rebased)
| # | Branch, hash | Merge commit | Result |
|---|---|---|---|
| 1 | origin/t-eng-split31 ab163dea3 (the CI split) | 3d6933013 | clean; its tree is byte-identical to ab163dea3 (`git diff --quiet`), since main is an ancestor of the split |
| 2 | origin/t-direct-33s (hash from GO-2) | - | NOT YET |

## Checks
| Check | On | Counts line | Result |
|---|---|---|---|
| `npx tsx tools/engine/registrycheck.ts` | 3d6933013 | PASS (18 stages each registered everywhere; 18 lists checked in CI; 247 s) | EXIT 0 |
| `npx tsc --noEmit -p .` | 3d6933013 | no output | EXIT 0 |
| `lockall.ts --layouts 16 --out` | worktree of 2c2a49d65 | lock: wrote 3264 builds of 102 stages | EXIT 0 (`logs/lockall-main-2c2a49d65.txt`, `locks/lock-main-2c2a49d65.json`) |
| `lockall.ts --layouts 16 --out` | worktree of 3d6933013 | lock: wrote 3264 builds of 102 stages | EXIT 0 (`logs/lockall-m1-3d6933013.txt`, `locks/lock-m1-3d6933013.json`) |
| lockdiff main vs merge 1 | the two files | builds 3264 vs 3264; keys only on one side 0/0; stages unchanged 102/102; `cmp`: byte-identical | PASS (`logs/lockdiff-main-vs-m1.txt`) |

lockdiff is REL-31's `probes/lockdiff.py`, copied here. Unlike `lockall --check`, it also counts build keys found on only one side.
