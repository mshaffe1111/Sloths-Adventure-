# ENG-W6A's turnover, Sun 12-27, 5:59 PM ET
**0.10.27** (PR #104) and **0.10.28** (PR #105) are merged. Main is `e99c7d5618a473f6ce145f4c31ded30f8db1e089`, tree 9115956041cfadd4f9fe31158ce462164322e886: the very tree that ran (run 52021024355, 37 of 37 green). Its website and APK runs both ended well.

**0.10.29 "Almost morning" (World 8 whole): on `t-eng-w6a`, frozen at the commit that carries this line.** Its full run is the one GitHub started on that commit; nothing is pushed there until it is merged. The lead opens the PR.
- In it: ENG-W6MUD's `2ac39e2134c6891248b57eeebc954b9f0122fe2b` on main `e99c7d561`; REL-52's two patches (version, clip check of every end card and every guardian's ending, a limit and one more try for each download; the waiting skies of World 8); mine: `filelist.nolevel.json` has a "going" part, and What's New keeps a level's name on one line.
- Checked before the push: types, the shipping build and its sizes, the lists of all 102 levels on the running game, tierBots (all 320 runs), 80 test files the release touches and 23 round scenery.ts, What's New both ways up.
- **The first full run, 52177662744 on 7fb87697a: 31 of 37 green, six tests red, the gates job cut at its 45 minutes.** Cured by REL-52, one cure each: dotTips (World 8 lays no dark now), fallsCount and `playRecords.ts` (a fall that cost a life was kept as a free one), flowerReach (8-9's petal out from under a step), labelSafe (8-10's door nobody sees), handMadePace (8-10 had no hand of its own), the toy page's walk (it opens a browser: `toyblank.test.ts`, in the gates job). That job has 65 minutes, its first download 12.
- What I missed: before that push I ran the tests that NAME a new level ('8-5'). These six name the world ("8-"), go through every level, or need a machine without our browser. When a world's last rolled level turns hand-made, ask for all three.
- Known, left in: the music swells in 8-10's round three as he nears that unseen door (engine.ts 5129). Door, slab and swell go together in the release after (ENG-W6MUD's note).
- After this release: find out which steps of the gates job need the whole history, and give the rest a short download.
- The gate found seven old World 8 pictures, 427 KB, that no level draws since 8-5 and 8-9 are hand-made. They stand in "going" and go out in the release after 0.10.29, with World 8's old generator.
- Also for the release after: 8-2, 8-3 and 8-5 fetch `props/puzzle-kit.webp` (547 KB) for nothing (`stageSheets.ts`, GEN2_ROOMS; ENG-W6MUD's note).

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
