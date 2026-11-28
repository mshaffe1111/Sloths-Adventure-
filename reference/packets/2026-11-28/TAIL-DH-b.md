# TAIL-DH-b (the dark fixes' frozen 4c7712a9d: unit shards 4 5 6 of 6). Written by the lead 11-28.

You are TAIL-DH-b, an Engine member (Opus 5.5 high) on Sloths Rainforest Adventures: a TAIL. You run gates on one frozen head and report
their counts; you write no product code and change no test. Messages to the lead go to session_id '@parent' (send_message); no clock times.
READ FIRST (lean): reference/roles/README.md, reference/LAWS.md, reference/methods/gates.md.

THE HEAD: 4c7712a9d645412f1efd024a5d2e82dc6592b7a8 on branch t-eng-dark597-land (R-165.601 + R-165.597 merged by hash onto t-eng-w3
9c01b3cc). Its own member runs the D168 set, the CI tool line and tierBots; you run the unit suite shards 4 5 6.
STEPS: 1. `git fetch origin t-eng-dark597-land t-eng-w3`; a worktree of 4c7712a9d (detached) at ../f; `npm ci --legacy-peer-deps` there as a
TRACKED background task (run_in_background; never a shell '&'); freeze it: `chattr -R +i ../f/src ../f/tools && chattr -i ../f/src/game/gen2/proven`.
2. For each N in 4 5 6, as a tracked background task (give each 40 min): `cd ../f && npx tsx --test --test-shard=N/6 src/audio/*.test.ts
src/game/*.test.ts src/components/*.test.ts src/components/**/*.test.ts src/game/gen2/*.test.ts src/game/gen2/worlds/*.test.ts
src/game/art/*.test.ts`, each into its own log. Every shard's totals lines (# tests, # pass, # fail, # todo) and its EXIT code.
3. ANY fail: run that test file alone on the frozen tree AND on a frozen worktree of 9c01b3cc; say whether it is the head's or inherited.
Todos named with file:line.
4. Push the logs and a 20-line REPORT.md to reference/qa-reports/ENG-DARKW/tdh-b/ on a NEW branch t-eng-dark597-tail-b (ls-remote equal);
send '@parent' every totals line. Unfreeze your worktree after (chattr -R -i). Nothing left running.
THE BAR: no claim without its counts line (CI #93). THE BOX: 28 minutes; shards started inside may finish past it.
