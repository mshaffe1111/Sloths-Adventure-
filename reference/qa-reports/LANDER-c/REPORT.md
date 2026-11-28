# LANDER-c: land the dark words 47b7953e on t-eng-w3, then R-165.603 329b1672 (on the lead's relay)

## EXACT NEXT STEP (stamped Sat 11-28 4:53 PM ET by `TZ=America/New_York date`; box line was 4:41 PM ET, superseding the 4:37 PM ET one)
1. LANDING 1: DONE. t-eng-w3 fast-forwarded e55091bc -> 47b7953e4fddef91c9c3d488fe4febaf36d6df51 (no force; ls-remote equal, 4:53 PM ET).
2. LANDING 2 (R-165.603; the lead's relay received: TAIL-603-a 51cf1007 and TAIL-603-b c110fd19 green on frozen 329b1672): NOT STARTED
   (box spent). The tip is 47b7953e (ls-remote first). Branch t-eng-dark603-land from 329b16729c2361fa3d7870d1e62187d9c1dae59f;
   `git merge --no-ff 47b7953e` BY HASH (no rebase); merge base f6c18672 (603 side: dark.ts, dark.test.ts, darkBots.test.ts, spore.ts,
   sporeBots.test.ts); tsc; generalitycheck; the D168 set of that merge (box5/tr/land.sh's lines with MB=$(git merge-base 329b1672
   47b7953e), changed either side + importers), frozen, 3 shards, 0 fail: mixer/support.test.ts:27 is R-165.576 (named, the lead's ruling);
   the todos below are inherited; ANY other red holds it. PLUS the lead's addition: gates.yml's 'rolled' job exactly as CI (CI=1
   FORCE_COLOR=1, set -o pipefail): its :157 test line, tipwalk --layouts 4, registrycheck, tierBots.test.ts, playwright@1.63.0 + buildcheck;
   0 fail, chaseBots.test.ts:110's todo named. Push the branch; ls-remote t-eng-w3 still 47b7953e; fast-forward; ls-remote equal; every
   totals line to '@parent'. A fresh member.

## Landing 1: the dark words, t-eng-darkw-land 47b7953e (a3abcf27 + e55091bc): LANDED on t-eng-w3
- Worktree /home/user/wt-land47 detached at 47b7953e; npm ci --legacy-peer-deps EXIT 0; frozen (chattr -R +i src tools; -i gen2/proven).
- D168 set re-derived on the tree (merge base ae212a7f; 29 src/tools files changed either side; 252 test files that are or import one):
  identical to ENG-DARKW box5/land-set-47b7953e.txt (diff empty; evidence/land-set-47b7953e.txt). Split 84/80/88 (split -n l/3).
- Shard 00: "# tests 548 # pass 548 # fail 0 # cancelled 0 # todo 0", EXIT 0.
- Shard 01: "# tests 581 # pass 580 # fail 0 # cancelled 0 # todo 1", EXIT 0.
- Shard 02: "# tests 898 # pass 894 # fail 1 # cancelled 0 # todo 3", EXIT 1: the 1 fail is R-165.576 (below). (evidence/land-run-0*.txt.gz)
- seedlist 1-1 --check: "the verdicts refuse 0 of 161 listed seeds / PASS (161 seeds, each clean on both settings)", EXIT 0 (4:15-4:20 PM ET).
- generalitycheck: "68 engine files (222 exempt under the engine folders), 26 literals, 26 known / PASS", EXIT 0. tsc EXIT 0 is ENG-DARKW's
  (box5/land-tsc-47b7953e.txt; not re-run by me).
- The fail: src/game/mixer/support.test.ts:27 (assert :42 'no seated island-earth stone in gen2 1-1 seeds 1-24'). Run alone it is red on
  47b7953e, a3abcf27, e55091bc, ae212a7f and f6c18672 (evidence/support-alone-5trees.txt): inherited, older than both sides. Known
  NOT_IN_CI debt (ciTests.known.json:25-26; deploy.yml:38's glob has no src/game/mixer/); in the set only by its dynamic import of
  gen2/pipeline.ts (:29). Lead's RULING: push with it named R-165.576 (so named in ENG-CATCH-f/REPORT.md:38,153; I found no R-165.576
  line in ROADMAP.md on 47b7953e: the lead's to check).
- The 4 todos, each run alone on e55091bc with the same result (evidence/todos-alone-e55091bc.txt): src/game/gen2/worlds/w1Arc19.test.ts:191
  (R-165.312, the flag placer); src/game/w4RealReach.test.ts:26 (4-3, the wall check has no bottom); tools/inspect/chaseBots.test.ts:110
  (the child bot reaches the fork 1 of 3); src/game/w4Runtime.test.ts:392 (reports "ok ... # TODO" on BOTH trees: its body passes).
- Push: ls-remote t-eng-w3 = e55091bc; merge-base --is-ancestor e55091bc 47b7953e true; `git push origin 47b7953e:refs/heads/t-eng-w3`
  "e55091bca..47b7953e4"; ls-remote after = 47b7953e4fddef91c9c3d488fe4febaf36d6df51.

## Polish check: none (no screen, no product code; a landing by hash).
## Pushback: none on the packet. One fact for the lead: R-165.576 is not on ROADMAP.md as 47b7953e carries it (roadmapcheck's ground).
## Suggestions
- w4Runtime.test.ts:392's todo passes on e55091bc and 47b7953e: an engine packet to confirm the wall-check bottom is really fixed (or
  that the test no longer reaches it) and lift the todo, or sharpen the test. Files: src/game/w4Runtime.test.ts; done: green without todo.
- R-165.576: mixer/ tests outside every CI glob while the D168 sets reach them by import; a packet to bring src/game/mixer/ into a
  workflow once support.test.ts:27 passes (ciTests.known.json shrinks by one).
## Unresolved: landing 2 (R-165.603), not started. Scratch worktrees /home/user/wt-{a3abcf27,e55091bc,ae212a7f,f6c18672,main} left on disk.
## Turnover note: none touched (a landing; no engine file changed). engine-core.md stays ENG-DARKW's open item.
## Method update: a D168 set reaches test files no CI glob runs (by import), so a landing's set can turn up known-debt reds that the
   tip's own CI never saw. Before running the set, intersect it with ciTests.known.json and name those files' known reds up front, each
   proven alone on the tip, so the lead rules before the shards end instead of after.
## Learned
- Run each red alone on the tip AND the merge base the moment it shows (here 5 trees in ~3 min, beside the shards): the ruling came back
  before the shards ended. Count "ok ... # TODO" lines too: node's todo total includes passing todos, so the not-ok count alone misses one.
- Lessons applied: D59 (every gate waited for by its notice; none left running at hand-over), D168 (the set re-derived on the landing tree
  vs its merge base, equal to the hand-over's), CI #93 (every claim above carries its counts line), LAWS 3/5/22 (no test changed), D57.
