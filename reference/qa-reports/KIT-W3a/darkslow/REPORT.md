# TAIL-DARKSLOW: why darkBots / dark.test do not finish on 3-1's kit heads (measured, no product code changed)

Heads: kit = t-kit-w3a 3af4c9866 (ls-remote at box start; newer than 530022fc2). Engine = t-eng-w3 c020ffa31 (newer than 68bd86b2).
Each in its own worktree, `npm ci --legacy-peer-deps` (CI's flag, gates.yml:30; plain `npm ci` fails ERESOLVE on both heads).

## The answer: it is NOT the bots. The LEVEL BUILD of the dark toy row never finishes on the kit head.

The toy (darkHarness.ts:22-25) is `{ ...real.kit(), manifest: { ...k.manifest, sections: [...W3_DOWN, ...W3_LEVEL] (frozen), tips: {} } }`.
On the engine tip `real.kit()` is `w3World` (no `graphs`). On the kit head the 3-1 draft row's kit is `'w3-31'` (stageTable.ts DRAFT_TABLE,
listed.ts KITS -> w3.ts:709 kitLib31), which ADDS `graphs` (ARC_31, 3-1's node string; BRIEF_31 with `dealExact: true`). The toy keeps
that graph and brief but swaps the pool back to the frozen 11 sections: the 16 sections kitLib31 adds (W3_31_GROUND, W3_31_PUFF, the
five W3_31_SIG_*) are gone. So every toy roll asks a graph for nodes the frozen pool was never built to fill.

| measure (toy row, Normal) | kit head 3af4c9866 | engine tip c020ffa31 | result |
|---|---|---|---|
| build roll 1 (probe-*-toy.log) | > 240 s, killed (exit 124) | 6.0 s, 202 platforms | kit: does not finish |
| build roll 2 | not reached | 1.9 s, 194 platforms | |
| build roll 1, toy WITH graphs dropped (scratch, nograph.ts) | 7.6 s, 202 platforms | (n/a) | finishes: the graph is the cause |
| build roll 2, toy with graphs dropped | 3.4 s, 194 platforms | | |
| darkBots.test.ts whole file, per-test timeout 300 s | cancelled at 300 s: `tests 1, pass 0, fail 0, cancelled 1` (no test finished) | 216 s: `tests 38, pass 38, fail 0, cancelled 0` | kit: hangs in test 1's build |
| darkBots test 1 alone ("the dark's skill: he stands...") | running at the line (alone-kit-t1, 5-min cap): late | 10.2 s | |

Same toy, same seed: with graphs 240 s+ unfinished; graphs removed, 7.6 s (vs 6.0 s on the engine tip: the bigger kit itself costs ~1.3x,
not 5x). Every darkBots/dark.test test that builds a toy roll (onDarkToy) pays this on its first build, so the files never finish.
The 38 per-test engine times are in logs/bots-eng.log (2.3 s to 12.1 s each).

## Also seen (UNTRACED, needs its own look)
- The REAL 3-1 draft row (kit w3-31, full 27-section pool, its graph) roll 1 Normal built by `generateStage` (probe.ts real): > 200 s,
  killed (exit 124). Box t's w3Row31 passed 6/0 on b4476d144, so either it builds another way/seed, or 3-1's real roll 1 is also very slow.
  If READY's castBots x40 build the real row through generateStage, they will hit this too.
- Where it spins: not named. The V8 tick profile came back empty (KILL lost its buffer). The candidate is the reroll loop
  pipeline.ts:5074 (`for (let it = 0; it < 24; it++)`) under the outer roll loop (rerolls ~5081-5218): each try a full lay plus its
  verdicts, every one failing a graph the pool cannot fill. That is bounded but huge, not proven a true hang.

## Not done (box cut, named)
- Each test alone x2 heads (76 runs): cut. The whole-file run with a 300 s per-test timeout gave all 38 engine times and showed kit test 1
  never finishes; two kit tests alone were started (test 1, the SHAPE 97 px dip test); results go to t-darkslow-late.
- dark.test.ts and darkHarness.test.ts were not run per test on either head. Their toy tests use the same onDarkToy build, so the same
  cause applies by the code, NOT by a run.

## For the lead (the fix is engine's, not this tail's)
The toy was meant to be FROZEN (darkHarness.ts header: "World 3's manifest FROZEN as it stands on t-eng-w3 dcccd1641"), but it inherits
whatever `graphs` the live 3-1 row gains. The frozen toy should freeze the graph too (no `graphs`, as on dcccd1641), not only sections and tips.
Logs: logs/ (bots-kit, bots-eng, probe-*-toy, probe-kit-nograph, probe-kit-real; the scratch probes as .ts.txt, never in src).
