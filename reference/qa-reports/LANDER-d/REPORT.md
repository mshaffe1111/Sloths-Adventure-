# LANDER-d: land R-165.603 329b1672 on t-eng-w3 47b7953e (merge by hash, its D168 set + the CI 'rolled' line, fast-forward)

## STATUS: LANDED (stamped Sat 11-28 5:51 PM ET by `TZ=America/New_York date`). No next step.
- t-eng-w3 fast-forwarded 47b7953e..9c01b3cc: `git push origin 9c01b3cc:refs/heads/t-eng-w3` (no force) printed
  "47b7953e..9c01b3cc"; ls-remote before = 47b7953e4fddef91c9c3d488fe4febaf36d6df51, after = 9c01b3ccdee09b9f72f49bb06982badb0133882c
  (5:50 PM ET). The box line was 5:25 PM ET; it ran 25 min over, on the lead's go (its 5:30 PM ET reply).
- The merge: t-eng-dark603-land 9c01b3cc, parents 329b16729c (R-165.603, frozen) and 47b7953e4f; `git merge --no-ff` by hash, no
  rebase, clean (spore.ts auto-merged). Merge base f6c18672.

## Gates (frozen worktree: npm ci --legacy-peer-deps EXIT 0; chattr -R +i src tools; -i gen2/proven; a write to src/x refused)
- tsc --noEmit -p .: no output, EXIT 0 (evidence/land-tsc.txt). generalitycheck: "68 engine files (222 exempt under the engine folders),
  26 literals, 26 known / PASS", EXIT 0 (evidence/land-gen.txt).
- D168 set: 24 src/tools files changed on either side of f6c18672 (evidence/land-changed.txt); 195 test files that are or import one
  (evidence/land-set.txt; the method of LANDER-c's land.sh and ENG-DARKW tr/importers603.mjs), split 67/63/65 (`split -n l/3`).
  Shard 00: "# tests 432 # pass 432 # fail 0 # cancelled 0 # todo 0", EXIT 0.
  Shard 01: "# tests 526 # pass 525 # fail 0 # cancelled 0 # todo 1", EXIT 0. Todo: src/game/gen2/worlds/w1Arc19.test.ts:191 (R-165.312).
  Shard 02: "# tests 569 # pass 567 # fail 1 # cancelled 0 # todo 1", EXIT 1. Fail: src/game/mixer/support.test.ts:27 (assert :42 'no
  seated island-earth stone in gen2 1-1 seeds 1-24') = R-165.576, the lead's named inherited red: alone "# tests 2 # pass 1 # fail 1"
  on 329b1672 AND on 47b7953e (evidence/support-alone-*.txt). Todo: tools/inspect/chaseBots.test.ts:110 (the child bot reaches the fork
  1 of 3). LANDER-c's other two todos (w4RealReach.test.ts:26, w4Runtime.test.ts:392) are not in this set (nearer merge base).
- The CI 'rolled' line (gates.yml:157, exact text read from the yml, 39 files; CI=1 FORCE_COLOR=1, bash -e -o pipefail per step;
  evidence/rolled.sh, rolled.txt.gz): test line "# tests 355 # pass 354 # fail 0 # cancelled 0 # todo 1", EXIT 0 (todo chaseBots:110);
  tipwalk --layouts 4 EXIT 0; registrycheck EXIT 0; tierBots.test.ts "# tests 9 # pass 9 # fail 0 # cancelled 0 # todo 0" EXIT 0;
  npm install --no-save playwright@1.63.0 EXIT 0; buildcheck under load (4 lines on 4 cores, load ~14) FAIL "normal: p50 71 ms, p95 189
  ms, max 208 ms ... OVER 150 ms"; ALONE on 9c01b3cc (load 3.9): "PASS / normal: p50 63 ms, p95 130 ms, max 132 ms / easy: p50 45 ms,
  p95 68 ms" EXIT 0. Lead's ruling: buildcheck is not this landing's gate; R-165.545 timing noise. One step not run, named:
  `npx playwright install --with-deps chromium` (this container has 1.63.0's browser at /opt/pw-browsers; a second install is barred).

## Misses (mine, named)
1. My first rolled run took the CI line with grep `[^\n]*` (in ERE: "not a backslash or n"): it cut at "tools/e" and ran only
   library.test.ts (21 tests). Caught on the counts line, stopped, re-run from the start; rolled.sh now refuses a line under 42 words.
2. Shards 00 and 02 were launched with the background tool's default 30-min limit and stopped at 294 and 256 tests (0 new reds;
   evidence/land-run-0{0,2}-killed30m.txt.gz). Re-run 5:30 PM ET, two runners, a 2-hour limit; those are the totals above.

## Polish check: none (no screen, no product code; a landing by hash).
## Pushback: none.
## Suggestions
- A landing's long gates get the tool's longest limit (7200000 ms) from the first launch, and no more runners than cores: on 4 cores,
  2 shards + the tool line roughly doubled every wall time and turned buildcheck red. Packet line for release.md 4c: "2 shards at a
  time on 4 cores; timeout 7200000; buildcheck alone, after the shards".
## Unresolved: none. Scratch worktrees /home/user/wt-{d603,329b,47b7,lander-d} left on disk; no process running.
## Turnover note: none touched (a landing; no engine file changed).
## Learned
- A command that copies a CI line by grep checks the file count it got against the yml before it runs; a short count is the only
  sign the copy was cut.
- Set the background limit to the gate's real length up front, and keep runners to cores; under load a timing gate's red means nothing
  until it is re-run alone (here 189 ms -> 130 ms).
- Lessons applied: D59 (every gate a tracked task, waited for by its notice; none running at hand-over), D168 (the set re-derived on
  this merge's own base), CI #93 (every claim carries its counts line), LAWS 3/5/22 (no test or rule changed; the red named, not hidden).
