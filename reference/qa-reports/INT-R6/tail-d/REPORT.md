# TAIL-R6-d: every World 2 proven-seed list on release 0.10.5's frozen head
Head: 97412bf96a79f8570d139578e0ba98afbcaae82c (`git rev-parse origin/release-0.10.5`). One worktree, `src`/`tools` locked read-only (`chattr +i`, `proven/` left open), `npm ci --legacy-peer-deps`. Lists from `registrycheck.ts --lists`: 2-1 to 2-7 and 2-9 (World 2 has no 2-8 list). Each was run alone, one after the other, in one warm container: `npx tsx tools/engine/seedlist.ts <id> --check`. The log for each is `seedlist-<id>.txt`, ending with the exit code, the time taken and the head.

| List | Verdict line | Result | Exit | Time |
|---|---|---|---|---|
| 2-1 | refuse 0 of 100 listed seeds | PASS | 0 | 349 s (first in the container, cold) |
| 2-2 | refuse 0 of 100 listed seeds | PASS | 0 | 21 s |
| 2-3 | refuse 0 of 100 listed seeds | PASS | 0 | 16 s |
| 2-4 | refuse 0 of 100 listed seeds | PASS | 0 | 520 s |
| 2-5 | refuse 0 of 100 listed seeds | PASS | 0 | 18 s |
| 2-6 | refuse 0 of 100 listed seeds | PASS | 0 | 31 s |
| 2-7 | refuse 0 of 100 listed seeds | PASS | 0 | 28 s |
| 2-9 | refuse 0 of 100 listed seeds | PASS | 0 | 52 s |

**8 of 8 PASS, 0 of 800 seeds refused.** With no FAIL, step 3's re-run on main 49fdc8cb6 was not needed and was not done. The frozen tree had no changes after the runs (`git status --porcelain` empty, HEAD unchanged).
Note: 2-4 was warm but still took 520 s. It is the slowest list, so plan its CI shard around that time.
Suggestion (outside my WRITE files): `reference/methods/gates.md` row 8 says a list "under 300" fails, but the code's minimum is `SEED_LIST_MIN = 100` (`src/game/gen2/seedList.ts:29`), and every World 2 list holds exactly 100. Fix the doc line to 100.
Lessons applied: D36 (own worktrees, `git status -sb` before commit, `ls-remote` equal after push); D29 (every listed seed checked on the exact head); LAWS 3 and 5 (each verdict read from the tool's own output; every list run, none skipped).
Turnover note: not touched. This packet's WRITE scope is this folder only.
