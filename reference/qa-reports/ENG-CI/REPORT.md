# ENG-CI: every test file run by CI, the ones failing on live fixed at their cause

Branch t-eng-ci, base main db2b3351a (0.10.10). Brief: reference/handoffs/briefs-1212/eng-ci.txt. GO 6:38 PM ET 12-12 (TZ date).
Rulings from the lead (12-12): the route rules are NOT in this job (ENG-ROUTE, after 3-9's release); world1.test.ts written as the after,
its failing checks are level findings; the CI lines go on deploy.yml and candidate.yml; the known list ends with 2 entries, each named.

## Each of the 16 files

| File | Base (db2b3351a) | Cause (kind, commit) | Fix | Head | Where it runs now |
|---|---|---|---|---|---|
| tools/validate/validate.test.ts | 38/43, fail 16, 40, 41, 42, 43 | 16: STALE, 7e40e1988 (11-15) deleted the engine's one-plan chase (proto.chase / e.chase); the reader read it and judged nothing. 40-43: never passed on main: brought in by 9b6c244bc (11-05) without the route/beats code they hold (engine-mixer abd5a588b, d272601f3), a LIVE fault in tools/inspect/route.ts | 16: the chase reader reads the laid chase (stage.chase + its piece's run); 40-43: ENG-ROUTE | 39/43 (40-43 fail) | known list, why reworded (ENG-ROUTE) |
| src/game/mixer/stumps.test.ts | 2/3, fail cond. 1 ('no log on a stump was laid') | STALE, 9deb95a5c (11-06): 1-1 is gen2; generateStage never takes the mixer path, so no stump log was found | condition 1 on the mixer's own build (buildProtoStage with its plan): 549 stump logs over 32 builds | 3/3 | deploy + candidate (src/game/mixer/*.test.ts) |
| src/game/mixer/support.test.ts | 1/2, fail 'no seated island-earth stone in gen2 1-1 seeds 1-24' | STALE, 9d9ebc947 (11-12, hop rocks are walls): no World 1 roll draws a stone with an earth body | planted: a moss stone seated on a deep bank, its footing given as terrain draws an island's earth; seated stands, lifted 60 px fails, a bank too shallow fails | 2/2 | deploy + candidate |
| tools/validate/world1.test.ts | 0/7 | STALE by its own header ("when World 1 is rebuilt this file is expected to fail: it then becomes the before"); test 7 crashed: eagleOutrun read only proto.watch, World 1's eagles are cast (enemy.kit) | written as the AFTER, the same checks the other way; eagle reader reads cast eagles | 2/7 (2, 3, 4, 5, 6 fail: level findings and the padding reader) | known list, why reworded |
| src/game/mixer/codeVariety.test.ts | 1/1 | - | - | 1/1 | deploy + candidate |
| src/game/mixer/nodePieces.test.ts | 4/4 | - | - | 4/4 | deploy + candidate |
| src/game/mixer/propSupport.test.ts | 5/5 | - | - | 5/5 | deploy + candidate |
| src/game/mixer/stillSpots.test.ts | 1/1 | - | - | 1/1 | deploy + candidate |
| tools/engine/rulers.test.ts | 8/8 | - | - | 8/8 | deploy + candidate |
| tools/inspect/analyze.test.ts | 3/3 | - | - | 3/3 | deploy + candidate |
| tools/inspect/bands.test.ts | 12/12 | - | - | 12/12 | deploy + candidate |
| tools/inspect/c1judge.test.ts | 4/4 | - | - | 4/4 | deploy + candidate |
| tools/inspect/dotRooms.test.ts | 1/1 (44 s) | - | - | 1/1 | deploy + candidate |
| tools/inspect/lookalike.test.ts | 8/8 | - | - | 8/8 | deploy + candidate |
| tools/inspect/pacing.test.ts | 10/10 | - | - | 10/10 | deploy + candidate |
| tools/inspect/routeWalls.test.ts | 2/2 | - | - | 2/2 | deploy + candidate |

Base logs: logs/base-*.txt, logs/base-summary.txt. Bisects: logs/bisect.txt (the 40-43 answer, 88ccc73a0, is spurious: the four fail on
9b6c244bc itself, checked by hand). CI minutes: the 14 together ran 82 s here; split over the 6 test shards, about 0.3 min a shard.

## What changed
- tools/validate/play.ts: `chaseRunOn`, `runningFront` (new); `chaseOutrunWith` reads the laid chase (stage.chase, its piece's run;
  `frontBehind`, `caughtInRun`); `botRun`'s chase meter (met.chaseMinGap) the same; `eaglesOf` (new) + `eagleOutrunWith`: watched stretches
  where a stage has them, else each cast eagle's own stretch, warn = 'hunt', pass = 'act' and 'recover' (the kit lands the hurt on the
  act -> recover frame: logs/eagle-stand.txt).
