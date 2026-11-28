# LANDER (t-eng-w3 line): REPORT, attempt 1, HANDOVER at the 28-minute line (Sat 11/28 3:08 to 3:36 PM ET)
## EXACT NEXT STEP (the next lander starts here; ReadNotifications first; messages to '@parent')
Lead's ORDER (relay at 3:30 PM ET): land the LURE first, then R-165.594 (A) right after, both by the lander; the dark words after.
**Landing 1** merge: **5772463958fbce397a645a0a351c70a9e01bf53f** (321b5673c + t-eng-w3 ae212a7f, by hash, clean). Frozen worktree
/home/user/wt-land1 (detached there, `git status -s` empty at 3:30 PM). Done on it: tsc EXIT 0, generalitycheck PASS, shard 1/3 of
landing1-testset.txt (166 files) 454/454 fail 0. Shards 2/3 and 3/3 were STILL RUNNING at handover (only a TODO "not ok" so far:
w1Arc19 R-165.312, todo at dcccd1641 too). If the container is gone, re-run them in a fresh frozen worktree at 57724639:
`npx tsx --test --test-shard=i/3 $(cat reference/qa-reports/LANDER/landing1-testset.txt)` for i = 2 and 3, in the background.
1. Both green and the tree still clean: `git fetch origin t-eng-w3`; tip still ae212a7f0622e5eb7c583f60487e7ac4fdd8704b ->
   `git merge-base --is-ancestor ae212a7f 57724639` -> `git push origin 5772463958fbce397a645a0a351c70a9e01bf53f:t-eng-w3`;
   `git ls-remote origin t-eng-w3` equal; send '@parent' the hash. Tip moved: redo L1 steps 2-4 on the new tip. Red: stop, report.
**Landing 2** (R-165.594 A, frozen t-eng-roof-wip-b 74824212358a3f583fc010efda9ef1ff9344cc0e; lead relayed ALL GREEN: tails a
759/662/749, b 685/725/619, 0 fail; lock 102/102; tower 126/126; seedlist 1-4). Pre-checked: its base is ae212a7f; its src/tools
change vs ae212a7f is tower.ts + tower.test.ts only; the L1 merge side vs ae212a7f is the lure's 18 files; overlap NONE.
2. After L1 lands: in a fresh worktree at the then-tip of t-eng-w3 (57724639 if unmoved), `git merge --no-ff 74824212358a...` by hash;
   re-print both sides' `git diff --name-only <mergebase> <side> -- src tools` (overlap = stop); on that frozen tree tsc,
   generalitycheck and the same 166-file set (tower's 8 importers + the lure files' importers) in 3 background shards; all green ->
   fast-forward push to t-eng-w3 (`--is-ancestor` from the tip), `git ls-remote` equal, send '@parent' the hash.
## LANDER-b: L2 LANDED (3:59 PM ET). t-eng-w3 = e55091bcabd61d56c01ef8371f34395bafd2c47f. EXACT NEXT STEP: none for the lander.
- L1 (box 1): t-eng-w3 = 5772463958 (lead's GO 3:38 PM ET, ls-remote checked). L2 = R-165.594 (A): a branch at 74824212 with
  5772463958 merged in by hash (--no-ff, clean) = e55091bc; fast-forward 57724639..e55091bc (`--is-ancestor` OK); `git ls-remote` equal.
- Overlap vs ae212a7f: tower side tower.ts + tower.test.ts; lure side 18 files, no tower file: NONE.
- Frozen worktree /home/user/wt-land2 at e55091bc (`git status -s` empty): tsc EXIT 0; generalitycheck PASS (26 literals, 26 known);
  landing1-testset.txt (166 files; all 8 tower importers `grep`-checked in it) shard 1/3 455 pass 0 fail; 2/3 440 pass 0 fail 2 todo
  (the known R-165.312 roost boa and ENG-B4 child chase bot, both TODO before this merge); 3/3 425 pass 0 fail.
## Done-items
- L1 step 1: fetched; t-eng-w3 ae212a7f0622e5eb7c583f60487e7ac4fdd8704b; t-eng-lure-wip-f 321b5673c83bab04816582dc88a8dafc6f221627.
- L1 step 2: dcccd1641 is an ancestor of both. Tower side (src/tools): gen2/tower.ts, tower.test.ts. Lure side: 18 files (castPlay,
  chimeArt, engine, lureBots/lureHarness/lureLay, pipeline, spore, types, worlds/w3 + w3Level/w3Lure tests, predators lure/ways/world3,
  tools/engine/listRules, tools/inspect/firsttimer). Overlap none (whole tree too). b03cb2c64..321b5673c: ENG-LURE reports only.
- L1 step 3 set (landing1-testset.txt, 166 files): every test importing tower.ts (8), every changed test, every test importing a
  changed lure file except engine.ts/types.ts (their importers are the whole suite, green in the 6 shards on b03cb2c64; tower.ts
  touches neither). tsc 0, generality PASS, shard 1 454/454; shards 2-3 pending (above).
- L1 step 4: NOT done (waits on shards 2-3). L2: overlap pre-check only.
## Polish check
None: a landing writes no code and draws nothing.
## Pushback
None. Note for the lead: the 166-file set leaves out the engine.ts/types.ts importers, as reasoned above; say so if you want the full suite.
## Suggestions
A landing's re-check set should be a script (tools/engine/importers.mts: the changed files on each side -> test files importing them)
so every lander picks the same set; today each picks it by hand.
## Unresolved
L1 push and L2 entirely: handed over at the time line.
## Method update
gates.md could name the D168 re-check set rule (direct importers; the whole-suite hubs engine.ts/types.ts covered by the side's own shards).
## Turnover note
No role note for the lander: this REPORT is the turnover.
