# ENG-REDS: t-w3's reds (engine line). Branch t-eng-reds, base origin/t-w3 51f08d53d (code 7b07986ea)

## THE LEAD'S RULINGS (9:58 PM ET, Fri Dec 4; as given)
- red 11 REAL: option A refused; tomorrow's 3-1 lane lands the head-room fix and adds the entry-79 fixture as a second case;
- red 6 REAL: tomorrow's 3-1 lane, same single list re-prove;
- :85 whole-world read ACCEPTED (threshold unchanged, both reads printed);
- :180 '>=' REFUSED: count every stage's forks with the strict '>', next lane;
- red 8: add a loop over every DIRECT_LEVELS layout.
NOT DONE BY ME (stopped at Matt's 10 PM wrap): none of the five is applied. Still RED on ff7a5aa0's code: towerWallOn x2, w3Tower
tests 4 and 5, stageQuality :85 and :180. The patches and the entry-79 fixture are in probes/ (red11-*).

## EXACT NEXT STEP (written before the rulings; the rulings above win)
1. **Rule on three reds I stopped on** (each has the facts and my recommendation below): red 11 towerWallOn, red 6 w3Tower, red 7
   stageQuality :85 and :180. They are still RED on this branch: 2 + 2 + 2 tests. Nothing was loosened to hide them.
2. **Read the test diffs** (table "Tests I edited"): `git diff 51f08d53d..t-eng-reds -- '*.test.ts' '*.test.mjs'`.
3. Then REL-W3 runs the release suite once on the merged head. Lines marked PENDING below had not finished when this was written;
   their logs land in `logs/` with the head's hash in the name.

Engine code that lays a stage is UNCHANGED from the base (CHECKED: `git diff 51f08d53d..HEAD --stat -- src` lists only test files and
`src/game/stageSheets.ts`, the preload list). So no stage moved; the one lock I ran on a moving change is filed under red 11.

## Each red (CHECKED = I ran it, the log is in `logs/`; times ET from `TZ=America/New_York date`)
| # | red | class | state | counts line / log |
|---|---|---|---|---|
| 1 | drawcheck passes on nothing | REAL (gate) | GREEN | `DRAWCHECK_SCENARIOS=9-9-nosuch`: "played 0 of 2 asked ... FAIL" `EXIT 2` (base: PASS, EXIT 0), logs/drawcheck-9-9-nosuch.txt. New tools/perf/drawcheck.test.mjs `# tests 4 # pass 4 # fail 0` (0/4 on the base's gate), in gates.yml's tool line |
| 2 | finishProbe test 3 | OLD-FACT | GREEN | `# tests 7 # pass 7 # fail 0` EXIT 0 on 04b639e6, clean worktree, logs/finishProbe-04b639e6.txt |
| 3 | w3Sig31:133, w3Sig31t:138 | OLD-FACT | GREEN | w3Sig31 `# tests 4 # pass 4 # fail 0`, w3Sig31t `# tests 5 # pass 5 # fail 0`, whole files, clean worktree at 04b639e6 (logs/w3Sig31-04b639e6.txt, w3Sig31t-04b639e6.txt). PLANT, normal 1 and easy 1: slots 14 with / 11 without, filled as asked 9 / 7 |
| 4 | libstage test 3 | REAL (tool) | GREEN | `# tests 4 # pass 4 # fail 0` EXIT 0, whole file, clean worktree at ff7a5aa0 (logs/libstage-ff7a5aa0.txt). On 04b639e6, before the order edit: 3/1, the two sides the same seeds (2, 3, 4, 5, 7, 9, 10, 11) in different order (logs/libstage-04b639e6-order-only.txt). Search unchanged: `seedlist 3-1 --count 3 --from 1 --to 13` on base and 04b639e6: part files byte-identical, "3 kept of 4 tried", same yield lines (logs/search-3-1-*.txt) |
| 5 | zones:76 | OLD-FACT | GREEN | `# tests 20 # pass 20 # fail 0` logs/zones.txt; planted (the declared kinds less 'dark'): 19/1 |
| 6 | w3Tower tests 4, 5 | REAL (kit data) | RED, NEEDS RULING | see "Rulings" |
| 7a | stageSheets :24, :48 | :24 REAL, :48 OLD-FACT | GREEN | `# tests 8 # pass 8 # fail 0` logs/stageSheets.txt; importers (12 test files that import stageSheets.ts, with zones.test and drawcheck.test.mjs) `# tests 101 # pass 101 # fail 0` EXIT 0 on 0cf780ce, logs/importers-sheets-0cf780ce.txt |
| 7b | stageQuality :85, :180 | OLD-FACT, population rules | RED, NEEDS RULING | see "Rulings" |
| 8 | w3Teach32:38 | OLD-FACT | GREEN | `# tests 2 # pass 2 # fail 0` logs/w3Teach32.txt; planted (a hurt in 'still's window; 'glow' said 600 px before): both named, 1/1. With directLevel32.test.ts: `# tests 24 # pass 24 # fail 0` EXIT 0, clean worktree at 8fd2a987 (logs/teach32-8fd2a987.txt) |
| 9 | sporeBots x7 | OLD-FACT | GREEN | `# tests 7 # pass 7 # fail 0`, flown 53/128 = 41.4% of the cycle (logs/sporeBots.txt; again in a clean worktree at 8ca5ae19 inside the importers run below) |
| 10 | dark.test:481 | OLD-FACT | GREEN | alone `# tests 1 # pass 1 # fail 0` logs/dark-runoff-alone.txt; whole file `# tests 25 # pass 25 # fail 0` EXIT 0, clean worktree at 8fd2a987 (logs/dark-8fd2a987.txt; ff7a5aa0 adds one type annotation to it, no runtime change) |
| 11 | towerWallOn:35 x2 | REAL (tower.ts) | RED, NEEDS RULING | see "Rulings" |

Why each is what it is (one line):
- **1** the judge passed whatever results it was handed; an unknown name plays nothing. It now counts results against scenarios x 2.
- **2** ENG-THORN lays World 3's beds as open shelves, so on the old kit seed 7 the taught moves pass the thorn storey (first closed
  floor y 3074, no bed). The refusal still fires on that kit's seeds 3, 5, 8, 11, 15, 18 (probes/p*.txt).
- **3** the two rolls compared are different attempts: the signature node is 14 slots with the bricks and 11 without (normal 1 and
  easy 1), so raw 'short' counts are not comparable; and gen2.errors carries each short line twice on Easy (Normal's plan's and its
  own). Slots filled as asked: 9 with, 7 without, on both settings (probes/sig-*.txt).
- **4** libstage copied half the search's keep rule. Now ONE rule, tools/engine/listKeep.ts, called by seedlist.ts's loop and by
  libstage's rollMany; `summarize().both` leaves out a seed the list's own rules refuse, and names the rule (`listRefused`).
- **5** zones.test judged 3-1 (a listed roll since 771cfa5ca) and, hidden behind it, 3-2 (direct) by the old generator's "every
  World 3 zone is a spore cloud". The one definition of an old-generator stage is builtOnGen2 / DIRECT_LEVELS.
- **7a :24** REAL: stageSheets asked for w3caps.webp on all nine built World 3 stages; seven hand-built ones hold no fungus shelf and
  no down-tower trunk top, so they loaded it for nothing. Now `W3_CAP_STAGES` (3-1, 3-2), held exact by the test both ways.
  **:48** 3-1 is rolled from its kit whatever the hand-built switch; the hand-off stage is picked by property (today 3-2).
- **8** the test read 16 rolls of the draft row 'w3-32', from which no stage is built. 3-2's OWN teaching meets the bar on both
  settings: hang x160 -> 1200 (1040 px), still x4160 -> 5140 (980), glow x11340 -> 12500 (1160, its watcher), 0 hurts between. No
  level fault found in 3-2.
- **9** ruled 12-03: the toy reads its row from the roll. Found by the row's own properties (below); today (547, 1533, 1).
- **10** the pinned edge (699, 5658) is at x 701 on roll 22 since the drop-air line. Found by property: roll 22 holds 6 such edges.

## Rulings I need (I recommend option A in each)
**Red 11 towerWallOn (REAL).** Not the bedLip rule. Inside 34861eb7c the one edit that turns it red is `q.pit !== 'hurt'` in rule
2's bridge anchors (each of the commit's five edits undone in turn: only that gives 3/3). With a hurt floor no anchor, the
fixture's bank end takes a 975 px bridge x 281-1256 at y 2948, 33 px under the banks' undersides (y 2905-2915): a pocket. Root:
tower.ts `cramped` reads a piece by its TOP alone; the engine walls him on any block 50 px+ tall (physics.ts blockBeside). A
head-room rule measured from a tall piece's underside gives towerWallOn 5/5 with two new direct tests (base code 1/5), BUT THE
LOCK: `lockdiff: 816 builds of 102 stages: identical 808 ... built-on-base-throws-now 1, CHANGED 7`, all eight 3-1 (normal 1-4,
easy 1-4; easy 3 'tower: unmendable miss') (logs/lockdiff-51f08d53d-vs-5e7e09b3-general.txt). 3-1 carries 25 stone banks and 7 logs
90 px tall per roll. A bridges-only form moves 8 of 8 too. I took the change back off the line; both forms are
probes/red11-*.patch. **(A)** OLD-FACT on the fixture for this release: it is the old WALLED thorn storey no stage lays since
411f3f59; the fixture is re-dumped from today's 3-1 Easy lay where rule 4d fires, same assertions; the head-room fault goes on the
engine list with the patch. **(A) IS READY, NOT LANDED:** rule 4d fires on 2 of today's 100 listed Easy rolls
(probes/red11-rule4d-on-the-list.txt); list entry 79 is the defect's own shape on today's lay (thorn-storey bank #18, x 893-1133 at
y 2679, 147 px from the right wall). A fixture dumped from that call passes the unchanged assertions `# tests 3 # pass 3 # fail 0`,
as dumped and mirrored; planted (rule 4d switched off) `# pass 1 # fail 2` with the old message. Apply
probes/red11-optionA-test.patch and copy probes/red11-optionA-towerWallOn.fixture.json over src/game/gen2/towerWallOn.fixture.json.
**(B)** land the rule now and re-prove 3-1's list.

