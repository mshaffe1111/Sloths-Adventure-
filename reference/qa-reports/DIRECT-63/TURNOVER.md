# DIRECT-63, turnover, Fri 12-25 (written 5:47 PM ET)

**Where it stands.** 0.10.26's final tree is `d19f04f2c11a4179a9777834a4b73b4758993401` (ENG-W6A, t-eng-w6a-26); my part of it: the small sheet of everyday effects, music that stops, the sound pack in two, the test link's lists. 4-3 on it: 26.7, 26.7, 26.1 s (0.10.25: 32.1 to 32.2). Told the lead and ENG-W6A.

**For the release after 0.10.26** (the lead's GO, 12-25), on t-direct-63, based on 0c358e4b5, NOT yet on 0.10.26's final tree:
1. `b0e616bf2df84d670c575b00a7a77ce288804d4b` the painted backdrop of the menu he has left stops at his tap. Test `src/components/title/titleLine.test.ts`.
2. `ff6ccf4da4ae973bfcf6581ab689a07f9d584153` and `47ab0320ecfcbbcf90db747e563fa5fa854cfa75` (they belong together) the puzzle sheet only for 3-5, 3-8, 3-9 among Worlds 3 and 4. Tests `kitUse.test.ts`, `kitEvents.test.ts` (the lead's extra row: pebble, wanted fruit, parade, set off by hand; it found that 3-6 still fetched it).

**One run each, 0.10.26 against both cures** (1.6 Mbit/s, empty phone):

| | 0.10.26 | with the cures |
|---|---|---|
| 4-3 | 26.8 s | 23.6 s |
| 7-1 | 25.5 | 24.2 |
| 6-2 | 28.3 | 28.2 |
| a new player's 1-1, from Start | 28.4 | 29.8, NOT a fair figure, see below |

**1-1 is slower only through my own recording**: my fresh lists name `boss-fx` for 1-1, 507 KB; ENG-W6MUD's do not, and are right (no roll of 1-1 draws from it, 120 of its 483 seeds looked at). What on the way into 1-1 asks for it while the recorder watches I have not traced.

**Next, in this order**
1. Both cures onto 0.10.26 as released (cherry-pick the three commits).
2. The lists: take 0.10.26's `stageFiles.json` and take `props/puzzle-kit.webp` out of 3-1, 3-2, 3-3, 3-4, 3-6, 3-7 and 4-1 to 4-9. My recording of all 102 levels showed no other change from the cures (besides `props/bounce.webp`, which comes and goes by the roll in 9-1, 9-9, 10-9). Then `recordfiles.mjs --check` over all.
3. In the built game with those lists: does any of the 15 still fetch the sheet? (The row so far runs in the engine, not in the page.)
4. The table the lead ordered: all levels once, before and after. About 70 s a run, so near 4 hours one after another; first try whether two at a time give the same figures for 4-3.
5. Not run on the cures: the whole suite, the draw gate, clipcheck.

**Seen on the way, not begun**: `w4-props` (656 KB) in 4-3 shows one fern on the first screen, and only sideways; `hero-atlas` (443 KB) is fetched on the title for every level, and showed nothing in 4-3's first screen.

**Tools**: `NEXT-FILES/scripts/`: `walkkit.mjs` (every platform and every view of a level in the built game; needs a build whose puzzleArt.ts notes each piece drawn), `blank.mjs` (the first screen with one file blank), `hear.mjs` (which sounds start, with the second half held back). They hold this container's paths. `tools/perf/nextcheck.mjs --stay s` notes what comes in after he stands.

**Learned**: read the mail before every long wait (the test link's fault lay 22 minutes); look that a build is there before the clock is started on it (twice today, 20 minutes); a figure from a blank file is the most a cure can win, not what it will.
