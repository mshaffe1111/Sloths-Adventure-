# ENG-W6A: turnover, Fri 1-1, 6:49 PM ET: the small version, and How to Play page by page (for 0.10.36)
**The hash to take:** a69ff6e4ddde43a33045167f38562872c65ce8e0, on main 85371ac5ba (0.10.35) and MENUS' e6b935c183. ENG-W6MUD has it in the trial 7cd17cae3d. The tip of `t-eng-w6a` above it carries only papers.
**In it**
- The small version: the scenery's odd-sided strips come from the browser's own rounded-up half, and a cut in play waits for its strip; the old Pokey's two sheets and all that drew from them are out. On top of 0.10.35's cut 2 the tap opens the level 0.3 to 1.5 s sooner at CPU x4, 0.8 s on average (first-paint/REPORT.md).
- Cut 1 of front-24s: a page of How to Play asks for its own pictures when it is opened or next in line, never the whole book; a box shows a running Pokey until its scene is in. A new player who skips the story has 1-1's card open 7.6 s sooner at 1.6 Mbit/s, 3.7 s at 10 (front-24s/REPORT.md).
**Dropped:** ready-made copies of every sheet. They won 0.1 s and took up to 160 MB.
**Checked on that hash:** clip check in both letterings, keyboard, buildcheck, draw check 80 of 80, the tour of How to Play (210 screens; every page looked at, upright and sideways), chunkcheck, artcheck, knowncheck, generality, types. The touched tests: 198 of 200 green at the first run; the test link's build and the seed list went red because my disk was full ("no space left", "unable to write file"). The first is green again with room; the seed list's repeat was stopped for 0.10.36's shares, and share 4 has it. Five newer ones of MENUS' green too.
**On the trial 7cd17cae3d:** share 7, 228 of 228 green; roadmapcheck and timecheck on the full history PASS; the store build passes.
**Not done:** a real phone.
**Where it meets FRONT:** src/components/title/pairLife.ts loses FRONT's old loadSheet (it loses half of cut 2 otherwise), tools/perf/clipcheck.mjs needs both sides, the last test of titleGo.test.ts asks for FRONT's way.
**Next, when the lead calls the speed project:** cut 2 of front-24s first (the first screens in a file of their own). The plan for the one page of five waits: PLAN-five-waits.md. Cut 3 only if the numbers ask for it.
**Learned:** two tests set up a whole tree or build of their own (seedlist 4.7 GB, the test link's 220 MB): have 8 GB free before a long list, and read a red there for "no space" first. The joiner's run-share.sh takes node_modules from the folder it stands in: run from a worktree without them, every test that builds goes red.

---

# ENG-W6A: turnover, Thu 12-31, 7:28 PM ET: the wait from the tap to the level
**The start of the rolled stages** (below) is in 0.10.33. **Now:** first-paint/REPORT.md, the split and two cuts.
- **Cut 2 is built:** 9e6ae2dfe85c7b1d631df0db5d71d0ab68a7f6ac (one commit, 3ff9ec1448). Not in 0.10.34; the first row of the release after, with cut 1. Keep it as it is.
- **Cut 1 is not begun.** Its plan, its sheets and the px finding are at the end of the report. Lay both on 0.10.34's frozen hash first.
- Both go on Matt's test link before any release (the lead, 12-31).

---

# ENG-W6A: turnover, Thu 12-31, 4:27 PM ET: the start of the 18 rolled stages, joined for the release after 0.10.32

**State:** laid on ENG-W6MUD's join d851b6fcb0: 784a445f0d39d57e5ef0e6dfcadeabc6417811b9. ENG-W6MUD, the joiner, has it in the frozen tree 41abfe22f996fc77fbaf585d2ef00b8af358d383 (mine and ENG-STEPFOOT's part B). The whole list walks on their machines, the long tests in it.
**The levels:** all 103 the same as d851b6fcb0's own code: the 18 rolled ones on every listed seed, both settings, both ways up (7,652 stages), the other 85 in 680 builds: 0 different.
**First build at CPU x4, limit 150 ms (buildcheck, on dec53abe8d, the same game code):** slowest 88 ms (1-6 Easy), the rest 30-62.
**Longest single freeze after Continue at CPU x4, three runs on the built 41abfe22f9:** 1-6 2.0-2.2 s (11.5 before all this), 2-1 1.9 (7.5), 1-7 1.9-2.1 (4.4), 3-1 2.7-3.0 (6.5-10.5), 2-9 1.9-2.7. It is not one wait: two such blocks come close after each other (loading, then the first painting), 3.5 to 4.6 s in all. That is what is left, on hand-made levels too.
**Tests on 784a445f0d's code:** 1,145 shorter files, all green. One was red and mine: chunkGate.test's made-up build had no generator file, which chunkcheck asks for since 12-30. Mended in 784a445f0d, both faults planted. I had not run the tests of a gate I changed: when a tool changes, grep the tests that START it, not only those that import it.
**The lists:** `node tools/joinlists.mjs` is the joiner's last step (gates.md 8a); ENG-W6MUD and REL-52 know. It took 5 minutes. The stamp covers gen2/game.ts too since its table is empty.

**Not done here:** the long tests on the joined tree (ENG-W6MUD's run has them), draw check, clip check, a real phone.
**For after:** the loading and the first painting of a level. Read ENG-STEPFOOT's REPORT.md (t-eng-stepfoot b0924467f3) before touching it.
**Reports:** stage-start/REPORT.md (what was cut and how it was proved); the comparisons, to copy into src/game/ of both trees: stage-start/compare-with-shipping.ts.txt (the rolled ones), stage-start/compare-every-other-level.ts.txt.

---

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
