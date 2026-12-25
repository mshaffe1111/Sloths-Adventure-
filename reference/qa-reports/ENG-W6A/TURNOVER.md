# ENG-W6A's turnover, Fri 12-25, 5:22 PM ET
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
