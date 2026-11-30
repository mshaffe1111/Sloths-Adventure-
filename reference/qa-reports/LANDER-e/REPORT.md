# LANDER-e: one landing candidate on t-eng-w3 7004f61b9 (R-165.604 (a) thorn beds + R-165.617 flag fallback + R-165.615 the clock)

## EXACT NEXT STEP (written Sun 11/29 07:47 PM ET by `TZ=America/New_York date`)
NOT FROZEN YET. Code head 804ed56a5 on t-eng-w3-cand (pushed); t-eng-w3 7004f61b9 by ls-remote, NOT pushed. Gates RUNNING on 804ed56a5 as
two tracked lanes (scratch le/laneA.sh, laneB.sh; the suite on a worktree at the hash): lane A suite 1/3 then 3/3 then tierBots; lane B the
CI tool line (gates.yml:157, CI=1 FORCE_COLOR=1 pipefail) then suite 2/3 then the lock --check vs lock-base-7004f61b9 (md5 ffe18cdb).
Next: (1) read each lane's counts line; every red named with file:line, run ALONE on 7004f61b9 (scratch worktree le/base) to name it
inherited or ours. R-165.576 (support.test.ts:27/:42) is inherited and expected in the suite. (2) FREEZE = 804ed56a5 + every totals line to
'@parent'. (3) LAND when all green: ls-remote t-eng-w3 (if it moved: merge by hash, re-check files changed both sides), fast-forward
t-eng-w3 to the candidate, ls-remote equal, hash + totals to '@parent'. Late counts go to t-eng-w3-cand-late.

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
- RUNNING: suite 1/3, 2/3, 3/3; the CI tool line; tierBots; the lock --check (counts land here).

## Lessons applied
D59 (runs past the line named), D92 (tsc + generality + scoped tests after each merge), D151 (the plant finds its roll by property, never
a seed), D156 (generality with tsc at every step), D168 (the whole suite holds the text-reading tests and the harness users: hurtFloor ran
after merge a), D170 (the lock vs the landing base by hash; a moved shipped stage gets castBots), CI #93 (no claim without its counts line).

## Learned
__LEARNED__
