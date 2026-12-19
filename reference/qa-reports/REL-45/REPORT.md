# REL-45: the 0.10.15 candidate (4-5 "Together" + 4-6 "Mid-Dive", World 4's fifth and sixth levels)

**NEXT STEP (the lead), as of 4:09 PM ET:** every check is run and green on FREEZE 2 `fdf87b203`: candidate run 50535780640 "completed
success", 31 of 31 jobs (3:26 PM-4:07 PM ET); the suite by name against REL-44's run, +150 / -9, every name located; every local check
(the table). The lead publishes the test page built from it (built and smoke-tested here, NOT published; the lead's own plays on
fdf87b203 reached the shrine clean, 3:46 PM) and on Matt's word "push" opens the PR `release-0.10.15` -> `main` with `PR-BODY.md`
(not a draft). Carried past it (the lead's rulings): 8-2 kid Easy (not this release's), 4-2's updraft-top hover under the HUD (its level
height), nestEmpty's pixels (an art re-pack), 4-6's climb-down tip while he rides her wind (the next engine lane, lessons.ts).

**FROZEN HEAD (freeze 2): `fdf87b203a515befa9f8fbc99d26691338467a22`** on `release-0.10.15`, committed 3:26:37 PM ET 12-19 and pushed
3:26:44 PM (both from `date`/git), no skip marker anywhere in its message; candidate run **50535780640** (head_sha fdf87b203).
Freeze 1 `b4b872e1e` (3:11 PM) started no candidate run: its message body held the bracketed skip marker (my slip, owned below); its
code was BOTLEAF2's tree, whose own candidate run 50525475943 showed two reds, fixed at their root before freeze 2 (N, O). Every commit
after freeze 2 is report-only, [skip ci] (`git diff fdf87b203 HEAD -- . ':!reference'` empty, CHECKED before the commit).

**Clock** (from `date`, git's commit times and each log's own stamps): start 11:19 AM; the union M1-M3 11:28-11:40, pushed [skip ci]
11:41; A, D, F, the clue words 11:52; B 11:53; G 11:54; M-FERN 12:05; VERSION + What's New 12:19; the 12-17 days 12:27; I 12:37;
clipcheck 12:38-12:47; K and M-45P 12:57; J 1:13; L 1:14; M-NETREACH 1:15; M-BOTLEAF 1:25; drawcheck alone 1:56-2:16; M-BOTLEAF2
2:18; FREEZE 1 3:11; N and O 3:22; drawcheck 4-5 3:22-3:23; FREEZE 2 3:26; castBots 4-5 / 4-6 s1-40 3:27-3:29; live 4-1..4-3 to
3:30; page plays 3:29-3:40; live 4-4 again on the freeze 3:37-3:39; the 4-3/4-4 bisect 3:40-3:43; the interim counts to the lead 3:45;
registrycheck 3:45-3:49; the candidate run 3:26-4:07; the suite by name and this report after it.


## The union and every conflict (both sides kept every time, no test weakened)
main `a2f042a6d` -> M1 `6f130403b` (ENG-QUEUE4) -> M2 `487da9004` (ENG-CHIME2) -> M4 `debb02c1a` (4-5) -> M5 `8cee1e4bb` (4-6) ->
M3 `60e9d8e5a` (ENG-46E from its base `5ba0b91c7` + ENG-46F from its base `5dfb549d3`). Pushed [skip ci] 11:41 AM (target 12:19).
Order changed from the brief with the lead's approval (11:28 AM): ENG-46F holds 4-6's head and ENG-46E's base is inside 4-6's line.
After M3, the union against 46F's head outside reference/: 209 files, every one changed by main since 6f4d441e9 (149), ENG-QUEUE4 (5),
ENG-CHIME2 (4) or 4-5's line (82); against 46E's head 217, the 11 more are 4-6's own after 5ba0b91c7 and 46F's: 0 unexplained.

M4 (4-5, 18 files):
1. lay.ts / registry.ts / threadFixtureStage.ts / w4Runtime.test: main's falls toy and 4-5's lookout toy each named their hook `w4`
   (different shapes): main's stays `w4` (withToyW4); 4-5's is `w4Extras` (withW4Extras), applied after it.
2. w4Play W4Host.tip + engine host: main's extras (thing, at) and 4-5's (who, {teach, story}) were positional and clashed: one options
   bag `TipOpts`; the engine keeps both bodies; three call sites moved; one `moment` (both sides had it).
