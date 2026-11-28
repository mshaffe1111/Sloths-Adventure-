# TAIL-R6-c: World 1 seed lists on release-0.10.5 frozen head 97412bf96 (Engine)
Head: `git rev-parse origin/release-0.10.5` = 97412bf96a79...; detached worktree, `chattr -R +i src tools` (proven/ left writable); tree clean after (`git status` empty).
Lists: `registrycheck.ts --lists`, the 1-x ones = 1-1..1-9 (9). Run one after another in one warm container, `seedlist.ts <id> --check`.
| List | Verdict line | Result | Time |
|---|---|---|---|
| 1-1 | refuse 0 of 161 listed seeds | PASS | 179 s (cold, first list) |
| 1-2 | refuse 0 of 100 | PASS | 59 s |
| 1-3 | refuse 0 of 100 | PASS | 28 s |
| 1-4 | refuse 0 of 100 | PASS | 125 s |
| 1-5 | refuse 0 of 150 | PASS | 112 s |
| 1-6 | refuse 0 of 100 | PASS | 824 s |
| 1-7 | refuse 0 of 100 | PASS | 222 s |
| 1-8 | refuse 0 of 100 | PASS | 47 s |
| 1-9 | refuse 0 of 100 | PASS | 177 s |
Done-items 4/4: every World 1 list 9/9 PASS, 0 refused of 1,011 seeds; all exit 0; logs `seedlist-1-x.txt` here. No FAIL, so no main 49fdc8cb6 rerun.
Pushback: none. Suggestions: gates.md row 8 says "a list under 300" fails, but the code's floor is `SEED_LIST_MIN = 100` (src/game/gen2/seedList.ts:29); fix the doc. The cold-first timing (9.5-14 min) didn't happen: 1-1 took 179 s and 1-6 took 824 s.
Unresolved: none. Miss (own): 1-3 was first started with a shell `&`, not a tracked background task; it was killed (no log kept) and rerun properly. Turnover note: not in this packet's WRITE files, so not touched.
Method update (gates.md row 8): the slow list isn't always the first. Time each list on its own and don't plan the box around the "first list is cold" figure. Lessons applied: D36 (own worktree, `status -sb` names the branch, ls-remote equal).
