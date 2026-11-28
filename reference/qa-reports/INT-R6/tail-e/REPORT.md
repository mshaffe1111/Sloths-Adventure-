# TAIL-R6-e: CI-only gates on release 0.10.5's frozen head 97412bf96 (Engine, attempt 1)

Frozen worktree at 97412bf96 (`chattr -R +i src tools`, `proven` left writable), `npm ci --legacy-peer-deps`, every gate run the way gates.yml's `rolled` job runs it, with `CI=1 FORCE_COLOR=1` and pipefail; logs here with colour codes stripped. No code written.

| Gate (gates.yml command) | Verdict | Numbers |
|---|---|---|
| rolled tool line (`npx tsx --test` of the 49 tool test files) | **RED** | 457 tests: 455 pass, **1 fail**, 1 todo (the known chase-bot TODO, ENG-B4); 628 s |
| `npx tsx --test tools/inspect/tierBots.test.ts` | PASS | 9/9; 287 s |
| `npx tsx tools/engine/tipwalk.ts --layouts 4` | PASS | `tipwalk: PASS`; 23 s |
| `npx tsx tools/engine/storyTipScan.ts --check` | PASS | 0 dropped over 17 stages, 158 laid lines; 15 s |
| `npx tsx tools/engine/teachFirstScan.ts --check` (full set, every proven seed) | PASS | 0 misses over 3,622 rolls of 17 stages; 1,205 s |

## The red
`tools/inspect/riverRide.test.ts:278`, "planted: with the against-the-flow skill off, the child on Normal is rescued on 2-1 (16) and loses 5+ more lives (15, 8, 6)". Seed 8, child Normal: with SKILLS.upstream on, lives 1; off, lives 2, stuck at x 19577 ("an open drop ahead, water ahead"): **1 more life, the plant needs at least 5**. The plant no longer proves the skill on that seed.
- Deterministic: riverRide.test.ts alone on the frozen head, same numbers, 27/28 (`riverRide-rerun.txt`).
- Main 49fdc8cb6 (second frozen worktree): riverRide.test.ts alone 28/28, this test ok (`main-riverRide.txt`). So the release brought it. The test file is unchanged between main and the head; the release changed the bot (`tools/inspect/firsttimer.ts`, +111) and 2-1's content (w2Sections/w2Stages, 2-1's proven list rebuilt in 74d88d23). Which one moved seed 8 is not traced (no code in this task).
- The full tool line on main: GREEN, 449 tests, 448 pass, 0 fail, 1 todo (the same TODO); 606 s (`main-rolled-toolline.txt`). The head has 8 more tests than main.

Lessons applied: D31 (CI=1 FORCE_COLOR=1, pipefail so the exit survives tee), D29 (gates on the exact head), LESSONS: a member never stops with a gate running unnamed.

Fast gates on this docs branch: knowncheck PASS; roadmapcheck and timecheck UNRUN here (shallow clone; `git fetch --unshallow` timed out at 90 s). This commit adds no R-id and no clock time.
