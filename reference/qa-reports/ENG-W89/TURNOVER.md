# 8-9 "Come!": where it stands (ENG-W89, Fri 12/25, 5:35 PM ET)

Branch `t-eng-w6basket`. The level page: `reference/design/v2/w8-9-level.md`.

- **Painted page** (`python3 tools/testlink/build.py --toy w89p`): the lead's YES for Matt was for 54abd2465. The newest hash adds three small cures of DIRECT-58's second look: the old one lifts his head as he comes near the road; the moth's face at the edge never lies on a little one's face; "Stay awake, Pokey. Call them!" goes when they are all over.
- **Longer wood, gray** (`--toy w89`): the restless pair, the long log, the littlest carried home. Played whole by touch on the built page by a script, not by a person. DIRECT-58 plays it next.

## Next, in this order
1. What DIRECT-58 says to the longer wood. Then its paint: a long log 470 wide and 95 high with a low way through (the short one is `slate-burrow`), the littlest asleep on his back (ART-W6, once the gray holds).
2. DIRECT-58's second look, the rest: no "...hm?" while her bubble has the turn (3), he hides the small door at the end (4), the old one's face alone in the door (5), 3 s till his legs show (7).
3. ART-W6: roots over the pit's straight edge (their first next time). The great dark one is wrapped in her wings since 9335c9f0b, in.
4. The real level, one commit, after ENG-W6MUD's PATTERN.md (`t-eng-w6mud`, reference/qa-reports/ENG-W6MUD/w8-join/): `direct/level89.ts`, the row in stagePlan (`stealth`, `untimed`, end), goal "Through the Monarch's wood. Don't wake Dot.", third star "Dot has slept through" (`star` on the piece, counted and tested), journal line, `w8gray` at 9 in FAR_BY_STAGE[8], recordfiles, `directLevel89.test.ts`, everybody who names '8-9'.
5. Rows for the new pictures in the inventory (cubs, slate-*, moth-*, bigone*, lidfur).

## Not checked
A phone. The shipping build and chunkcheck with the new pictures. The full suite: on c32e8a31e parts 0, 1 and 2 of 0 to 7 are green (3,615 tests), then stopped for the day. On the newest hash only the tests around the level.
ENG-LIGHT measured the painted level at 0.52 to 0.58 of 4-3's middle frame: nothing to make cheaper. Their one wish, the finest filter for the cubs, is in.

## Good to know
- The play script: `PAGE=tools/testlink/dist-toy-w89 node tools/testlink/woodplay.mjs 8-92 <up|side> <SECONDS behind, 0.35> <normal|easy> [stills]`; `FROM=pair` begins at the new places, `FIND=1` fetches the old one.
- On the dev server 8-92 hung in the script; on the built page it runs. Cause not looked for.
- `tools/testlink/build.test.ts` left 200 MB in /tmp at every run and filled the disk; it cleans up after itself now.