3. w4Play: both imports, both field sets, main's drawBud + 4-5's knotRing/drawKnot(T).
4. stageTime / climbTime: patienceSeconds AND playedKnotSeconds in every model.
5. route.ts: main's lineChains + 4-5's netMove; firsttimer.ts both imports.
6. w4Runtime 'Dot explains': main's Tips rule for a direct level's laid lines AND 4-5's kit-words rider; the rider's words judged on Tips.
7. stagePlan 4-3/4-4/4-5; wayside W4 3 (4-3's) and 5 (4-5's); storyStage BLOOM/HANDS/TOGETHER; storyNoTwice; journalMet capuchin
   ['4-8','4-9']; CATALOG-MASTER.csv both rows, inventory re-emitted (catalog_master.py --emit).
8. badges.test: the import both sides added, once.
M5 (4-6, 19 files):
9. stageTime / climbTime: the dive term beside patience and knots; main's net hop + 4-6's wake route.
10. eraRoll.ts: main's patience wait + 4-6's diveFloor.
11. lay.ts: 4-6's dives + main's chime posts; main's winches/sky/hung + 4-6's dives and wake updrafts.
12. realReach: main's prepareTime(m) and surge span kept; the eaglets' nest read dropped (4-6's line retired the nests).
13. registry, pieces/index, plainSheets, stageSheets, dotLinesData, stagePlan, wayside 6, storyStage MIDDIVE, storyNoTwice, journalMet
    eaglet ['4-8'], threadFixtureStage both toy sets, CSV + re-emit.

## Reds found on the union, each placed (on main, on each line's own head) and fixed at its root by the lead's ruling
| | Red | Where it came from | Fix |
|---|---|---|---|
| A | climbTime: the exact set of played laid climbs | meeting: main's pinned set, 4-5 joins | `d2070bde2`: ['4-1','4-5','4-6'] |
| B | netCaughtRow normal+easy (the caught lines after a long card) | meeting: ENG-45B's test, main's ENG-MUST (3) brings a cut story card back | `93283b08f`: read the card's first showing; back once in full after both |
| C | petals 'spread out': 4-5 17,070 px, 4-6 3,600 px with no petal | carried: red on 244bafe7b and on 5dfb549d3 | DIRECT-45P `b39930aa7` |
| D | realPlay x2 (the shrine wall) used '4-5' as a sideways stage | carried from DIRECT-45 | `aaeba1ae9`: found by property |
| E | w4RealReach 4-5: realReach climbs no nets | carried from DIRECT-45 | ENG-NETREACH `6d671c677` |
| F | w4Runtime Dot's knot: first stage with any knot is now 4-5 (nets) | meeting | `391d8ee23`: a knot that frees a vine |
| G | directLevel32: no World 4 climb left on the old builder | meeting | `0e2c370d9`: the first hand-made climb, any world |
| H | every bot stalls on 4-5's two step-downs (x 9611, 9891) | meeting: 4-6's line's taughtBefore (the inherited leaf) | ENG-BOTLEAF `aa00697df` |
| I | stillSpot: the old 4-6 seed 8's room over a floor | meeting: no built stage has the shape now | `8f043754c`: its own toy, red on a plant |
| J | stageQuality: World 4 as played shorter than World 3 (148 vs 173 s) | meeting of the two new levels | Matt's word 1:08 PM: the line retired, `42ca474b4` |
| K | coveragecheck: 'beat:eaglet nests' row, piece gone | carried from 4-6's line | `8dec4b258` |
| L | artUse: nestEmpty packed, never drawn | carried from 4-6's line | `0656a811f` |
| M | offWay #5, hopJudged (4-4's hung deck) | meeting: 4-6's line's taughtBefore | ENG-BOTLEAF2 |
| - | timecheck (6 stamps) | squash artifact: 12-17 times read as 12-19 | `327913b8c`: the true day written next to them |

## The check table (freeze 2 `fdf87b203` first, then the heads named; every log's first line names its head)
| Check | Counts line | Result |
|---|---|---|
| CI candidate 50535780640 (freeze 2) | "completed success", **31 of 31 jobs** (head_sha fdf87b203, CHECKED via the runs API), 3:26 PM-4:07 PM ET: test shards 1075 / 969 / 974 / 976 / 979 / 1077 = **6,050**, "# fail 0" each, 1 todo (as before); by name vs REL-44's freeze 4 run 50212390097 (5,909): **+150 / -9, every name located in a test file this release changed, 0 unlocated** (`logs/fz2/namediff-located-fdf87b203.txt`: + diveRow 25, netRow 12, directLevel45 9, netCheck 8, netSlitRow 8, directLevel46 8, queueThree 7, netFarBots 7, net 7, netCaughtRow 7, and 17 more files; - the old 4-6's nests, eaglets and pinwheel 6 (w4Stage46 4, w4Runtime 1, w4Puzzles 1), two renames (the lookout's row is now "toy 4-56"; clockMove's row drops "eagle nests"), stageQuality's growth twin 1 (J, Matt's word)). Gates job (21.4 min, cap 45): tsc; "art check: 1139 images" PASS; "chunkcheck: PASS" (68 JS, 22 at the start, built on /Sloths-Adventure-/); knowncheck PASS; "generality check: ... 26 literals, 26 known"; "coveragecheck: PASS"; "roadmap: 508 open, 62 done"; timecheck "27 commits, 9 files, 974 lines they wrote, 33 stamps" PASS; clipcheck "PASS (83 known) (847 s)"; kbdcheck "PASS (144 s)". drawcheck "played 48 of 48 asked", "PASS (945 s)"; paintcheck 0/1/2 "PASS" (157 / 97 / 101 known ids seen); slotcheck "3264 builds (layouts 1-16, both settings) ... 0 slots found"; rolled 1-10 "# fail 0" each (rolled 10 its 1 todo); seedlists 1-7 every listed stage PASS (1-1 ... 1-9, 2-1 ... 2-7, 2-9, 3-1 in 4 parts: 18 lists). Every job log in `ci-50535780640/` | **success** |
| CI candidate 50525475943 (ENG-BOTLEAF2's lane, the same code tree as freeze 1 `b4b872e1e`, which started no run) | 29 of 31 jobs; red: paintcheck's known list (the old 4-6's two fixed ids) and stageSheets.test (4-5 named on W4_FALL_STAGES and its props2 row) | fixed at their root: N `1c3e396ed`, O `97818136e` |
| registrycheck (freeze 2) | "registrycheck: PASS (18 stages ... each registered everywhere; 14 hand-made levels' sheets: 3-2 ... 3-9, 4-1, 4-2, 4-3, 4-4, 4-5, 4-6; 18 lists checked in CI; 242 s)" (`logs/fz2/registrycheck-fdf87b203.txt`) | EXIT 0 |
| lock vs main `a2f042a6d`'s own record, 16 layouts x both settings, --intended 4-5,4-6 (on `aa00697df`; after it only tools/inspect, two tests, paintcheck.known.json and stageSheets.ts change, and lockall.ts reads no stageSheets) | "lock: 100/102 stages unchanged" (only 4-5 and 4-6) (`logs/lock-aa00697df.txt`) | EXIT 0 |
| castBots 4-5 s1-40 both settings, every tier (freeze 2) | 360/360: all 9 tiers "PASS 40/40", 0 rescues, 0 strands, 0 lives, **none under 2:00** (quickest run 148.9 s; REL-44's rows44.py at 120 s: "RED rows 0") (`logs/fz2/F2-castBots-4-5-s1-40.txt`) | EXIT 0 |
| castBots 4-6 s1-40 both settings, every tier (freeze 2) | 360/360: all 9 tiers "PASS 40/40", 0 rescues, 0 strands, 0 lives, **none under 2:00** (castBots' own floor for a climb is 100 s; the quickest run is 129.8 s, rows44.py at 120 s: "RED rows 0"); hits: child N 7, middle E 1 (`logs/fz2/F2-castBots-4-6-s1-40.txt`) | EXIT 0 |
| live 4-1, 4-2, 4-3, 4-4 s1-12 both settings, every tier, freeze 2 beside main `a2f042a6d`'s own run, run by run (`tools/rowsdiff45.py`) | every run of all four to the shrine, 0 rescues, 0 under castBots' floor (4-1's is 100 s, a climb: its quickest runs, adult Easy 112.9 s, are the same on main), EXIT 0 each. 4-1: **108 of 108 identical**. 4-2: 98 identical, 10 differ in time only (9 child runs, -269.6 to +11.4 s; kid E s10 +0.4 s). 4-3: 80 differ in time only (kid and adult within 4 s; child, middle, expert -97.6 to +10.9 s), and **main's 3 bot rescues (child E s7, middle E s1, expert N s7: "set down here 8 times", the known 4-3 tools item) are 0** on the freeze. 4-4: 95 differ: adult N and kid N 171.7 -> 154.1 s; water lives 15 -> 8 (`logs/fz2/live-*`) | all shrine; the differences are THE BOT TOOL (next row) |
| why 4-3 and 4-4 read differently (bisect, `logs/fz2/live-why-4-3-4-4-differ.txt`) | 4-4 adult N s1-2: main 171.8, M4 171.8, **M5 154.1**, NETREACH / BOTLEAF / freeze 154.1; M5's game with M4's `tools/inspect/firsttimer.ts` put back: **171.8**. 4-3 middle E s1: FAIL (rescue) on main, M5, M5 with M4's firsttimer, NETREACH; **PASS from BOTLEAF `aa00697df`**, which changes only firsttimer.ts and its test. The 4-4 rows on freeze 2 equal e3361b478's, 108 of 108 | bot tool, not the game |
| page plays, freeze 2: 4-5 and 4-6, adult Normal, upright 390x844 and sideways 844x390, fresh saves, lessons ON, every Dot card tapped after its read time, a still every 0.3 s the whole play (REL-44's pagebot44.mjs, `tools/plays45.sh`) | 4-5 upright SHRINE g 161.0 s, sideways SHRINE 167.3 s; 4-6 upright SHRINE 134.4 s, sideways SHRINE 134.8 s; **0 lives lost, 0 hits, 0 rescues, 0 page / 0 console errors** each. EVERY STILL LOOKED AT on 24 contact sheets (`stills/plays45-*-sheet*-fdf87b203.jpg`): Pokey in view and under the HUD in every frame, both shapes; every card readable and clear of where he acts; the story panels whole; 4-5's nets, knots, slit, rocks, gust trips, chime card, the rest panel, the caught pair (his "Hold still." first, then Dot's), petals, the shrine; 4-6's dives, her wind rides, the mist lines, chimes, the cave panel, the shrine | SHRINE x4 |
| test page build + smoke (freeze 2), `build.py "0.10.15 candidate: 4-5 + 4-6"` | "test link: 433 files (limit 480, 47 free; largest file 7.3 MB, limit 13)", build EXIT 0; "smoke: OK" (title, 1-1, 2-5, 0 problems) (`logs/fz2/testlink-*.txt`) | EXIT 0; **NOT published** (the lead publishes) |
| build:store (freeze 2) | "Store build check passed: dist has no tracking, ads, collector, service worker or outside addresses." | EXIT 0 |
| Play Store §6 diff scan, `a2f042a6d..fdf87b203 -- src` | 129 files: network / XHR / beacon / socket / address / wake lock / visibility / history / indexedDB / AudioContext / navigator: **0 hits in game code** (`logs/fz/playstore-scan-fdf87b203.txt`) | 0 hits |
| drawcheck ALONE, the gate's 24 scenarios (on `aa00697df`, game-identical to freeze 2 but for stageSheets' 4-5 rows); 4-5 alone after O (`97818136e`) | "played 48 of 48 asked", "PASS (1160 s)"; "played 2 of 2 asked", "PASS (70 s)" (`logs/cast/drawcheck-full-aa00697df.txt`, `logs/fz/drawcheck-4-5-97818136e.txt`); CI's drawcheck on freeze 2: success | EXIT 0 x2 |
| 4-5's page start after O, upright and sideways, fresh save (the lead's ask) | once running: 0 sheets pending, 0 sheets loaded after the start, 0 page / 0 console errors (`logs/fz/sheetstart-4-5-97818136e.txt`) | clean |
| stageSheets.test (O); paintcheck --part 0/3 (N) | "# pass 9 # fail 0" (was 8/9); "PASS, no new painted style falls through to code terrain" | EXIT 0 x2 |
| clipcheck (`8f043754c`) | "PASS (83 known) (548 s)" (`logs/cast/clipcheck-8f043754c.txt`); CI's gates job runs it on freeze 2 | EXIT 0 |
| step 2 before freeze 1 (`e3361b478`): 66 test files (hopJudged, offWay, netFarBots, w4Runtime, firsttimer.test + every direct importer of firsttimer.ts), a fresh process | "# tests 722 # pass 721 # fail 0 # todo 1" | EXIT 0 |
| the World-4 set + clue tests + stillSpot / artUse / directLevel32 / netCaughtRow (`aa00697df`); ENG-NETREACH's touched set, 125 files (`6d671c677`) | "# tests 593 # pass 593 # fail 0"; "# tests 1276 # pass 1276 # fail 0" | EXIT 0 x2 |
| castBots 4-4, 4-5, 4-6 s1-12 both, every tier (`e3361b478`); 4-5 child N + middle N s13-40 | 108/108 each (27 lines PASS 12/12); 28/28 each (4-5's top-corner pair, fixed by BOTLEAF2's climbFirst) | EXIT 0 |
| the 10 rope stages s1-12 both, every tier, `aa00697df` vs `e3361b478` | identical but 8-2 kid Easy (2 of 108 rows; PASS 5/12 on both) | ACCEPTED by the lead 2:43 PM as a bot change |
| diveBots 4-91..4-94 seeds 1-12, fake input and touch input (`352618675`) | "540/540 PASS, 540/540 CLEAN" each | EXIT 0 x2 |
| chimes ringing at once on 4-2 (ENG-CHIME2's near-edge rule), both settings | 3 at most, on main and on the union (`logs/air/chimes-4-2.txt`) | unchanged |
| 4-2's updraft ride, head under the HUD (ENG-FERN's view) | sideways frames with his head under the HUD 10 -> 0 (`logs/air/landbob.txt`); hovering at the very top, 159 frames on main and on the candidate alike (carried) | as ruled |
| seedlist 4-5 / 4-6 --check | 'seedlist: no listed stage "4-5"' / '"4-6"' (hand-made levels) (`logs/fz2/seedlist-45-46.txt`) | CANNOT RUN, not a pass; the lock and registrycheck stand in |

## Found and checked (none a red)
- **4-6 sideways's end text "TIME 1:47"** is the Stage Cleared card read mid count-up, not the stage's time: the card counts each
  figure up from 0 between 0.65 s and 1.45 s after it opens (`src/components/StageCleared.tsx:250` `fmtTime(timeSec * p)`;
  `src/components/fx/countUp.ts:12-13`), and the page bot reads the body text once. That play's time is 134.8 s = 2:15; 4-6's own
  DIRECT-46 run read 148.3 s and TIME 2:28. 4-5's two reads happened after the count (2:40, 2:47 = g 161.0, 167.3).
- **4-6's "Slide your thumb down to climb down."** (lesson.climb.down) comes up as he rides her first wind (14.4 s, x 1937) and stays
  to about 22.7 s, while he rides up; it is the same on ENG-46A's own toy plays (`ENG-46A/pagebot/pagebot-4-91-adult-normal-upright.txt`
  7.7 s): not from the merge. The lead's ruling (3:46 PM): it is the climb-down lesson of the vine on the stump at x ~1950, a real way
  down, and reads right when he stands over that stump; shown while he rides her wind it is mistimed (a move tip he can't act on
  while carried): an engine item (lessons.ts), queued for the next engine lane; not a release red, the freeze stands.
- **The live re-proof's differences are the bot tool's, not the game's** (the table): 4-6's line's firsttimer.ts (the moves taught
  earlier in the world) speeds 4-4's adult and kid Normal bots by 17.6 s and drops water lives; ENG-BOTLEAF's firsttimer.ts clears
  main's three 4-3 mist-stand rescues in seeds 1-12.

## Carried, by the lead's word (not fixed in this release)
- 8-2 kid Easy fails 7/12 on the base and on the head (the lead 2:43 PM: not this release's).
- 4-2's first updraft: hovering at its very top his head is in the HUD band, up to 87 px, on main and on the candidate alike (the view
  is clamped at the level's top): 4-2's level height (the lead, 12:18 PM).
- The props sheet still holds nestEmpty's pixels until the art lane re-packs it (`tools/art/w4/names.json` names it).
- 4-6's climb-down tip shown while he rides her wind (above): queued for the next engine lane (lessons.ts), the lead 3:46 PM.

## Stills (`stills/`, every one looked at)
`plays45-4-5-upright-sheet01..06-fdf87b203.jpg`, `plays45-4-5-sideways-sheet01..07`, `plays45-4-6-upright-sheet01..06`,
`plays45-4-6-sideways-sheet01..05`: every still of the four freeze 2 page plays, one every 0.3 s (under load about 0.6 s), each labelled
with its time and his x, y. Before: `logs/fz/start-4-5-{upright,sideways}-97818136e.jpg` (4-5's page start after O).

## Owned
- Two of my messages to the lead (about 11:48 and 12:01 PM) carried times I typed by hand; corrected and owned to the lead then. Every
  stamp since is pasted from a `date` run.
- My first commit carried the lead's session id in its attribution line; amended before any push.
- I first read the petals red as 4-5's only; 4-6's 3,600 px gap was in the same log line. Owned to the lead; DIRECT-45P took both.
- Nine full worktrees filled the disk; I removed them and use lean ones since (`tools/mkwt.sh`: no reference pictures, node_modules
  linked). A worker restart killed my background runs once; each was restarted from the start, none reported from a partial log.
- **Freeze 1 `b4b872e1e` started no CI run:** its commit body quoted the bracketed skip marker while saying the freeze carried none;
  GitHub reads the marker anywhere in the message. Found by the empty runs list, owned to the lead; freeze 2's message has no "skip"
  at all (CHECKED before the push).
- The timecheck red (six undated 12-17 times in squashed reports read as 12-19) was mine to foresee: a squash moves a report to a new
  commit date. Fixed by writing the true day next to each (`327913b8c`); timecheck PASS since.
- O needed a second line (4-5's props2 row) after the first passed stageSheets' first test only; I ran the whole file before the push.
- Live 4-4 was first run on `e3361b478`, not on the freeze; re-run on freeze 2 (`logs/fz2/live-head-4-4-fdf87b203.txt`, equal row
  for row); the first is kept as `live-head-4-4-e3361b478.txt`.

## Method used
`reference/methods/release.md` (Before the PR, 0-6b) and `methods/gates.md`; the brief `handoffs/briefs-1219/rel-45.txt`; each level
by squash (`tools/squash.sh` + `stillsoff.py`), never rebased; every red placed on main, on each line's own head and at each merge
before any fix; page plays with REL-44's pagebot44.mjs at a still every 0.3 s and every sheet judged by eye.

## Lessons applied (`reference/LESSONS.md`)
- Judge the real screen in both orientations (line 17): four full page plays, every still looked at.
- Read the queue at every checkpoint and before a report (lines 23, 81).
- Stamp the head on every log (line 24): each log's first line names its commit.
- Check a fact in code before acting on it (line 27): "TIME 1:47" read against StageCleared.tsx and countUp.ts, not assumed.
- Test the measuring tool before trusting its numbers (line 28): the 4-3 / 4-4 differences bisected to the bot tool, firsttimer.ts
  swapped back by itself to prove it.
- Time and ids from `date` and git, never by hand (lines 31, 54).
- No PR until every gate is green on the exact head (line 53): the freeze's own CI run, by job name.
- `git status -sb` before a commit, `git ls-remote` equal to HEAD after a push (line 60).
- Never stop with a run in the background (line 83): every run this report cites had finished.

## Method update (proposed; the lead decides)
- release.md, the freeze push: before pushing, `git log -1 --format=%B | grep -ci 'skip ci'` must print 0, and within two minutes of the
  push `gh api repos/{owner}/{repo}/actions/runs?head_sha=<sha>` must list the candidate run. (My freeze 1 slip; it cost one push.)
- pagebot44.mjs (a tools lane): read the Stage Cleared text after the count-up ends (1.45 s after it opens), or print the stage's
  own time; until then the end text's TIME is not a result.
- The live re-proof beside main: when rows differ, `tools/rowsdiff45.py` names each run, and one seed run with the base's
  `tools/inspect/firsttimer.ts` swapped in tells a bot change from a game change in minutes.

Read: the brief `briefs-1219/rel-45.txt`, `methods/release.md`, `methods/gates.md`, STAGE-RULES.md, PLAY-STORE-RULES.md §6,
LAWS.md, LESSONS.md, REL-44's REPORT.md and PR-BODY.md, DIRECT-45's, DIRECT-46's and the engine lanes' REPORT.md.
