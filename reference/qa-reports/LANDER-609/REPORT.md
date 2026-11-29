# LANDER-609: land R-165.609 (a soft dip in a soft-pit world reads soft). Branch t-eng-609-land. Opus 5.5 xhigh

## EXACT NEXT STEP (late counts, Sat 11/28 7:47 PM ET; on t-eng-609-land-late)
FROZEN: f726e9cd (code), every gate 0 fail. HOLDING the landing push until the lead's 'your turn' (the lead's landing order: the
thorn beds, then this, then the flag fallback, then the time model). At the turn: ls-remote t-eng-w3, merge that tip by hash into
this branch, re-check the files changed on BOTH sides and their tests (scoped), fast-forward t-eng-w3, ls-remote equal, '@parent'.
Done ahead on c020ffa3 (the tip after dyPx landed, local only, to be redone on the tip at the turn): merge 7004f61b, pipeline.ts on
both sides in separate hunks, auto-merged; tsc 0; generality PASS 26/26; softDip+verdicts+dyPx+hurtFloor+towerMend+judgedTable
tests 77 pass 77 fail 0 (landing-recheck-7004f61b.txt).

## What is on the branch
- 876dff04: t-eng-flag-609-late b6869e45 (code dddefedb) + t-eng-w3 68bd86b2 (the glow marker landing) merged BY HASH; no file
  changed on both sides (`comm` of the two name lists empty); 876dff04 vs 68bd86b2 = the fix only (pipeline.ts, verdicts.ts, softDip.test.ts).
- f726e9cd: RED FOUND on 876dff04, born in the fix: hurtFloor.test.ts:332 'general by data: no engine line says what the floor IS'
  failed at :335 (verdicts.ts lines matching /thorn/i: 1 !== 0). The line is the fix's own doc comment (verdicts.ts:135 "World 1's
  thorn bed"). Count by rev: 68bd86b2 0, 900dd8ed 0, dddefedb 1, b6869e45 1. Fix: the comment names the floor by its data ("a
  manifest's `pit: 'hurt'` bed"); comment only, no code, no test, no plant touched (law 22). Told '@parent' before the edit.
  Every gate below was restarted on f726e9cd; the 876dff04 runs were stopped (outputs kept in scratch, not claimed).

## Counts (f726e9cd unless named)
- tsc 0; generalitycheck PASS (26 literals, 26 known), on 876dff04 and on f726e9cd.
- Toy + verdict tests (softDip, verdicts, towerMend, hurtFloor, judgedTable): tests 73 pass 73 fail 0 (softDip's 5 inside: :23 soft
  dip laid, :24 '#hurt' refused 'laid soft', :25 every end class, :27 the real 1-2's hurt pits read hurt; hurtFloor :332 ok).
  The first run (started on 876dff04, less judgedTable; the comment changed mid-run, so only its red is claimed): tests 67 pass 66
  fail 1, the fail hurtFloor :332 (the red above).
- Lock, 16 layouts x both settings: the tip 68bd86b2 --out (3264 builds of 102 stages, exit 0); f726e9cd --check it: '102/102
  stages unchanged', exit 0. Cross-check of the two files: 3264 keys each, 0 only on one side (lockall skips a missing key, D153),
  0 builds differ. Every shipped stage byte-identical (World 1's hurt pits did not move): no castBots needed (D170).
- Suite, 3 shards on an unfrozen copy at f726e9cd: 1/3 tests 1497 pass 1496 fail 0 todo 1; 2/3 tests 1422 pass 1421 fail 0 todo 1;
  3/3 tests 1319 pass 1318 fail 0 todo 1. Total 4238 / 4235 / 0 fail / 3 known todos (the boulder wall check x2, R-165.312), all
  exit 0 (suite-i-f726e9cd.txt). R-165.576 (mixer/support.test.ts:27) is not in the suite's glob, so it is not among these counts.
- CI rolled line (gates.yml, CI=1 FORCE_COLOR=1, pipefail) on f726e9cd: tools tests 355 / 354 / 0 fail / 1 todo (chaseBots ENG-B4);
  tipwalk PASS; registrycheck PASS (14 stages); tierBots 9 / 9 / 0; buildcheck PASS (p95 <= 150 ms); every step exit 0
  (ci-rolled-f726e9cd.txt).

## Polish check
No stills: the change is what a verdict reads plus one comment; the lock shows no drawn or laid byte moved on any of the 102 stages.

## Learned
- A test that reads source as TEXT (hurtFloor.test.ts:332's general-by-data grep, judgedTable.test.ts:148) is outside any
  import-sized D168 set: grep the changed file's PATH in *.test.ts, not only its importers, before a freeze.
- lockall --check skips a build missing from the base file; cross-check the key counts of both files beside its counts line.

## Suggestions
1. dispatch-packet.md's pre-freeze line (D168): add "and every test that names the changed file's path" (`grep -rl '<path>'
   src tools --include=*.test.ts`); it would have caught :332 in the fix's own box.
2. lockall.ts:47: count and print builds missing on either side instead of `continue` (a tool change; Engine packet).
Lessons applied: D59, D153 (lock base named by hash, both files' keys checked), D159, D168 (the whole suite, 3 shards), D170
(lock vs the tip; nothing moved), CI #93 (every claim with its counts line), law 22 (the red fixed at its root, no test touched).
