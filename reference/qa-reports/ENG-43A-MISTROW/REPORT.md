# ENG-43A-mistrow: a direct level lays a mist BAND (code head a20a39071, base 419951bf1)

**What it fixes:** DIRECT-43's kit gap, ruled by the lead at 3:34 PM ET on 12-15. `lay.ts` PatienceRow had no `area` or `view`, so a
direct level's mist drew a puff over each hidden ledge, which gives the way away.

**What I found first:** the 4-32 toy did not draw one band either. Its row had no area (stillHarness.ts:48), so W4Play drew a puff over
each of its two hidden ledges (drawFront). The two puffs sat close enough to read as a band in the stills.

## What changed (file:line on a20a39071)
- **`src/game/direct/lay.ts`** (PatienceRow, from :61). PatienceRow takes `area` ({top, bottom, x0?, x1?}) and `view` ({x, y}). These
  are patience.ts PatienceSpot's own fields, the ones W4Play reads. layPatience passes them onto the laid mist spot.
- **patienceFaults refuses** (each by name):
  - a band or view on anything but a mist spot;
  - a band whose top is not over its bottom;
  - a band outside the world;
  - a stretch with one end only, or an empty stretch;
  - any hidden ledge the band does not cover (its top inside the band, under the stretch when there is one);
  - a view outside the world.
- **`src/game/direct/stillHarness.ts`** (the 4-32 toy, the bots' row). Its mist now lays one band over the gap: 150 over and 100 under
  the ledges' tops, 40 in from the gap's ends, with its view on the gap's middle.

## The proof (paths under reference/qa-reports/ENG-43A-MISTROW/)
| Check | Result | Log |
|---|---|---|
| touched (65 files, 2 chunks) | `# tests 301 # pass 301 # fail 0` EXIT 0 + `# tests 283 # pass 283 # fail 0` EXIT 0 (65 `# file` lines) | touched-a20a39071.txt |
| lock --layouts 16 vs the base's own record | `lock: 102/102 stages unchanged`, 3264 builds, EXIT 0 | lock-a20a39071.txt |
| RED/GREEN (mistRow.test.ts, 2 tests) | base `# pass 0 # fail 2`; head `# pass 2 # fail 0` | mist-redgreen.txt |
| plant: layPatience drops the band | `# fail 1`; put back, 0 files changed | mist-redgreen.txt |
| drawcheck 4-32 | `PASS (72 s)` EXIT 0 | mist-drawcheck.txt |

- **The test** (mistRow.test.ts):
  - the builder's check refuses each bad band, by name;
  - laid, the spot carries its band and view; W4Play reads ONE bank over the ledges (mistAt 1 over them, 0 well before the gap);
  - drawFront draws nothing over a ledge in front of him.
- **On the base**, the band is never laid: the faults pass silently and the spot has no area, so the test goes RED.
- **No stage moves:** 4-3 is not registered on this base, and only the toy's row changed.
- **The bots' row** (stillRow.test.ts, 15 tests) passes with the band.

## Pictures (pics/, real game, 390x844 and 844x390 at 2x)
`4-32-normal-mist-settled-*.jpg`, `4-32-normal-mist-ledges-*.jpg`, `4-32-normal-frond-bridge-*.jpg`. These are ENG-43A's own shoot43.mjs,
run with ONLY=4-32.

## Polish check
Upright and sideways (pics/), standing on its spot with the mist settled, the band is cleared around the ledges' height. It leaves
the soft haze above and below that 4-6's band leaves, and the band covers the gap only, fading past its ends.

There is no still of the band THICK, before it settles: shoot43's 4-32 shots are all taken after he stands on the spot. The tests
prove that state instead (mistAt 1 over the ledges, and no puff drawn over them). If you want that state on screen, it is a 5-minute
still.

Written 3:56 PM ET.
