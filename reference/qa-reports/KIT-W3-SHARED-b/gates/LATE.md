# KIT-W3-SHARED-b: late counts (gates started before the 11:59 AM ET line, finished after it). Branch t-kit-w3-shared-late only.

Head 673cd050f (code), base 0060fbd26. Each line from its own file in this folder; a file without its `exit N` line is NOT a result.

- **Lock** (in time, 11:54): head --check vs the base's --out, `--layouts 16`: 'lock: 102/102 stages unchanged', exit 0.
- **The 16 ciTests.known files**: base 114 tests, 100 pass, 14 fail; head 114 / 100 / 14. The SAME 14 reds by file:line on both
  trees (inherited): src/game/mixer/stumps.test.ts:40, src/game/mixer/support.test.ts:27, tools/validate/validate.test.ts:216, :537,
  :547, :555, :568, tools/validate/world1.test.ts:20, :27, :31, :37, :42, :49, :54. None only on the head.
- **Suite** (CI's glob, `--test-shard=i/3`, on a clean worktree of 673cd050f):
  - 1/3: 'tests 1403, pass 1403, fail 0, cancelled 0, todo 0', exit 0;
  - 2/3: 'tests 1505, pass 1504, fail 0, cancelled 0, todo 1', exit 0 (todo: 4-3 'in the real engine: everything picked up...');
  - 3/3: 'tests 1357, pass 1355, fail 0, cancelled 0, todo 2', exit 0 (todos incl. R-165.312 the roost boa's flag placer).

## ALL GATES ON 673cd050f (12:32 PM ET): GREEN except the 14 inherited reds above. FROZEN for the gates; NOT landed (the lead's
## 'your turn'). Step 4 (the stills) is still NOT DONE (REPORT.md on t-kit-w3-shared).
- **drawcheck**: 'PASS (970 s)', exit 0; 40 stage/orientation rows all ✓, no ✗.
- **CI tool line** (gates.yml:157): 'tests 355, pass 354, fail 0, cancelled 0, todo 1', exit 0. The todo is chaseBots.test's OPEN
  'the CHILD bot on Normal reaches the fork on 2 or more of 3 seeds' (ENG-B4), as on LANDER-e's 0060fbd26 freeze (354/0, 1 todo).
