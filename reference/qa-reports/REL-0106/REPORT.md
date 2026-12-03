# REL-0106: release 0.10.6 (3-1), HANDED OVER, not green. The lead's ruling 12-03: 3-1 SLIPS to Friday (the lead's new target); no check cut.

## Where things are (every hash from git; logs in logs/, each ends EXIT n)
- **release-0.10.6 @ 0721eec5e (pushed, ls-remote equal)** = main d64312fb2 + t-kit-w3a 498acd501 (no-ff c4ba6c442) + t-eng-easy31-d
  51d5e00d0 (2735205b4) + c0a95168d finishProbe test 2 by PROPERTY (ruling 2, D151) + 304e5ab04 version 0.10.6 and What's New 'Down
  into the dark' (rulings 1 + title) + bea1966b8/0721eec5e the grotto mouth as data on 3-1's row (ruling 3; stills ACCEPTED).
- **t-rel-0106-w3scope @ 519b26859** (NOT in the candidate, it turns a red): World 3's ONE scope 'normal-w3' (flownArcs.ts, flown at
  help 0) + 3-1 `judged: 'normal-w3'` + judgedTable.test + chain.md §1. The lead's ruling (2). Waits on the ruling below.
- Parked: rel-0106-replant-prop 324a9a7fe (landed as c0a95168d), t-rel-0106-grotto 0721eec5e (landed). The unflown 3-1 search was stopped
  by PID on the slip ruling (worker 2 had finished 25/32; logs/search-unflown/).

## EXACT NEXT STEP (the full recipe: NEXT-STEP.md)
JOB 1 waits on the lead's ruling on w3-31-sig-ledge-leap (on Easy its 120 px drop-leap is past Easy's judged band 114: pipeline.ts:186-190
credits no drop; options (1) content gapPx, (2) engine gapFor credits drops, (3) brick off Easy). Then on t-rel-0106-w3scope + the fix:
registrycheck, the lock + a yield sample to the lead, ONE list rebuild, --check, stand-in, step 6. JOB 2 (R-165.649) not started: the five
shared draw sites in NEXT-STEP.md, stills before/after first. Then the full gate (tools/lane*.sh, registrycheck first), PLAY-STORE §6, 4b.

## Gate table so far (no claim without its line)
| Check | Head | Counts line | Verdict |
|---|---|---|---|
| tsc | 2735205b4, 519b26859 | EXIT 0 | PASS |
| finishProbe.test alone | 2735205b4 | tests 7, pass 6, fail 1 (test 2: seed 3 now finishes) | FAIL, fixed by c0a95168d |
| finishProbe test 2, property | 324a9a7fe (= c0a95168d's tree) | tests 1, pass 1, fail 0 | PASS |
| CI tool line (gates.yml rolled) | 2735205b4 | tests 478, pass 472, fail 5, todo 1 | FAIL: test 2 (fixed), libstage x2 (the list rebuild), registrycheck.test (3-1 drawcheck/flown), paintcheck.test 'a stage with 0 builds' (child timeout 120 s under load, status null: re-run alone) |
| whatsNew + playerText | 07f888c59 | tests 86, pass 85, fail 1 (title masks like 0.9.9's) | FAIL, fixed by the title 'Down into the dark' (not re-run on 304e5ab04: the suite covers it) |
| artUse | bea1966b8 | tests 1, pass 1, fail 0 | PASS |
| w3StartDecor plant / green | row removed / 0721eec5e | 3/1/2 EXIT 1; 3/3/0 EXIT 0 | PASS |
| lock, grotto | bea1966b8 vs 304e5ab04 | lock: 101/102 stages unchanged; 3-1 (intended): proto.w3decor; 8/8 3-1 builds that part only | PASS |
| paintcheck --stages 3-1 --layouts 4 | bea1966b8 | PASS, 200 builds of 1 stages | PASS |
| generalitycheck | bea1966b8, 519b26859 | PASS (26 literals, 26 known) | PASS |
| registrycheck | bea1966b8 / 519b26859 | FAIL: 3-1 drawcheck + flown / FAIL: 3-1 drawcheck + sheets (the brick) | FAIL |
| trial suite (low priority, 7decd298b) | 7decd298b | stopped at 1545 results: artUse (fixed) + darkBots.test ~38 + darkHarness.test (3-1 laid as a draft) | NOT A VERDICT; red |
NOT RUN on any final head: the full suite, every seed list, drawcheck, clipcheck, kbdcheck, buildcheck, build:store, tierBots, teachFirst
full, storyTipScan, tipwalk, funcheck, roadmapcheck, timecheck, knowncheck, the whole lock vs main. PLAY-STORE §6: not checked (no final head).

## Polish check
The grotto mouth at 3-1's start, seed 4 Normal, fresh load of the shipping build jDHlp1qL of bea1966b8, page errors 0:
stills/grotto-start-bea1966b8-jDHlp1qL-seed4-normal-up.jpg and -side.jpg. Pokey stands in the mouth's opening on the start log, the
glowworm threads hang inside it, the mouth sits on the ledge and wholly on stage, nothing cut; sideways the lives badge overlaps the arch's
top-left (HUD over scenery, both readable). The lead judged them at full size: ACCEPTED. The climb-down card and the exit were NOT shot:
3-1 slipped before its list was final.

## Found, not mine
- The packet's known-red list missed three kit-line reds that block a publish: artUse (grottoMouth, since bc132b13a), registrycheck (3-1
  drawcheck + flown). Root: the kit line ran targeted tests, never the full suite or registrycheck, after listing 3-1 (D157's shape).
- R-165.689 (pipeline.ts:5478, the clock assembles Easy outside withSetting('easy')): untouched.
- gapFor (pipeline.ts:186) gives a judged stage no credit for a drop: every judged DOWN stage meets it (3-1 first).

## Lessons applied
D151, D157/D168, D173, D115, D122/D123, D153, D99/D124, D109 (each named in NEXT-STEP.md's steps where it applies).

## Learned (for the next release member)
1. Run registrycheck FIRST on a candidate (seconds): it would have shown the 3-1 blockers in the first minute, before any list search.
2. The trial suite beside a 4-worker search starved the search (30% CPU each): renice the critical path (-10) from the start.
3. A flight log maps to flown rows mechanically (tools/flownrows.py reproduces 2-9's committed rows exactly): use it, never hand-type rows.

## Method update (proposed for release.md "Before the PR")
0c. registrycheck and the full suite (in shards) on the merged head BEFORE any list rebuild: a listed stage's registry misses and suite reds
change what the rebuild must be built on.
