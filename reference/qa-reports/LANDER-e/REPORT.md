# LANDER-e: one landing candidate on t-eng-w3 7004f61b9 (R-165.604 (a) thorn beds + R-165.617 flag fallback + R-165.615 the clock)

## EXACT NEXT STEP (written Sun 11/29 08:38 PM ET by `TZ=America/New_York date`)
FROZEN: code head 804ed56a5 (t-eng-w3-cand; the commits on top touch only reference/qa-reports/LANDER-e/). t-eng-w3 = 7004f61b9 by
ls-remote, NOT pushed. Every gate on 804ed56a5 is green, except 14 inherited reds in the dark files. All 14 are identical, by name and
by file:line, on 7004f61b9 (darkfiles-*.txt). One is R-165.576 (support.test.ts:27/:42), the one step 3 named. The other 13 the packet
did not expect: stumps.test.ts:40 (ENG-DYPX named it), plus 5 in tools/validate/validate.test.ts and 7 in tools/validate/world1.test.ts
(ciTests.known.json: 'fail on main too'). ASKED the lead: land with these 13 named as inherited, or hold. On 'land': ls-remote t-eng-w3
(if it moved, merge by hash and re-check the files changed on both sides); then fast-forward t-eng-w3 to the t-eng-w3-cand tip; ls-remote
equal; hash and totals to '@parent'.

## The candidate: t-eng-w3-cand 804ed56a5 (base t-eng-w3 7004f61b992fa0e6a1b10b18987da4196b686cee by ls-remote at the start)
| step | commit | what | checks (counts lines in this folder) |
|---|---|---|---|
| a | b0640816a | merge 03b7c2f39 (thorn beds (a)) by hash | tsc 0; generality PASS 26/26 known; scoped (w3Thorns, w3HurtLine, softDip, hurtFloor (the text grep), verdicts, tower, briefPits) tests 121 pass 121 fail 0 (a-scoped-b0640816a.txt) |
| b | 9d309fd0b | merge 018c391e7 (flag fallback, code 803ddd42) by hash | tsc 0; generality PASS; scoped (tower incl. the toy, flagClear, dyPx, verdicts, w3Thorns) tests 103 pass 103 fail 0 (b-scoped-9d309fd0b.txt) |
| c | f1e7e0ddb | merge 3db4b1181 (the clock) by hash | tsc 0; generality PASS |
| c' | 804ed56a5 | the clock's leftover: roll 15's natural test RETIRED (the lead's ruling) | tsc 0; glowStops + darkHarness 4 pass 0 fail (c-short-804ed56a5.txt); darkBots whole and the mutation: below |

### The conflict hunks (three, none in logic; the lead's KIT-W3a-z dry run named the same three)
1. a: `src/game/gen2/pipeline.ts:26`, the verdicts import: R-165.609 (landed) added `fallHazard`, (a) added `mustTakeVerdicts`: one line with both.
   verdicts.ts auto-merged (fallHazard :137, mustTakeVerdicts :193). The two meet in the drop kinds: (a)'s Easy moss bed is a `putback` drop
   (pipeline.ts, HURT_BEDS hurts false), and fallHazard maps `putback` to 'soft'; w3Thorns (Normal bed hurt, Easy moss soft), w3HurtLine,
   softDip and hurtFloor all green on the merge.
2. b: `reference/handoffs/engine-core.md:5`, the head sections: 0zr-DYPX (landed) and 0zr-FLAGFB at one spot: both kept, DYPX first.
   tower.ts auto-merged ((a)'s towerDescents, FLAGFB's towerFlags fallback + HARD_REACH).
3. c: `src/game/gen2/pipeline.ts:28`, the tower import: (a) added `towerDescents`, the clock added `type Route`: one line with both.

### The clock's leftover (c'), the lead's ruling in ENG-TIME-c's EXACT NEXT STEP
- RETIRED: darkBots.test 'the way on straight under a run that ends at a side wall: on Normal roll 15 the expert steps off its open end and
  reaches the shrine' (3db4b1181 :349). R-165.615's glow stops re-rolled roll 15: planted (noOpenEnd) it reaches the shrine too (138.2 s),
  so it could not fail. Its helper wall15 went with it (no other caller).
- Its green half is its own test on the STOOD case, the same found roll as the plant: wallRoll's read run ends 'shrine', no stall on the wall
  run he was stood on, never 'fell back down'. One wallRoll() search for the pair (wallOnce). The plant's asserts are unchanged.
- The mutation (tools/inspect/firsttimer.ts:1984 `const wayOn = this.downPt(p)`: noOpenEnd ignored): RED 2/2 with its cause, 275 s: both tests 'a toy roll of 1-40 whose planted stand stays on wood by the right wall over the
  shrine, and whose stand with the open end read reaches it' (no roll has the shape: with noOpenEnd ignored the planted stand reaches the
  shrine like the read one) (mut-804ed56a5.txt; reverted after, git status clean). GREEN without: darkBots whole 38 pass 0 fail, 320 s
  (c-darkBots-804ed56a5.txt; the stood green test does the search, 22.9 s, the plant reuses it, 0.3 ms). The 320 s ran beside the base
  lock (two long runs on 4 CPUs), so it is not a clean timing against the engine tip's 216 s.

## R-165.576 (step 3): `npx tsx --test src/game/mixer/support.test.ts` ALONE on 7004f61b9, no merges
tests 2 pass 1 fail 1: not ok 2 'a stone step seated on a deep bank stands; the same stone moved over air still FAILS', test at
support.test.ts:27, assert at :42, 'no seated island-earth stone in gen2 1-1 seeds 1-24' (support-base-7004f61b9.txt). The same red
LANDER-c named and ENG-FLAGFB saw untriaged: R-165.576, inherited, not from these three lanes.