**Red 6 w3Tower (REAL, kit data).** w3-root-down IS meant in 3-1 (reference/design/3-1.md:24, beat 2) and is in the pool. The
pick starves it: on a rated node the bag's draws are sorted nearest-difficulty-first (pipeline.ts, `if (n.dials) pool.sort`),
the two climb bricks are difficulty 2 and 3 and both are always drawn, so two-roots wins. Toy, seeds 1-4 x both: as shipped
two-roots 8 of 8; root-down's difficulty set to 3: root-down laid on 6 of 8 (probes/red6-*.txt). On the REAL list: root-down on 1
of 100 rolls, two-roots 99; w3-cap-down 0 of 100, cap-steps 100 (the same starving). **(A)** 3-1 stands as proven this release,
the test stays red and named, the kit fix (equal difficulty) goes with World 3's next engine window. **(B)** fix now, re-prove.

**Red 7b stageQuality** (numbers printed from the real test on main d64312fb and on the base; probes/stageQuality-*.txt).
:85 growth: World 3's old-builder upper median 172 (9 stages, main) -> 180 (8 on the base: 3-1 is gen2 at 167 s; 3-2 direct, 173,
still counted old); World 4's is 174; over the 6 s line by a fraction. Whole worlds: 173 then 174. **(A)** where a builder holds
fewer than 3 stages in either world, read the two worlds whole. **(B)** a named break until the hand stages move.
:180 forks: main 22 ordinary / 21 reversed (green by one fork); base 21 / 21 (hand-built 3-1 held one). **(A)** `ordinary >=
reversed`, said plainly to be one fork weaker. **(B)** retune the old generator (patching what is replaced).

