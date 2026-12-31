# ENG-W6LEAF: turnover, Wed 12-30, 10 PM ET

**Done:** the dead kits (`dead-kits/LIST.md`): f3724bc4f8, 0f00cfd34b and 50b7e0401b are in ENG-W6MUD's joined tree 8ea1227d21. The memory check and its cure (`memory/MEMORY.md`).

**Open, in this order:**
1. **The memory cure, cd66466a1dce35f0e7c6b743fe144d2ccacda588 on 8ea1227d21.** Checked there: tsc, and 299 of 304 tests in the 41 files it touches. The 5 red ones are red on the bare 8ea1227d21 too (next point). Still to do on the joined tree: the lead's three conditions again, with the final guardians, and the draw check.
2. **Five tests red on the bare 8ea1227d21** (for ENG-W6MUD): `firstKit.test.ts` (2-10 asks for World 1's sheet), `levelHolds.test.ts` twice (1-10 asks for goldsnake and 5-10 for spider and lay none; World 5's soldier), `stageSheets.test.ts` (`boss:4`), `stageManifest.test.ts` (a lair with `kit:1`).
3. **2-10 and World 1's sheet (14.6 MB):** the new ferry has no `st.boss`, so `firstKit.ts` holdsFirstKit counts what his data lay. Look on the screen whether he draws a piece of it; if not, a lair is to be known by its objective, not by `st.boss`. The other new guardians do not ask for it.
4. `enemies/sovereign-atlas.webp`, `w7/crumble.webp` with the breaking shelf's code, `crackPerches` and its test: whether anybody still uses them, now that 4-10 and 1-10 are in.
5. **The guard sheets:** pack `story/hd/guard-*.webp` anew with only the frames still drawn; every scene that uses one compared to the pixel before and after, upright and sideways.
6. After 0.10.32: the four pictures kept one release (`wayOut.ts`) go.

**An idea, not begun:** every story fetches and unpacks the whole cast (about 250 MB), also where only Pokey and Dot stand in it. If it asked only for those in its pictures, the scenes would be light too.

**First thing next time** (the lead, 12-30, 10 PM: the memory cure "is a candidate for 0.10.32"; "green = in"): read the messages; lay cd66466a1d on the then closed hash (ad3754b181 plus the morning's commits); draw check with it; the stories of 5-10, 6-10 and S-1; look once whether the five red tests are green in ad3754b181, as ENG-W6MUD says. Then points 3 to 5.

**Also mine, small, before the join closes:** `storageKeys.test.ts` is red (ENG-W6MUD, 10:15 PM): `sloth_card_from` and `sloth_card_back`, which my title card (0f00cfd34b, `notThere.ts`) writes, are on no list. Put both where they belong (what they are, whether a cleared save takes them along), one commit on the closed hash. Missed because I ran the tests of the files I changed, not the one that reads every file for its keys: whoever adds a storage key runs `storageKeys.test.ts`.
