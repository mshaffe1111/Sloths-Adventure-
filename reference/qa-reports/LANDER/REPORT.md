# LANDER (t-eng-w3 line): REPORT, attempt 1 (started Sat 11/28 3:08 PM ET)
## EXACT NEXT STEP
Landing 1 merge built: **5772463958fbce397a645a0a351c70a9e01bf53f** = 321b5673c (lure b03cb2c64 + reports) + t-eng-w3 ae212a7f
(tower fix b), merged by hash, no rebase. Frozen worktree /home/user/wt-land1 (detached at that hash, untouched).
Re-check RUNNING there (started 3:10 PM ET): tsc, generalitycheck, 3 shards over the 166 files in landing1-testset.txt; logs in the
lander session's scratchpad (tsc.log gen.log shard1-3.log, each ends `EXIT n`).
1. When all five end EXIT 0 (and `git -C /home/user/wt-land1 status -s` is empty): `git fetch origin t-eng-w3`; if the tip is still
   ae212a7f0622e5eb7c583f60487e7ac4fdd8704b, `git merge-base --is-ancestor ae212a7f 57724639` (true by construction), then
   `git push origin 5772463958fbce397a645a0a351c70a9e01bf53f:t-eng-w3`, `git ls-remote origin t-eng-w3` equal, send '@parent' the hash.
   If t-eng-w3 moved: redo steps 2-4 of Landing 1 on the new tip. Any red: stop, send '@parent' the failing test, never push.
2. Landing 2 (R-165.594 part A, t-eng-roof-wip-b 74824212358a3f583fc010efda9ef1ff9344cc0e) waits on the lead's relay of its two shard
   tails; then the same steps against the then-tip of t-eng-w3.
## Done-items
- Step 1: fetched; t-eng-w3 = ae212a7f0622e5eb7c583f60487e7ac4fdd8704b; t-eng-lure-wip-f = 321b5673c83bab04816582dc88a8dafc6f221627.
- Step 2: dcccd1641 is an ancestor of both sides. `git diff --name-only dcccd1641 ae212a7f -- src tools`: src/game/gen2/tower.ts,
  tower.test.ts. `... dcccd1641 b03cb2c64 -- src tools`: 18 files (castPlay, chimeArt, engine, lureBots/lureHarness/lureLay, pipeline,
  spore, types, worlds/w3 + w3Level/w3Lure tests, predators lure/ways/world3, tools/engine/listRules, tools/inspect/firsttimer).
  Overlap: none (src/tools and the whole tree: 0 common paths). b03cb2c64..321b5673c is reports only (ENG-LURE/). Merge clean.
- Step 3 test set (166 files): every test importing tower.ts (8), every changed test file, and every test importing a changed
  lure file except engine.ts and types.ts (their importers are the whole suite, green in the 6 shards on b03cb2c64; tower.ts does
  not touch them). Results: PENDING.
## Polish check
None: a landing writes no code and draws nothing.
## Pushback
None.
## Suggestions
None.
## Unresolved
Landing 1 push pending its re-check; Landing 2 pending the lead's relay.
## Method update
None yet.
## Turnover note
No role note: this task's turnover is this REPORT.