## Tests I edited (old | new | why not weaker)
| test | old assertion | new assertion | why not weaker |
|---|---|---|---|
| finishProbe.test.ts test 3 | seed 7 on the old kit: `v.refuse.length === 1`; refuse[0] matches /the first climb-down is not an introduce ... its storey has a hurt place/ | the first seed 1-20 on the old kit whose first closed floor (the probe's own way) has a bed on its storey (the built stage's hurt places): the same two, AND refuse[0] names that trunk x, floor y and the bed's x0-x1, y as built | same refusal, same count, plus the message checked against the build; no roll pinned |
| w3Sig31.test.ts PLANTED | `sigShort(st) >= 1 && sigShort(st) > sigShort(base)` | `sigShort(st) >= 1`; `sigFilled(st) === sigFilled(base) - IDS.length` (slots less gen2.loosened's lines) | on nodes of one length it is 'exactly 2 more short' (old: 1 or more) |
| w3Sig31t.test.ts PLANTED | `sigOwn(st) <= sigOwn(base) - 2`; `sigMiss(st) >= sigMiss(base) + 2` | the first kept; `sigShort(st) >= 1`; `sigFilled(st) === sigFilled(base) - 2` | at equal length it implies the old pair (short +2, own -2, so not-its-own +2 or more) |
| zones.test.ts :76 | every World 3-10 stage not curated gen2: zones >= its recipe's count, every zone its world's one kind | a listed or direct stage: zones >= the recipe's count, every zone of a kind its kit's sections / its layout's beats declare, the declared set not empty; every other stage as before | same count floor; kinds read from the stage's own data; 3-2 is now judged at all |
| stageSheets.test.ts :48 | 3-1 with hand off: first three sheets kit:1, kit:3, foe:goldsnake | the first hand-built World 3 stage no list rolls: the same three; 3-1: identical lists with the switch on and off, first three kit:1, kit:3, w3-props, no old-generator creature | the old line holds on a stage it is still true of; 3-1 gains three |
| stageSheets.test.ts (big) | W4_FALL_STAGES exact | also W3_CAP_STAGES exact, a miss named per roll, and no other stage asks for the sheet | added |
| sporeBots.test.ts (the row) | the rim at (846, 927, -1) exists, a drop, its landing's light asleep | the first rim in the roll's order: a drop, light asleep, 160-320 px down, the shelf starting at or past the rim and reaching 180 px+, nothing between; the same rim on every build | the row's properties were prose; the seven tests' own assertions are untouched |
| dark.test.ts :481 | roll 22: a sleeping rim at (699, 5658, -1); exactly 1 run-off there; it lands lower, its light not its own | roll 22 then 1-12: the first roll with an edge whose own rim sleeps and whose run off is judged; for EACH such edge (6): own rim asleep, exactly 1 run-off, runOff, lands lower, light not its own, the met rim asleep | six edges for one; the plant (such an edge skipped) leaves none and fails by name |
| w3Teach32.test.ts test 2 | 16 rolls of the draft row: each line on a tip socket, said, in the kit's words, TEACH, 800+ px, no hurt between, in order | the 3-2 the game builds, both settings, `st.direct === true`: each line said exactly once in the kit's words, TEACH, 800+ px, no hurt between, in order; no other TEACH line | judges the level that ships. PLAINLY: the draft row's rolls are no longer judged (see Found) |
| libstage.test.ts test 3 | `assert.deepEqual(s.both, listed)` (the list's seeds <= 12 in the LIST's order) | `assert.deepEqual(s.both, [...listed].sort())` | the same seeds, none more, none fewer; the list keeps its own order since it was re-proved in order (4, 7, 9, 11, ... 2, 3, 5, 10). The one thing dropped: that the list's seeds happen to ascend |
| libstage.test.ts planted | `both` = clean on both | also: a seed clean on both that the list refuses is not in `both`; `listRefused` counts it; it is still counted clean per setting | added; tests 2 and 3 are unchanged |

## The bar
- tsc: `EXIT 0` on 8ca5ae19 (ff7a5aa0 changes one test line and files) (logs/tsc-final.txt). generalitycheck: `generality check: 75 engine files ... 26 literals, 26 known` PASS EXIT 0 (logs/generalitycheck.txt).
- Lock: engine lay code unchanged, so nothing can move; the lock I did run (base 816 builds, logs/lock-base-51f08d53d.txt) is under red 11.
- Tests that import libstage.ts or run seedlist.ts (17 files: seedlist.test, sporeBots, pitJoin, pitJoinWall, softDip, worldVerdicts,
  letGoBeat, w3Fern32, w3Row32, w3ThornGaps31, w3Teach31, w3ShaftDrops31, w3Descent31, w3Dark31, w3Row31, w3Sky31, w3.test):
  `# tests 78 # pass 78 # fail 0` EXIT 0, clean worktree at 8ca5ae19 (logs/importers-libstage-8ca5ae19.txt). ciTests.test 4/4;
  knowncheck PASS. timecheck: NOT RUN (it refuses a shallow clone; CI checks out the full history).
- `seedlist 3-1 --check` on 0cf780ce (engine and list as the final head's): CUT at 10:04 PM on the lead's stop, 70 min in. Printed
  before the cut: `the finish probe ...: 0 of 100 listed seeds refused ('no way to the exit'), 905 s`; climb-down floors 100 of 100
  on both settings (REPORTED line). NOT printed: the verdicts count and the final 'PASS (100 seeds, each clean on both settings)'.
  So 100/100 on both settings is NOT CHECKED by me (logs/seedlist-check-3-1-0cf780ce-CUT.txt).

## Found, not mine
- The draft row 'w3-32' (no stage is built from it): 'still' on no laid tip socket on 10 of 16 rolls (READY-32 §4 D1) and a top-up
  ocelot inside the glow line's teach window on 6 of 16 (R-165.638, pipeline.ts topUpFoes). Open on the engine line; no test holds
  them now. R-165.638 needs its own toy when fixed.
- The w3Sig toys drop w3-31-thorn-gaps from their pool for a reason that is gone (their header: 'no hurtFloor'); ENG-THORN made
  that brick the thorns' showing piece, so every toy roll carries `verdict hazard.untaught`. Not touched: it would move every toy roll.
- sporeBots: on roll 1 the rim at (749, 1017, 1), whose shelf runs 66 px back under its piece, is not taken by the bot as a drop
  to wait at (with the planted light off he is at (1049, 1768) by 14 s, no crossing counted). One look tells whether that is a
  run-off the bot judges elsewhere or a rim it misses. Not chased.
- The w3Sig31, w3Sig31t and w3Tower files each take 40-70 minutes; three of the suite's slowest files are toys on an errored roll.

## Learned
- A planted test that compares COUNTS across two rolls is comparing two attempts; read each roll against its own length.
- Before fixing a red fixture, lock the fix: a general rule that is right can still move a proven list (red 11).

## Clock and cost
Started 8:11 PM ET Fri Dec 4. Checkpoints to the lead at 8:19, 8:36 (red 11 stop) and 8:51 PM. Stopped 10:04 PM ET on the lead's stop: 1 h 53 min of a 2 h budget. Cost: get_session gives no dollar figure. One time I stamped a message without reading the clock (8:19 PM sent as '8:54'); corrected to the lead the same minute.
