# Room in the test link for World 8 (ENG-W6A, Sat 12-26, for the World 8 tree of 0.10.28)
The link may hold 480 files and 40 must stay free. The number stays; the build has fewer files for the same pictures.

| Tree: small cures d3bbef9329 with ENG-W6MUD's 668e626ab (8-7 and 8-8 in) | Files | Free |
|---|---|---|
| before | 438 | 42 |
| patch 1, small scripts packed | 417 | 63 |
| patch 2, pictures nobody shows | 405 | 75 |

**Patch 1** (test link only, the live game is untouched). Each level's list of proven rolls was a file of its own, eighteen; now one a world, three. The app shell's seven files of a few KB are one. Not loaded with the title.
The price: the first World 1 level fetches 212 KB of lists where it fetched 14 to 52, on the test link alone.
**Patch 2** (the live game too, 2 MB less in the app). Shipped, and shown by no level:
- strip sets `w6ink`, `w1dusk`, `w10night`, `w10after`. They move to `src/assets/backdrops/waiting/`, a folder the game does not read; the last two were painted to wait for World 10's clear sky. A set comes back by moving it back and naming it.
- the dressing sheets of Worlds 4 to 7: hand-made levels lay none. The files stay where they are, without an address.
- `src/game/dressUse.test.ts` holds both rules: it goes red when a set or a sheet ships that no level shows. So World 8's old skies name themselves as the new levels come in.

**To join:** `git apply --index` 1, then 2; then `python3 tools/art/catalog_master.py --emit` (the generated inventory is not in the patch).

**CHECKED:** the test link's own 16 tests; its page opened and 1-1 and 2-5 started, no failed request; types, generality, known lists; the live build, chunkcheck, the picture lists (936 shipped, 210 of no level); 67 test files that read
these pictures and tables, all green but dressLoad (8-7's dressing sheet, red in 668e626ab itself, cured there in 78514af87). **NOT run:** the full suite, the draw, green and clip gates.
**How far it goes:** 8-4 costs five files, by the lead's count. Five more levels like it, with 8-4, would be thirty: 435 files, 45 free, before World 8's old pictures go. Sixty free with all of World 8 in is likely only with those: `w8sunset`, `w8dawn`, `w8night-mid`,
`w8c` and, if 8-10 gets its own, `w8`: up to nine files. If that is not enough, next are small sheets of one level packed together.
