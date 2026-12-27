# ENG-W6A's turnover, Sat 12-26, 7:15 PM ET
**0.10.27** (PR #104) and **0.10.28** (PR #105) are merged. Main is `e99c7d5618a473f6ce145f4c31ded30f8db1e089`, tree 9115956041cfadd4f9fe31158ce462164322e886: the very tree that ran (run 52021024355, 37 of 37 green). When this was written its website run was queued and its APK run was going: look that both ended well.

**0.10.29: not begun, on the lead's word (no run, no join tonight).** The order, when the lead says go:
1. ENG-W6MUD gives the final hash. The newest seen is `3c2865141ca28e278b9f5bd8dfcf5e7d738b7d30`; it already has 0.10.28's tested commit `7f130bdda` under it. Take the hash they give, never the branch's tip.
2. Main `e99c7d561` goes under it. Tried here on 3c2865141: it merges with no conflict and changes no file.
3. REL-52 reads it; their clip check line and version patch go on top.
4. The checks on that very tree, BEFORE any push (`reference/methods/join.md`): types; build; chunkcheck; `node tools/perf/filelist.mjs <dist> --walk`; the list tests (anyLayout, nextFiles, fxLoad, dressLoad, dressUse); generality; What's New looked at both ways.
   - `src/game/engine.ts` moved (39 lines in, 11 out), so tierBots too, about 9 minutes; lift.ts, physics.ts and dotGuide.ts did not.
   - 8-5, 8-9 and 8-10 get hand-made files here. Find the tests that name them and check each still means what it says: `git grep -lE "'8-(5|9|10)'" -- '*.test.ts'` (42 files on 3c2865141).
5. Push the tree to `t-eng-w6a` with [skip ci]; REL-52 runs the quick gates in their full clone (timecheck and roadmapcheck cannot run in a shallow one).
6. On their word, the one push that starts the full run. The head is then frozen; the lead opens the PR.

Done so far on 3c2865141 with main under it: types pass. The build, the walk and the tests were stopped before they answered, so nothing else is known about that tree.

---
# Older: Fri 12-25, 5:22 PM ET
**0.10.25** is out (PR #102). **0.10.26** is on `t-eng-w6a-26`, frozen at `d19f04f2c11a4179a9777834a4b73b4758993401` (tree e3a499a4). Its head must not move. Full run: 51855490143, 37 of 37 green. The PR text: `PR-0.10.26.md` beside this file; the lead opens the PR.

**If that run is red**
- First run the red test on the commit before the one you suspect, so it is known whose it is.
- Held thumb: comes out by one revert of `ece8cc786` (`git revert ece8cc786`; the bots' record goes with it). Then the What's New is REL-52's `version-0.10.26-without-held-thumb.patch` (branch release-0.10.20, reference/qa-reports/REL-52/next). The bound of 0.50 stays.
- Sound pack: one revert of `08cea78d8`; the picture lists are not touched by it.
- Picture lists: recorded on `ece8cc786` (ENG-W6MUD 2cc961ca1). Any new picture needs them recorded again, AFTER the change: `tools/perf/recordfiles.mjs`.

**For the next release**
1. World 7's old generator, about 2,650 lines, goes out (the recipe is with the lead; `git rm` plus the readers that name it).
2. 2-2's ponds use a rule of their own (`pondRoom`); make it the engine's general one (ENG-BOTS2).
3. `lateCut` keeps a 1x1 canvas it does not need (ENG-LIGHT).
4. `recordfiles.mjs` should itself keep a picture only some layouts draw, and say what it dropped; this time ENG-W6MUD put six back by hand. And it must name what ANY layout of a rolled level can have: 10-9 and 10-7 lack `props/bounce.webp` in 0.10.26 (harmless: loaded as the level opens, not ahead). ENG-W6MUD has it.
5. The world map fetches a guardians' sheet, 507 KB, for one small picture of World 10.
6. 7-4's title card stands still for about 2 s on a slow machine.
7. `tools/validate/validate.test.ts`: four old reds (R-165.139), in no CI job.
8. The expert's put-backs on 1-1 stand exactly on the bound: the next change that costs him one more is red there.

**How to join** (what I learned): `reference/methods/join.md`, on `t-eng-w6a-26` and in main once it is merged.