- src/game/mixer/support.ts `supportBreaches`: optional 4th argument `feet` (default footingsFor, as before; nothing in the game passes it).
- tests: validate.test.ts (test 16's fixture lays its chase as the game does), stumps.test.ts, support.test.ts, world1.test.ts.
- src/game/ciTests.known.json: 16 -> 2 entries. .github/workflows/deploy.yml and candidate.yml: the 14 files on the test line.

## Proof (the bar)

| Bar item | Counts line | Log |
|---|---|---|
| tsc | `EXIT 0` | logs/tsc.txt |
| generalitycheck | `PASS` (97 engine files, 26 literals, 26 known) | logs/generality.txt |
| the 14 in CI pass | `# tests 69` `# pass 69` `# fail 0` (with the touched files and ciTests.test.ts) | logs/touched.txt |
| ciTests.test.ts, known list 2 | `# pass 4` `# fail 0`; knowncheck `ciTests.known.json: 2 entries, 14 fewer than the base`, `PASS` | logs/touched.txt |
| touched run (touched.ts's own list, the accept.ts form) | first line `# touched 9649a7bfd... base db2b3351a`, 5 `# file` lines; `# tests 56 # pass 47 # fail 9`: exactly the known fails, validate.test 40-43 and world1.test's 5 (the lead accepts those 9 by hand against the known list, 12-12) | logs/touched.txt |
| the CI set (the 14 + touched's 3 CI-run files + ciTests.test.ts) | `# tests 69 # pass 69 # fail 0` | logs/touched-ci-set.txt |
| planted reds | chase: the new test on the base reader fails 'the laid chase is read'; stumps: stumpLog + 1 px, 549 breaches; support: the seated rule removed, the seated half fails; eagle: world1 test 7 on the base reader fails 'no eagle stretch read on 1-7' | logs/red-*.txt |
| lock vs db2b3351a, 16 layouts | `lock: wrote 3264 builds of 102 stages` (base, EXIT 0); `lock: 102/102 stages unchanged` (head 9649a7bfd, EXIT 0) | logs/lock-base.txt, logs/lock-check.txt |
| accept.ts | not run: tools/team/accept.ts is on no branch I can see (main, the lead's ccr-30301e37-pzupmq, history) | - |

## Level findings for the lead (world1.test.ts as the after; World 1 layout 1, Normal; not fixed here)

| Check (the after) | Today | Before (the old file's claim) |
|---|---|---|
| 1. 1-1/1-2, 1-1/1-5, 1-2/1-5, 1-5/1-6 read 80% alike or less | PASS: 0.68, 0.15, 0.33, 0.18 (max of any World 1 pair 0.68) | all four over 0.80 |
| 2. something bites, old rule: 1-1, 1-2, 1-7 | FAIL on 1-1: 33 free, 0 setback, 1 life (1-2 and 1-7 pass) | all three cost nothing |
| 3. truer rule: 1-2, 1-7 cost something; 1-1's high branches bite | FAIL on 1-1: flagged nothing bites, setback 0 (1-2: 32/0/9 and 1-7: 22/0/8 pass). Also flagged, outside the check: 1-4 (0/0/0 beats), 1-5 (40/0/3), 1-9 (41/0/3) | 1-2 and 1-7 cost nothing; 1-1 bit (setback 20 or more) |
| 4. no padding at 1-1's finish | FAIL: not measured (the reader is dead on gen2, below) | 1-1's finish over half the stage, a piece about 10 times |
| 5. some stage asks hurry and wait; most get tight | (a) PASS: 1-8 43/19, 1-9 1/2. (b) FAIL: 8 of 9 never get tight (all but 1-8) | no stage asked both; most never tight |
| 6. none of 1-5's breaking branch runs is outrun by holding right | FAIL: 9 of 11 runs outrun, none gave way under him (2 not judged: he fell) | every run outrun |
| 7. most of 1-7's eagle stretches holding right reaches hurt him | PASS: 3 of 7 reached are outrun (3000 and 4824 never see him; 20494: 4 of 6 tries unhurt); 4 bite on 6 of 6 tries; 24890 and 29556 never reached | most outrun |

## Found, not mine
- The fun validator's readers that read what gen2 stages do not lay (for ENG-ROUTE, the lead's ruling): `padding()` (tools/validate/mechanics.ts:200,
  the mixer's Finish beat); the mechanic rows 'chase' (mechanics.ts:31, `proto.chase`: 0 on every stage since 7e40e1988) and 'eagle'
  (mechanics.ts:32, `proto.watch`: 0 on cast-eagle stages such as 1-7); `met.eagleHits` (play.ts:434, counts harms with cause 'watcher'
  only; not checked whether a cast eagle's hurt carries another cause). Fixed here: the chase reader, botRun's chase meter, the eagle reader.
- The route draws moves the game cannot make (validate.test 40-42): ENG-ROUTE, after 3-9's release.
- Correction to my checkpoint (a): no file under src/ imports tools/inspect/route.ts (git grep at db2b3351a: none); it is tools-only.
- roadmapcheck: `FAIL (11)` here, the SAME 11 lines on db2b3351a (inherited: 'commit ... is not in this history or on any branch', e.g. R-165.167
  f9cafecc, R-165.204 be4085a1; likely this container's clone lacks those branches). Not mine; not fixed.
- My first commit (e8aacea10) carries the lead's session in its Claude-Session line, not mine; pushed, not rewritten (no force-push).

## Learned
- A test that searches the live stages for a piece ("no X found: the test reads nothing") goes stale silently the day the generator stops
  laying X; plant the piece, or build it with the builder that lays it, and say in the header which commit made the search empty.
- A reader of the engine's state reads a field by name; when the engine moves the thing (proto.chase to a piece, the watcher to the cast),
  the reader returns null and every check over it passes or skips. Prove each reader with a planted red on the base reader.

Hours: 0.75 (6:24 PM start, GO 6:38 PM, last run ended 7:08 PM ET; 0.5 h from GO against a 1 h 30 budget). Cost: $2.96 as get_session last
reported it (its usage was last updated 6:47 PM; the lock waits since then add little).
