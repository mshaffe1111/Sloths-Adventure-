# ENG-W3LOOK-f late counts (code head 20a9e9b05; every gate below was running at the 1:15 PM ET line and finished after it). Stamped Mon 11/30 2:07 PM ET.

- Suite shard 1 (217 files, first src/audio/assetFetch.test.ts; holds src/game/groundSeams.test.ts: ok 800/801 are the two new plants):
  `# tests 1492 # pass 1490 # fail 0 # cancelled 0 # skipped 0 # todo 2`, EXIT 0. Its one `not ok` is the TODO test
  w1Arc19.test.ts:191 (R-165.312, the flag placer), which the runner counts as todo; no other `not ok`.
- Suite shard 2 (218 files, first src/audio/acts.test.ts): `# tests 1439 # pass 1438 # fail 0 # cancelled 0 # skipped 0 # todo 1`, EXIT 0.
- Suite shard 3 (218 files, first src/audio/adaptive.test.ts): `# tests 1381 # pass 1381 # fail 0 # cancelled 0 # skipped 0 # todo 0`, EXIT 0.
  Together 653 files, 4312 tests, 0 fail.
- Stock drawcheck (node tools/perf/drawcheck.mjs, limits.json unchanged): PASS, 40 ✓ / 0 ✗ (1220 s), EXIT 0.
- Lock: lockall --layouts 16 --out on the line b3c361eee: 'wrote 3264 builds of 102 stages'; --check on 20a9e9b05:
  'lock: 102/102 stages unchanged', CHECK EXIT 0 (the 'gen2 gained verdicts and drops (not hashed)' line is the lock's own note, not compared).
- Still NOT RUN (no claim): the CI tool line, tierBots, clipcheck alone, buildcheck alone (line + head), the 16 ciTests.known files.
Logs: *.log.gz here (each log's first line names its head).
