# LANDER-c: land the dark words 47b7953e on t-eng-w3, then R-165.603 329b1672 (on the lead's relay)

## EXACT NEXT STEP (draft; restamped at the line)
(filled at the line)

## Landing 1: the dark words, t-eng-darkw-land 47b7953e4fddef91c9c3d488fe4febaf36d6df51 (a3abcf27 + e55091bc): HELD, NOT pushed
- Worktree /home/user/wt-land47, detached at 47b7953e; npm ci --legacy-peer-deps EXIT 0; frozen (chattr -R +i src tools; -i gen2/proven).
- The D168 set re-derived on the tree (merge base ae212a7f; 29 src/tools files changed either side; 252 test files that are or import
  one): identical to ENG-DARKW box5/land-set-47b7953e.txt (diff empty; evidence/land-set-47b7953e.txt). Split 84 / 80 / 88 (split -n l/3).
- generalitycheck on frozen 47b7953e: "68 engine files (222 exempt under the engine folders), 26 literals, 26 known / PASS", EXIT 0
  (evidence/gen-47b7953e.txt). tsc EXIT 0 is ENG-DARKW's (box5/land-tsc-47b7953e.txt).
- seedlist 1-1 --check on frozen 47b7953e: "the verdicts refuse 0 of 161 listed seeds / PASS (161 seeds, each clean on both settings)",
  EXIT 0, 4:15-4:20 PM ET (evidence/seedlist-1-1.txt).
- ONE RED, shard 2: src/game/mixer/support.test.ts:27 'a stone step seated on a deep bank stands; the same stone moved over air still
  FAILS' -> assert at :42 'no seated island-earth stone in gen2 1-1 seeds 1-24'. Run ALONE (--test-name-pattern) it is red on 47b7953e,
  a3abcf27, e55091bc (t-eng-w3's tip), ae212a7f (the merge base) and f6c18672: INHERITED, older than both sides (evidence/support-alone-5trees.txt).
  It is known NOT_IN_CI debt: src/game/ciTests.known.json:25-26 ("outside CI before the t-int-engine merge (debt: bring it in once it
  passes; 8 of these files' tests fail on main too...)"); deploy.yml:38's suite glob has no src/game/mixer/. It is in the D168 set because
  it imports gen2/pipeline.ts (dynamic import, :29). No test changed (law 22). Sent to '@parent' with the ruling asked: push or hold.