## Every gate once on 804ed56a5 (tracked background tasks, two lanes, at most 2 long runs at once; the suite on an unfrozen worktree at the hash)
- the base lock: 7004f61b9 --out, 3264 builds of 102 stages, 9 m 39 s, md5 ffe18cdb (= ENG-FLAGFB's 68bd86b2 lock md5) (lock-base-7004f61b9.txt).
- the suite (CI's glob, deploy.yml:38, `--test-shard=k/3`, CI=1, on the worktree at 804ed56a5):
  1/3 tests 1403 pass 1403 fail 0 todo 0 EXIT 0, 1111 s (suite-1-804ed56a5.txt);
  2/3 tests 1497 pass 1495 fail 0 todo 2 EXIT 0, 2221 s (R-165.312 the flag placer; 4-3's wall check) (suite-2-804ed56a5.txt);
  3/3 tests 1355 pass 1354 fail 0 todo 1 EXIT 0, 1415 s (the boulder wall check) (suite-3-804ed56a5.txt).
  Harness users (dark, darkBots, darkHarness, lureBots, rootBots, rootRow, w3Lure) and the text readers are all under the glob: in.
- the CI tool line (gates.yml:157, CI=1 FORCE_COLOR=1, pipefail): tests 355 pass 354 fail 0 todo 1 (chase bots) EXIT 0, 476 s (ciline-804ed56a5.txt).
- MY GAP, found before landing: CI's glob leaves out the DARK tests the packet names (the 16 files of src/game/ciTests.known.json:
  src/game/mixer/* x6, tools/inspect x7, tools/engine/rulers, tools/validate x2), so R-165.576's support.test never ran on the candidate.
  Run as their own lanes: the 16 on 804ed56a5 AND on 7004f61b9 (darkfiles-*.txt), each red named inherited (on both) or ours.
- tierBots: tests 9 pass 9 fail 0 EXIT 0, 225 s (tierBots-804ed56a5.txt).
- the lock --check vs lock-base-7004f61b9: 'lock: 102/102 stages unchanged', 3264 builds, EXIT 0, 591 s (lock-cand-804ed56a5.txt). No shipped
  stage moved: no castBots owed (D170).
- the 16 dark files: 804ed56a5 tests 114 pass 100 fail 14 EXIT 1, 59 s; 7004f61b9 tests 114 pass 100 fail 14 EXIT 1, 58 s. The two red sets
  are identical by name and by location (comm: 0 only on the candidate, 0 only on the base, 14 on both). Every one is INHERITED:
  src/game/mixer/stumps.test.ts:40 (a log on a stump is thin...); src/game/mixer/support.test.ts:27 (assert :42; R-165.576);
  tools/validate/validate.test.ts:216 :537 :547 :555 :568 (chase outrun; route x3; beats rotten wood);
  tools/validate/world1.test.ts:20 :27 :31 :37 :42 :49 :54 (World 1's old findings: 'everything feels the same', 'nothing bites' x2,
  padding, one tempo, branches and eagles outrun). The packet's bar named only R-165.576, so the other 13 went to the lead before landing.

## Lessons applied
D59 (runs past the line named), D92 (tsc + generality + scoped tests after each merge), D151 (the plant finds its roll by property, never
a seed), D156 (generality with tsc at every step), D168 (the whole suite holds the text-reading tests and the harness users: hurtFloor ran
after merge a), D170 (the lock vs the landing base by hash; a moved shipped stage gets castBots), CI #93 (no claim without its counts line).

## Learned
- `git merge-tree --write-tree --name-only <head> <next>` names the next merge's conflicts (and lets you read the hunk with
  `git show <tree>:<path>`) while the previous merge's scoped tests still run on the tree: every hunk was understood before the merge
  touched a file, and no test ran on a tree that changed under it. Long gates run on a worktree AT THE HASH, never on the tree you edit
  (the mutation ran on the main tree only while nothing else read it).
- "The whole unit suite" is NOT CI's glob: CI's glob (deploy.yml:38) skips the 16 dark files in ciTests.known.json, where R-165.576 and
  mixer/stumps live. Proposed rule (gates.md, D168 section; dispatch-packet.md lander section): a lander's suite = the CI glob in shards
  PLUS `$(jq -r '.known[].file' src/game/ciTests.known.json)` as its own run, on the candidate AND the base, reds diffed by name. I wrote
  my lane from the CI line and missed it until the shards came back without the red step 3 had named: a red that step 3 expects and the
  gates never show is itself a sign the gate did not run the file.
- Two gate lanes as tracked background scripts, each waiting on the last run's EXIT line, keep at most 2 long runs on 4 CPUs AND start
  every gate before the box line (the base lock first, beside darkBots: it takes 9-10 minutes).
- A property-found plant's search is the cost: memoize it once per file (wallOnce) and the green/red pair costs one search (22.9 s + 0.3 ms).
- Proposed rule change (dispatch-packet.md, lander section): the lander's report names the lock JSON by md5, not the 1.7 MB file; equal
  md5s across landings (ffe18cdb on 68bd86b2 and on 7004f61b9) prove the lock base did not move, at no cost.
- Named, not run (outside this packet's gate list): timecheck (this clone is shallow; its stamps are from `date`), drawcheck/clipcheck/
  paintcheck/build/artcheck/chunkcheck (engine.ts and protoArt.ts draw changes from (a)): every one runs on the integration head before
  any test link, PR or release (law 5).
