# ENG-W3LOOK-g REPORT (t-eng-w3look-c; the remaining gates on 20a9e9b05, FREEZE, land on 'your turn')

**EXACT NEXT STEP** (stamped STAMP by `TZ=America/New_York date`): NEXTSTEP

Head 8c7a1843b = code 20a9e9b05 (`git diff 20a9e9b05 8c7a1843b` touches only reference/qa-reports/ENG-W3LOOK-f/). Line worktree b3c361eee
(node_modules shared, package-lock identical).

## Gates this box ran (each file in this folder; every claim has its counts line)
- **clipcheck ALONE** on head: `PASS (83 known) (515 s)`, EXIT 0 (clipcheck.txt).
- **buildcheck ALONE**, 1-1 Normal p95 budget 150 ms, run one at a time on a quiet container:
  line b3c361eee: 275 / 189 / 185 ms, FAIL 3 of 3 (buildcheck-line*.txt); head: 123 / 177 / 207 ms, PASS 1 of 3 (buildcheck-head*.txt).
  Easy within budget on every run. RED, INHERITED: the base fails it on every run here; the head is not worse (median p95 head 177, line 189).
  The fix touches only the draw (protoArt.ts), not the stage build buildcheck times. Named for the lead: on this container the gate is
  noisy around its limit (head 123 -> 207 between runs).
- **ciTests.known (16 files, guarded list)** on both trees: head `# tests 114 # pass 100 # fail 14`, line `# tests 114 # pass 100 # fail 14`,
  the 14 `not ok` lines identical by name (diff empty). RED, INHERITED, files CI does not run: src/game/mixer/stumps.test.ts:40,
  src/game/mixer/support.test.ts:27, tools/validate/validate.test.ts:216/537/547/555/568, tools/validate/world1.test.ts:20/27/31/37/42/49/54.
- **CI tool line** (39 files from gates.yml:157) on head: TOOLLINE
- **tierBots** on head: TIERBOTS
- **D168 set for the fix** (the 16 src tests that import protoArt.ts, incl. groundSeams.test) on head: D168

## Not run (no claim)
- The full suite on 20a9e9b05: box f's three shards never posted totals (t-eng-w3look-c-late at 78ee2725a holds only box e's c99b800e5
  totals: 4310 tests, 4307 pass, 0 fail, 3 todo). c99b800e5 -> 20a9e9b05 changes only src/game/protoArt.ts and src/game/groundSeams.test.ts
  in src/ and tools/; the D168 set above stands in for the box, NOT for the suite. The suite on the landing tree is still owed.
- Box f's stock drawcheck and lock (lockall vs b3c361eee): never posted; ran in box f's container. Not rerun (each over this box).

## Lessons applied
gates.md: every list guarded and its count printed on the log's first line; buildcheck and clipcheck run ALONE; a red on the head run on
the base before it is called inherited; long runs as tracked background tasks with a 2 h limit; no counts, no claim (CI #93).
