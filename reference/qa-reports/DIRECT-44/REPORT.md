# DIRECT-44: 4-4 "Both Hands", the whole level as data. Branch t-direct-44, base 3d07379e74898c71ac44899d49bccab1a75a75f7 (t-eng-44a)

**FINAL (12-17 4:51 PM ET), the merged head 96fdb6156 + logs only after it.** ENG-44D (tip 95399866e, code head c77e1fa4c) merged clean
at 96fdb6156; before it ENG-CHIME-44 at c8b282eb4, C at af7ac4c27, the petal land rule at 07f8f29e2. **NOTHING OPEN of mine.** The only reds
left on the whole suite are item A's ten (the glide line's pins, required from 4-2; main already has the new text, the lead's ruling A).

### THE FINAL RUN on 96fdb6156 (the lead's 1:45 PM and 2:08 PM: merge ENG-44D, the three files, the whole suite once)
| check | counts line | log |
|---|---|---|
| tsc | exit 0 | (run at 96fdb6156) |
| directLevel44 + w4RealReach + stageQuality | `# pass 45 # fail 1`: **4-4's real reach green (the trial's R4), the flower-row sample green (B and D closed)**; the one red is the lane check (item A) | logs/m-level-reach-quality.txt |
| the whole suite, part 1 (src/audio, src/game/[a-m]*, components) | `# tests 2398 # pass 2394 # fail 4` (546 s): glideStages "4-7 The Long Drop", leafRow normal and easy, meecaStage 5-M trails: all item A | logs/unit-merged-part1.txt |
| the whole suite, part 2 (src/game/[n-z]*, gen2, gen2/worlds, art) | `# tests 3301 # pass 3294 # fail 6 # todo 1` (5,356 s): skills (glide taught 4-1, needed from 4-7), the lane check, w4LongDrop 4-7 roll, w4Stage46 judged without the leaf, w4Stage48 and w4Stage49 each puzzle needed: all item A; the todo is R-165.312's own (the flag placer) | logs/unit-merged-part2.txt |
| the whole suite, both parts | **5,699 tests, 5,688 pass, 10 fail, 1 todo: the 10 are item A's 10 exactly (unit-final's 14 less B, C and D, all now green)** | the two logs above |

(The suite ran in two tracked halves in the unit worktree at 96fdb6156: the first single run was cut at the tool's 30-min limit with 0 not ok
in 1,859 tests, logs/unit-merged-cut-at-30min.txt; a detached retry died, logs/unit-merged-detached-died.txt.)

