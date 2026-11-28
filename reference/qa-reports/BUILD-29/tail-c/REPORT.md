# TAIL-29c: 2-9's perf gates on frozen a2d3a384b

Stamped Sat 11/28 12:43 PM ET (`TZ=America/New_York date`). Started 12:11 PM ET. Branch t-build-29-tail-c (from bb2bfbc2e). No code written; nothing landed.

## Freeze
Detached worktree at a2d3a384b, `npm ci --legacy-peer-deps` (exit 0), `chattr -R +i src tools`, with `src/game/gen2/proven` left writable.
Proof: `touch src/x.ts` gave "Operation not permitted", appending to `tools/perf/limits.json` gave "Operation not permitted", and a write to the proven folder succeeded and was removed.
Main 49fdc8cb6 ran in its own detached worktree, using the same node_modules (package.json and package-lock.json are the same on both commits).

## Verdicts (frozen a2d3a384b)
| # | gate | verdict | counts line | log |
|---|---|---|---|---|
| 1 | buildcheck (alone) | **FAIL** | normal p50 71 / p95 196 / max 219 ms OVER 150; easy p50 47 / p95 72 / max 77 ms | 1-buildcheck.txt |
| 1b | buildcheck alone on main 49fdc8cb6 | **FAIL** | normal p50 67 / p95 159 / max 180 ms OVER 150; easy p50 60 / p95 89 / max 99 ms | 1b-buildcheck-main49fdc8cb6.txt |
| 2 | kbdcheck | PASS | 127 s; 60 ✓, 0 ✗; the planted failure went red | 2-kbdcheck.txt |
| 3 | clipcheck | PASS | PASS (83 known), 510 s; clipknown.json same as main (44 entries); no new breach, no stale entry, no "could not open" | 3-clipcheck.txt |
| 4 | drawcheck (2-9 is in limits.json scenarios) | PASS | 955 s; 44 ✓ / 0 ✗ (22 scenarios x upright and sideways); `✓ 2-9 port`, `✓ 2-9 land` | 4-drawcheck.txt |

index.html vs main: one line, a null guard on the boot slab's `onload` (`if (b) b.classList.add('boot-ready')`). clipcheck passed with it.

## buildcheck A/B (the lead's rule: three runs of each tree, alternating, each alone)
The first set (5-buildcheck-ab.txt) is NOT counted. After its first run, the previous run's Chromium was still shutting down (5 processes) and the load was still falling after drawcheck.
I re-ran the set clean (5b-buildcheck-ab-clean.txt). Each run waited until no node, vite or Chromium process remained, plus 3 s.

| run | tree | normal p95 | easy p95 |
|---|---|---|---|
| 1 | main 49fdc8cb6 | 111 | 82 |
| 1 | candidate a2d3a384b | 134 | 114 |
| 2 | main | 151 OVER | 75 |
| 2 | candidate | 143 | 117 |
| 3 | main | 204 OVER | 84 |
| 3 | candidate | 169 OVER | 101 |

- **Normal:** main's range is 111-204, so the limit is 224 with the 20 ms allowance. The candidate's 134, 143 and 169 are all inside it.
- **Easy:** main's range is 75-84, so the limit is 104. The candidate's 101 is inside it; its 114 and 117 are above.

**Verdict by the lead's rule: this container's noise, not a regression.** The candidate is not above main's range every time on either difficulty. Normal's tail swings 111-204 on main alone, and main goes OVER 150 in two of three clean runs.
Named plainly: on Easy the candidate's p95 ran higher than main's in all three clean runs (101-117 vs 75-84), though always well under 150. CI's own buildcheck judges at the release.

## EXACT NEXT STEP
Lead: CI's buildcheck run on the release is the judge for buildcheck. If you want Easy's gap named before that, the next person runs `node tools/perf/buildcheck.mjs` alone, three more times on each tree, on a quiet CI-size runner.
Nothing else is open from TAIL-29c.

## Lessons applied
D51: a new stage joins every stage-walking gate (2-9 confirmed in drawcheck's scenarios). Gates.md GATE-FLAKE: a timing gate is judged alone, so the A/B with leftover Chromium was thrown out and re-run clean.

## Method update
- gates.md says drawcheck takes "about 6 min". With 22 scenarios it took 955 s (about 16 min) here. Proposed edit: quote about 43 s per scenario (both orientations in parallel), not a fixed total.
- buildcheck takes about 10 s here, not "about 3 min".
- For any A/B of a timing gate, wait until `ps` shows no node, vite or Chromium process before each run. A browser from the run before can still be closing.
