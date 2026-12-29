# 8-4: the full test suite on 2d550c5fd, UNFINISHED (12-24, stopped 11:28 PM ET)

This does not count as green: three parts of six ran to their end.

| Part | State | Passed | Red |
|---|---|---|---|
| 1 of 6 | through, exit 0 | 1,628 | 0 |
| 2 of 6 | through, exit 0 | 1,498 | 0 |
| 3 of 6 | through, exit 0 | 1,538 | 0 |
| 4 of 6 | stopped by hand partway | 406 before the stop | none before the stop |
| 5 of 6 | never started | - | - |
| 6 of 6 | never started | - | - |

No test was skipped in parts 1 to 3. They took 28, 32 and 28 minutes, one after another.
The commit was checked out clean in a folder of its own, so no private helper file was in the way.

To finish it, run parts 4, 5 and 6 on 2d550c5fd (4 from its beginning):

    npx tsx --test --test-shard=4/6 src/audio/*.test.ts src/game/*.test.ts src/components/*.test.ts src/components/**/*.test.ts src/game/gen2/*.test.ts src/game/gen2/worlds/*.test.ts src/game/art/*.test.ts src/game/mixer/*.test.ts

The logs are beside this file (`zcat part1.txt.gz`).
