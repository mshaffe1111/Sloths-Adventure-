# TAIL-R6-f: paintcheck, CI's three runs, on release-0.10.5's frozen head
Head: 97412bf96a79f8570d139578e0ba98afbcaae82c (`git rev-parse origin/release-0.10.5`); worktree `../f`, `npm ci --legacy-peer-deps`,
`chattr -R +i src tools` (proven/ left writable); `git status --porcelain` empty and HEAD unchanged after all three runs.
Command per run (gates.yml paintcheck job, matrix part 0,1,2): `CI=1 npx tsx tools/engine/paintcheck.ts --part i/3`, all three side by side.

| Run | Stages | Builds | Breaching stages (all known, 0 new) | Known ids seen | Verdict |
|---|---|---|---|---|---|
| part 0/3 | 34 | 2218 | 8 (3-2 3-5 3-8 4-6 5-1 5-4 5-7 6-6) | 170 | PASS, exit 0 |
| part 1/3 | 34 | 2196 | 6 (3-3 3-6 3-9 4-2 5-2 5-5) | 107 | PASS, exit 0 |
| part 2/3 | 34 | 1928 | 5 (3-1 3-7 4-8 5-3 5-9) | 106 | PASS, exit 0 |

Total 6342 builds of 102 stages; known ids seen 170+107+106 = 383 = every entry of paintcheck.known.json (383), so none is stale;
0 known depth steps (R-165.487). No EMPTY lines, no part with 0 builds. No red, so no main 49fdc8cb6 re-run was needed.
Logs: paintcheck-part0.txt, -part1.txt, -part2.txt (each ends with its exit code).
Pushback / differences from CI, named: CI installs with `npm install`, this run with `npm ci` (the brief's; lockfile-exact). gates.yml
sets no env; GitHub sets CI itself, so CI=1 was set and FORCE_COLOR was not (CI does not set it). gates.md says the known list is
429 ids; it holds 383 now (shrunk since), a stale doc number: suggest the Critic update gates.md 8c.
Lessons applied: D31 (run as CI runs it), D36 (own worktrees, ls-remote proof), D59 (no run left in the background at report).
Method update: none beyond the gates.md 8c count.