### The earlier round's numbers, on 6e9e0baaa (each from its log; superseded by THE FINAL RUN above)
| check | counts line | log |
|---|---|---|
| tsc | exit 0 | (run at 4052dadd7 and 6e9e0baaa) |
| directLevel44.test.ts | `# pass 11 # fail 0` (test 9 judged through the page's guide path as stormRow judges the toy: ONE chime card, Tips Normal and Help Easy) | logs/final-directLevel44.txt |
| castBots 4-4 seeds 1-40 both settings | kid N 40/40 170 s (min 169.7); kid E 40/40 165.2; adult N 40/40 169.8 (min 152.5); adult E 40/40 165; child N 40/40 183.2; child E 40/40 178; middle N 40/40 153.9 (min 143.1); middle E 40/40 174.9; expert N 40/40 152.5 (min 143). **360/360, 0 rescues, none under 2:00 (fastest 143 s); the quick median (expert N) 152.5 s, over 2:20** | logs/castbots-final.txt, .jsonl |
| lines trace + page plays (4 real-page plays: adult N upright, kid E sideways, each fresh save and lessons off) | all 4 `"end":"shrine"`, `"lost":[]`, `"rescues":0`, `"pageErrors":0`; ropes, horn and story lines ok in all 4; **the chimes' line: ok only in adult N lessons-off (x4340); MISSING in 3 (`BAR FAIL (1)` each)** | trace/logs/trace-*.txt |
| lock vs the base 3d07379e7 | `lock: 99/102 stages unchanged`; moved 4-4 (the level), 4-3 (platforms) and 4-6 (platforms, catches, dress, kitDecor) from skills.ts glide required from 4-2 (w4-mix ruling 4; the lead: keep, as expected) | logs/lock-final.txt |
| the chime card stills, both settings, upright and sideways | 8 shots, EXIT 0; the card "When the chimes ring, a gust is coming. Hold tight!" shows once, no second card as the chimes ring (the shooter lays him at x4420, lessons off) | stills-chimecard/, sheet-chimecard.jpg |
| the whole unit suite once | `# tests 5694 # pass 5679 # fail 14 # todo 1`: **14 reds, NOT the expected validate.test.ts 40-43 (those pass)**; every one green on the base 3d07379e7 (the same 12 files there: 119 ok + 4-3's todo). Split below | logs/unit-final.txt, logs/unit-reds-on-base.txt, logs/unit-reds-glide47.txt |

### ENG-CHIME-44's fix merged, the lines trace, and the petals past the swings (12-17)
- **Merged 596171612** (the lead's acceptance, 1:08 PM) at c8b282eb4: 10 files (dotTips.ts, engine.ts, w4Play.ts, stormRow.test.ts and its
  logs), none of 4-4's; tsc 0. directLevel44 + stormRow `# pass 27 # fail 0` (logs/c8b-directLevel44-stormRow.txt).
- **Lines trace on c8b282eb4, the 4 page plays** (trace/logs-c8b): all 4 `BAR PASS`, the chimes' line ok in all 4 (x4413-4433, ONE card,
  the soldiers' line), the shrine, 0 hits, 0 rescues, 0 page errors. **The chime card item is closed.**
- They showed every play taking **23 of 26 petals**: a2's first (12330) and L13's first (18773) were flown over (he was still in the air
  off the swing, y 450-470), and the works' teach line's (1020), which the bots walk under. So on a line he comes to off a hanging line the
  row starts PETALS.land 450 in (07f8f29e2). The teach line's petal stays: it asks him up onto the line Dot is teaching (named).
- On 07f8f29e2: directLevel44, petals, vineSelfSwing, levels, easyMode, stormRow `# pass 57 # fail 0` (logs/p-tests.txt); castBots 1-40
  both settings the same numbers as af7ac4c27, 360/360, 0 rescues, fastest 143.9 s (logs/castbots-p.txt, .jsonl); the 4 page plays again
  (trace/logs-07f): all `BAR PASS`, 4 lines ok each, the shrine, 0 rescues, 0 page errors, **24 of 25 petals** in every play (the one left:
  the teach line's lure, x1020, walked under). Stills of the moved petals, both settings both shapes: stills-p/, sheet-petals-after-swing.jpg
  (each a reach ahead of his paws on the line; the cards on them are the shooter's fresh-save drop).

### C, DONE (the lead's GO 12-17 1:07 PM; head af7ac4c27, data only)
- **Petals**: a row under every line he shimmies along (never a broken line, a winch line or an Easy catch line), 56 px under it where his
  paws pass (as lay.ts hangs a root's), one per 400 px, at least one: 19 rows on each setting (PETALS, `petalled`).
- **The deck past the last swing**: no small deck starts within SMALL.ahead 720 of a hanging line on its far side (the self-swing test's
  700 px reach + the engine's 20 px liana offset; `free` adds its 60 clear). For the deck to fit past it and clear of the lane over L13's
  end hop, L13 is 1,000 px (was 800; LINE_MAX 1,300 kept). The deck moved from 18800 to 19020 (Normal; Easy 18780 -> 19000), and the
  deck before it re-evened 13720 -> 13740 (Easy 13700 -> 13720). The back deck (fixed, 330 px past its swing) keeps its place: the
  self-swing test passes its window.
- directLevel44 test 10 pins both (each petalled line has a petal, every petal at line + 56, no gap over SPREAD_MAX, pickupCheck clean,
  exactly one deck in reach past a swing: the back deck). Plants (in the unit worktree, put back): no petals -> `normal: no petal under the
  line 860..1180`; the old deck rule -> `normal: decks in reach past a swing: 12110, 18800`.

| check (af7ac4c27) | counts line | log |
|---|---|---|
| tsc | exit 0 | |
| directLevel44.test.ts | `# pass 12 # fail 0` | logs/c-directLevel44.txt |
| petals + easyMode + directLevel44 (before test 10) | `# pass 20 # fail 0` (petals 3934 green) | (run at the edit) |
| vineSelfSwing + levels.test | `# pass 21 # fail 0` (self-swing Easy 5083 green; flags) | logs/c-swing-levels.txt |
| castBots 4-4 seeds 1-40 both settings | kid N 171.7 / E 166.2; adult N 171.4 (min 153.9) / E 166; child N 185.1 / E 179.5; middle N 155 (min 145.7) / E 176.6; expert N 154 (min 143.9). **360/360, 0 rescues, fastest 143.9 s** (each median 1-2 s over 6e9e0baaa's: L13 200 px longer) | logs/castbots-c.txt, .jsonl |
| lock vs the base | `lock: 99/102 stages unchanged`: the same three as the final round (4-4 the level; 4-3 platforms and 4-6 from the glide line); no other stage moved | logs/lock-c.txt |
| stills, both settings, upright and sideways | 20 shots, exit 0 (Easy re-shot on port 5211: the first try met the last server's port): the works' petal, L3's three, L7's two, the swing to the moved deck, the moved deck | stills-c/, sheet-*.jpg |

Polish check (stills-c sheets): the petals hang in their glow just under the line at his paws, in every view, never on a post or in a lane;
the moved deck stands under L13 with a clear run of line between the swing and it. Named: the deck still (sideways, x19120) shows the
chime card, because the shooter lays him straight into the last chimed lane on a fresh save (a still's artefact, not a play's).

### THE UNIT SUITE'S 14 REDS (12-17, run on 6e9e0baaa; each file re-run on the base, and again with the glide line put back to 4-7)
**A. The glide line (skills.ts glide required from 4-2, the w4-mix ruling): 10 reds, pins that say "4-7 is the first stage that needs the
leaf".** skills.test 4594 (`skillGuaranteedAt('glide', 36)` false), glideStages 3253, leafRow 3655 and 3657 (normal, easy), w4LongDrop
5212, w4Stage46 5306, w4Stage48 5324 ("a glide nest is reachable without the leaf"), w4Stage49 5337 ("a glide gap a jump crosses"),
stageQuality 4706 (the lane check's planted uncrossable lane), meecaStage 3827 ("the floor gets her past it"). With glide back at 4-7
(logs/unit-reds-glide47.txt) all of these pass, and two others go red instead: glideStages "no stage before 4-7 needs the leaf" and
skills "every stage stays beatable" (4-4's broken line needs the leaf). DIRECT-43's branch carries the same skills.ts line and the same
unchanged skills.test, so these pins are the ruling's, not 4-4's alone. **The lead's call: who brings these pins to the new rule.**
**B. 4-4 in the real engine (w4RealReach 5246): "stranded" on all 9 small decks (p2.1 ... p11.10, y 720).** hungRow.test (ENG-44B)
proves in the real engine that a jump from a deck catches its line again, and castBots ran 360/360 with 0 rescues; realReach.ts's search
does not find that move. **An engine tool's gap: the engine line's** (or 4-4 on the test's OPEN list, with an R-id: the lead's call).
**C. 4-4's own data, mine to fix on a GO:** petals 3934 "4-4: 20630 px from 140" (the level lays no petals; the rule is at most 2
screens without one: petals along the lines, as lay.ts hangs them on roots); vineSelfSwing Easy 5083 "4-4 roll 1-3: liana 18240 to a
ledge 67 ms" (the master's swing h2 has the small deck p11.10 at 18791, inside the test's 700 px reach; the way on is line l13, but the
deck is judged as a landing: move it past the reach or give it a fair window).
**D. The flower-row sample guard (stageQuality 4716): "142 neighbouring flowers in rows" (needs over 150).** Each world's first four
stages are sampled; the old generated 4-4 brought its rows, the direct 4-4 brings none (red with glide at 4-7 too). Petals in a direct
row stand 150+ px apart, so 4-4's petals will not count. **The lead's call** (INT-11's precedent: widen the sample, never lower the guard).

### THE OPEN ITEM, the chime card on the real page (trace/logs/4-4-*.txt, the SAID lines)
- adult Normal upright, fresh save: NO chime card at all (Dot's cards: ropes x922, the kit's 'Flick up...' x1906/x3110, horn x6506, story
  x7442).
- kid Easy sideways, fresh save and lessons off: the kit's own tip "Chimes! Wind's coming." at x4150-4441 instead; the soldiers' line
  (laid at x4390, 450 before the chime at 4840) never shows.
- adult Normal upright, lessons off: the soldiers' line at x4340 (right).
The engine CALLS three chime lines there since the union (the zone's own line x~4320, the laid teach x4390, the kit's tip x~4560, RealPlay
said); the unit test's guide model shows one; the page does not. ENG-CHIME's to fix (the lead, 11:14 AM).

Times from `TZ=America/New_York date`. Day 1 (12-15): start 5:16 PM, GO 5:26 PM, stopped 6:43 PM (~1 h 35 m). Day 3 (12-17): GO
10:55 AM, report 11:15 AM. Cost $40.86 (get_session, 12-17 11:15 AM). Three of my day-1 messages carried hand-typed times; each
corrected to the lead.

### Day 1's record (kept below as written then: the bar on db6baaa8f, its 8 rescues and their causes, since fixed by ENG-44B/44C)

## The bar, counts lines copied from the logs
| check | head | counts line | log |
|---|---|---|---|
| castBots 1-40, both settings | db6baaa8f | kid N 39/40 179.8 s; kid E 40/40 164.9; adult N 40/40 179.8; adult E 40/40 166.2; child N 39/40 185; child E 38/40 178.7; middle N 37/40 173.5; middle E 40/40 176.9; expert N 39/40 154.7. 352/360, 8 rescues, 0 runs under 145 s | logs/castbots-1-40.txt, .jsonl |
| directLevel44.test.ts | db6baaa8f | `# pass 9 # fail 0` | (run at each commit) |
| plant: the chimes' teach row removed | c0a22224b + tree | `# pass 7 # fail 2`, restored `# pass 9` | logs/plant-chime-teach.txt |
| named: rollGuard, groundwork, thread, storyNoTwice, w4Runtime, easyMode, levels, directLevel44 | c0a22224b tree | `# pass 106 # fail 2` (the two levels.test reds then fixed: levels.test `# pass 14 # fail 0`) | logs/named.txt |
| unit suite (whole) | c0a22224b | see logs/unit-head.txt (running at 6:50 PM: 1,832 tests, 0 not ok) | logs/unit-head.txt |
| coveragecheck / knowncheck / registrycheck | 5990c0510 | `coveragecheck: PASS` / `PASS` / `a hand-made level, its sheets registered` | logs/ |
| paintcheck 4-4 | 2cc1beba2 | `paintcheck: PASS ... 32 builds of 1 stages` | logs/paintcheck.txt |
| drawcheck 4-4 alone, both ways | 2cc1beba2 | `PASS (72 s)`, `played 2 of 2` | logs/drawcheck.txt |
| seedlist --check | - | `seedlist: no listed stage "4-4"` (a direct level has no seed list) | logs/seedlist-check.txt |
| lock vs the base 3d07379e7 (base recorded 3264 builds of 102 stages) | db6baaa8f tree | `lock: 99/102 stages unchanged` (4-4, 4-3, 4-6 moved: below) | logs/lock-head.txt |
| real page, adult N upright / kid E sideways (fresh save) | 5990c0510 | both `"end":"shrine"`, `"lost":[]`, `"rescues":0`, `"pageErrors":0`; every laid line on Dot's card: ropes x738, chimes (the kit's) x6116, horn x9822, story x11194 (adult) | logs/page-*.txt, page/ |
| stills, final, 18 beats x upright/sideways x Normal/Easy | db6baaa8f | 72 shots, `EXIT 0` both | stills-final/, sheets sheet-*-*.jpg |

## The 8 rescues (castBots 1-40 on db6baaa8f), by cause
- THE DECK WALK-OFF (6 of 8: child N s29, middle N s13/s26/s37, expert N s8, child E s8): after a respawn on a soldiers' hung deck the bot
  walks off its end ("no jump, ground 12613,720 -> LIFE LOST", logs/traces/expert-normal-s9-c0a22224b.txt), again until game over; the
  restart at the first flag reads as "fell back down from here 8 times" at the far cliff. Engine line (ENG-44A, linePlan), the lead 6:43 PM.
- kid N s3, the master's swing (logs/traces/kid-normal-s3-db6baaa8f.txt): `165.03 single from 18040,640 -> 18135,562 ok` (caught the
  hanging line), then `168.17 single from 18085,546 -> 17814,651 ok`: let go swinging BACK onto the short line, and went on west along
  the lines (17482, 16952) until the rescue. The same backward let-go as kid E s10 earlier (logs/traces/kid-easy-s10-swing-frames.txt,
  `meant {"left":true,"jump":true}` on the swing).
- child E s37, the first broken gap on Easy (logs/traces/child-easy-s37-db6baaa8f.txt): `75.87 double from 8940,640 -> 9578,777 ok`
  (over L10 onto Easy's catch line under the gap), `80.27 single from 9840,770 -> LIFE LOST` (off the catch line's far end), then from
  the rest deck it went back WEST (8209, 7942, 7421, 6222) until the rescue.

## What the level is (src/game/direct/level44.ts)
No ground but the works' ledge and the far cliff; every rest is a soldiers' deck hung under a line. Beats in order:
1 the works (the ropes teach) - 2 off the edge (taut, hanging, taut) - 3 both hands (the long line, 1,300) - 4 the storm (tailwind over two
hops, its chime on the end post; the kit's chime line laid as the teach 450 before it) - 5 the first horn (teach at the rest line's start,
the story line at its end) - 6 the rest (the hung deck: flag, heart, panel 'hands.rest') - 7 the broken line (chime on the far line's post)
- 8 the horn into the swing - 9 the chime behind (a broken line whose chime is on its own start post, behind him) - 10 two horns (winch,
a short line to wait on, winch, the second's cycle 1.1 bars behind) - 11 the master (winch, short line, swing, chimed lane, the last line
over the far cliff) - 12 the far cliff, no words.
Easy: the broken gaps 10 shorter, horns warn twice as long (lay.ts), a catch line under each swing's gaps and each broken gap, a heart at
every flag. Small decks placed by rule (the fewest keeping flags < 2,250 apart, even, 500 from a swing, clear of lanes), Normal's carried
to Easy. Words: Dot's three rows in dotLinesData.ts (say.4-4.ropes / horn / somebody), the chimes' line read from dotTips ZONE_LINE,
the panel in storyStage.ts (HANDS: World 4's own scene, storm mood, rain), the stage row in stagePlan.ts.

## Files
level44.ts, registry.ts (one line), directLevel44.test.ts, storyStage.ts (HANDS, 'hands.rest'), dotLinesData.ts (3 rows), stagePlan.ts
(the row), skills.ts (glide required from 4-2: w4-mix ruling 4, REL-42's and DIRECT-43's line word for word; the lead: keep).
Tests that pinned the OLD 4-4, re-found by property: w4Runtime "Dot's knot" (w4With, DIRECT-43's helper text word for word; finds
4-8), levels.test "safe mode" (counts a direct level's lianas), levels.test "wide swing gap" (REL-42's text word for word),
storyNoTwice (panel pin + 'hands.rest'). Not touched, named: w4Stage44.test.ts builds the OLD proto 4-4 directly (buildProtoStage), still
green; stageClue.ts '4-4' ("The Wind Lane") shows on the clear card; pokeyJournal '4-4' (chimes) reads true still.

## Lock movers (the lead asked for a list)
logs/lock-head.txt, the head's tree vs the base record at 3d07379e7 (3264 builds, 102 stages): `lock: 99/102 stages unchanged`; moved:
- 4-4: everything (the level itself).
- 4-3: platforms (skills.ts glide required from 4-2: its generator may now lean on the leaf).
- 4-6: platforms, proto.catches, proto.dress, proto.kitDecor (the same skills.ts line).
(exit 1: none of the three passed as --intended; the gen2 'verdicts and drops' line is the tool's unhashed note, not a change.)

## Rough, named (the lead's rulings at 5:50 PM / 5:54 PM)
- Upright at a broken end the far line's post sits at the screen's edge (the piece's least gap 300-310 vs ~308 px ahead): carried by the lead
  to the engine line (camera look-ahead).
- Paired posts at every 90-px hop: accepted.
- The storm sky's far cliff tops read as a horizon upright: kept.
- The gust lane's painted warnArrow at the lane's top (zoneArt.ts:260): looked at by the lead, kept.
- The second broken line's chime (behind him) is out of an upright view at its broken end (480 back); in a sideways view and heard.
- The rest panel plays only if he stands on the rest deck: hanging on the line over it his feet are 80 px over the deck (PANEL.feet 60);
  a player who shimmies on skips it. Not fixable in data (HUNG.room 150).
- Left out (the lead's rulings): Dot landing on each chime post (no piece); holding the last line a beat too long (no piece).
- FOUND, not mine: on the first chimes Dot says two different chime lines: the laid teach ("When the chimes ring, a gust is coming. Hold
  tight!") and then the kit's own w4Play tip ("Chimes! Wind's coming.", w4.chime): stills-final/4-4-normal-07-gust-upright.jpg; the real
  page at 5990c0510 showed the same pair (x6116 and x7110).
- Upright, the two horns beat's second winch line and the master's swing sit at the screen's right edge from the line before (stills
  15, 16); sideways every catch and its chime show in one frame.
- The Easy catch line under a broken gap leads only back (by design: Easy never skips the gust); a hop off its far end is a life (child E s37).

## Polish check (I looked at every final still, stills-final/sheet-*.jpg)
Storm sky, painted lines and posts, hung decks under their lines, chimes on posts, the hanging lines on pulleys read as the soldiers'
works over the white; Dot's first card is tapped away after the arrival still; the rest deck's panel card shows (10-rest); the far cliff
with the shrine (18-cliff). Rough spots: listed under "Rough, named" above.

## Learned
- A bot run's 'fell back down from here 8 times' at the end of a level is the restart after game over: look for the lives first.
- Every bot strand here was a pairing of two pieces (a deck under a line, a swing after a winch line, a short line before a broken one):
  a new combination needs the bots' own skill for it before the level, or it is a piece to build first.
