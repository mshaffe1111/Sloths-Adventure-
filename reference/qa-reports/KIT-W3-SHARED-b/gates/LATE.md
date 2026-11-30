# KIT-W3-SHARED-b: late counts (gates started before the 11:59 AM ET line, finished after it). Branch t-kit-w3-shared-late only.

Head 673cd050f (code), base 0060fbd26. Each line from its own file in this folder; a file without its `exit N` line is NOT a result.

- **Lock** (in time, 11:54): head --check vs the base's --out, `--layouts 16`: 'lock: 102/102 stages unchanged', exit 0.
- **The 16 ciTests.known files**: base 114 tests, 100 pass, 14 fail; head 114 / 100 / 14. The SAME 14 reds by file:line on both
  trees (inherited): src/game/mixer/stumps.test.ts:40, src/game/mixer/support.test.ts:27, tools/validate/validate.test.ts:216, :537,
  :547, :555, :568, tools/validate/world1.test.ts:20, :27, :31, :37, :42, :49, :54. None only on the head.
- Suite shards 1/3, 2/3, 3/3, the CI tool line, drawcheck: still running when this was written (see their files).
