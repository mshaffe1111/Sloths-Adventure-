# Status (one page; rewritten, never appended). Lead: session_01FhBbYNaMzqjyr4Y3Ldjhke. Written 12-03 10:18 PM ET.

Rules: `reference/RULES.md`. CHECKED = the lead saw it himself; REPORTED = a helper said so. Every time here comes from `date`.
THE TEAM STOPS AT 10:30 PM ET ON 12-03 (Matt). The lead runs on Fable medium (Matt, 9:06 PM).

## The direction (Matt and the lead, 12-03 evening)
- Matt: the remake began because "the game was too repetitive"; every level should be unique; the repetition was the stretches,
  the look AND the ideas; the cure is the great moments of his favourite games in our own rainforest version. He has beaten
  every level, so every live level is beatable. The lists: `reference/plans/INSPIRED-BY.md`, `PLATFORMER-100.md`, `WORLD-MAP.html`.
- CHECKED in git: the hand way made Worlds 1, 3 and 4 in three days (10-23..10-26); the level maker (gen2) made 18 remakes in
  five weeks. The "more engine makes every level faster" promise did not come true.
- THE LEAD'S CALL (told Matt, his to overrule, no objection): after 3-1, NO level is remade into the engine. A level is made
  DIRECTLY: one hand-made layout in its own file, its 2-3 moments from Matt's lists, never a recreation of another game.
- ASKED Matt, not answered, nothing waits on it: A one hand-made layout per level (lead's pick, what 3-2 is) / B a few, picked
  at random / C fresh every play.
- Design pages exist for 3-1..3-9 and the hidden stage (origin/t-design-31-32, t-design-33-35, t-design-36-39).

## Direct 3-2 "Prowlers Never Look Up" (DIRECT-32, session_01FhBbYNop8NgdW9j5zKeviz, branch t-direct-32)
- How it is built: `src/game/direct/registry.ts` (stage id -> builder, consulted first in stageGenerator.ts generateStageOn),
  `src/game/direct/lay.ts`, `src/game/direct/level32.ts` (NORMAL_32 / EASY_32), `src/game/directLevel32.test.ts`,
  `tools/direct/shoot.mjs`. Brief: `reference/handoffs/briefs-1203/direct32.txt`. Report on the branch:
  `reference/qa-reports/DIRECT-32/REPORT.md`.
- Clock (REPORTED): started 7:43 PM, whole level playable at 18 minutes, called finished at 37 minutes, bots 9 of 9.
- CHECKED by the lead: played e0fccb34c and 9b8801171 in the real page with real key presses to STAGE CLEARED (Normal
  upright 183 s 3 hits; Easy sideways 188 s 3 hits; Normal sideways 156 s 2 hits; 0 lives lost); opened all 42 stills.
- FOUND about 9:20 PM (REPORTED, with flights): the level can be WALKED under the roots in under 2 minutes, skipping its idea.
  RULED: ISLANDS. Each prowler floor is an island between two 460 px soft-water channels; the root is the only way across.
  Keep beat 7's twist and beat 8's walk; the landing after beat 7's root must not be lit (the lead was hit there within a
  second in all four replays); add a test "can the level be finished without its idea?"; push at 10:20 PM whatever its state.
- Rough, named: upright, the bottom 35-40% of the screen is black in the dark beats (camera rule); root ends carry a glow-cap
  stand-in (a painted anchor is an art job, ropeArt.ts:165); den flicker and "two eyes far off" not built; Dot's "Can't see
  you" line stays up about 14 s (whose rule: not answered); lit-patch cost differs from the design at the real creep 85 px/s.
- FINAL a15fc4993 at 9:54 PM (2 h 11 min on its clock, three lays; REPORTED: level test 22/22, bots 9 of 9, none under
  120 s; whole suite NOT run on this head). Islands built (440 px channels), beat 7's landing dark, the "without its idea" test in.
  CHECKED by the lead about 10 PM: replayed a15fc4993 with real key presses, all four to the exit, 0 lives lost: Easy upright
  201 s 0 hits, Easy sideways 212 s 0 hits, Normal upright 259 s 1 hit, Normal sideways 260 s 2 hits. Film frames looked at (two).
- ON MATT'S LINK since 12-03 10:06 PM ET (CHECKED: smoke OK, four publishes, 417 files, version 1796353560-b380):
  https://claude.ai/artifact/EnK5hmtGubQeKhKEdgignb, built from a15fc4993 in scratchpad/d32build. That head sits on the
  3-1 kit line, so the link's 3-1 is the UNFINISHED engine 3-1 (floating thorn beds). No Artifact tool here: publish_files
  (slug 6f9a6a43-ac66-4d58-a876-d14b7a84d968), first call mode replace, each call under 64 MB, real copies not hard links.
  Not agreed yet by the lead: stageQuality's oldGen list leaves direct levels out (the builder did it and named it).

## 3-1 (release 0.10.6, engine path): its route is decided FRI 9 AM with the yes/no owed to Matt
Finish it on the engine, OR freeze one proven layout as a direct level and fix it by hand. What the engine route still needs:
- THORN BEDS (REAL): 600 of 600 listed beds float; pipeline.ts:3128-3146 reads a bank on ONE side as a walled hollow, since
  4bd21a48a (11-30). w3Thorns.test.ts:121/:150 red. The lead opened the still on t-ready-31.
- rollGuard:42 (REAL): the pacing tool on a down stage. ENG-ROUTE-a HELD, brief never sent.
- 'flown' (REAL): ENG-DROP-a's fix 758e6caaf on t-eng-dropair (REPORTED: lock 796 of 800 identical so far, 0 changed).
- THE RED TABLE (READY-31-a, t-ready-31 8a73ccade, REPORT 'JOB A', 19 rows; REPORTED). On 0721eec5e, tests/pass/fail by
  shard: 810/796/13, 805/802/3, 752/708/44, 724/722/2, 852/849/2, 724/722/1; CI tool line 478/473/4. Every red is new on
  the kit/release line; none comes from main. Fixed there: darkBots, darkHarness, towerBeds, lureBots, rootBots, the
  drawcheck half of registrycheck. RULED 9:35 PM, fix by reading today's fact from the roll or table: sporeBots x7,
  stageModes:73, stageQuality:82, stageSheets:24/:48, w3.test:250, paintcheck.test:25, libstage.test x2.
  UNKNOWN, edited by nobody: w3HurtShelf:10, w3Tower:109/:123, w3Sig31t:138 + w3Sig31:133, stageQuality:177.
- Then: one release session merges the lanes, rebuilds 3-1's layouts once, runs the full set; the lead plays it; Matt pushes.

## Lanes at the stop (12-03 night; nothing is running)
1. ENG-DROP-a session_01FhBbYLz2ymKMLKnT8mGAMu: STOPPED, t-eng-dropair 8b9b7279a (REPORTED pushed). Lock done: 800 builds,
   796 identical, 0 changed; 4 threw on both sides (3-1 Normal 1-4: with the leap fixed they now stop on 'hazard.untaught',
   a hurt drop within 1300 px of the start: one more 3-1 fault). Suite shard 1 of 6: 784/778/5, all 5 inherited. Shards 2-3
   and 3-1's yield CUT; shards 4-6 not run. Next step at the top of reference/qa-reports/ENG-DROP-a/REPORT.md.
2. READY-31-a session_01FhBbYJZERRfYE8Jp56p4Eh: STOPPED, t-ready-31 b14816cd2 (REPORTED pushed). Eight reds fixed there
   (darkBots, darkHarness, towerBeds, lureBots, rootBots, stageModes, w3.test, paintcheck.test); drawcheck alone PASS with 3-1
   and 3-1-sky (1076 s). Open: sporeBots, stageSheets, libstage (the rebuild); stageQuality:82 needs the lead's look first
   (it says the test already leaves 3-1 out, so the red is a data fact). Its REPORT's top holds the merge order.
3. DIRECT-32 session_01FhBbYNop8NgdW9j5zKeviz: STOPPED, t-direct-32 a15fc4993 (above).
FRIDAY'S FIRST THREE MOVES: (1) 9 AM: yes/no on 3-1's 1 PM time and its route, to Matt. (2) the stump fix onto his link.
(3) the World 3 page by noon. Then read Matt's word on 3-2 and start 3-3 direct.
- Frozen green: the stump fix, t-eng-perch-e e82844137 (code 6b0455673). CHECKED: its pushed full-suite log ends
  `# tests 4595 # pass 4592 # fail 0 # todo 3`. To land: its REPORT step 3 (catalog conflicts via `tools/carry-picks.py`).
- Other heads: main d64312fb; release-0.10.6 0721eec5e; t-rel-0106-w3scope 519b26859; t-build-32 b99d45439 (READY-32's
  report: 3-2 on the engine path needs nine faults and four registrations fixed, 0 of 12 layouts clean).
- To archive after a fresh get_session shows idle: the three lanes, REL-0106 session_01FhBbYMi3aZjUgJfEFzVQDJ; ~100 old ones.
- Helper containers are reclaimed after about 20 minutes with no turn running: a helper with a long run wakes every 8 minutes.

## Promised to Matt
- FRI 12-04 9 AM ET: yes or no on 3-1's 1 PM time, and 3-1's route.
- FRI 12-04 morning: the stump fix on his link. (Direct 3-2 went on his link 12-03 about 10:08 PM.)
- FRI 12-04 noon ET: the World 3 page, rewritten around the direct way (which level, which moments, what art is missing).
- FRI 12-04 1 PM ET: 3-1 ready for his "push": UNLIKELY (told him).
- MON 12-07 6 PM ET: the decision point. Daily: levels live / hours per level / dollars per level (the lead must read
  DIRECT-32's cost himself; the builder could not).

## Next, after Friday's first moves
1. Rewrite RULES.md's flow and the cards for the direct way: a level is one file and its test; the engine line shrinks to
   shared tools. Add to the level card: dump one built stage first; fly the design's numbers on the real engine; the
   "finished without its idea?" test; grep old tests that go through the loader.
2. 3-3 direct, clock on, from its design page.
3. Engine-line items found, not fixed: 'normal-w3' reuses jump limit 143 (real 139/129); the thorn-bed lay; the pacing tool on
   down stages and root creeps; upright camera framing in the dark; the painted root anchor.
4. After 0.10.6: roadmapcheck and timecheck out of CI; retired files into `reference/archive/`.
Held, not landed: wall band trim d581d2576; intro rise cca4cf441; 4-2's pillar strip; 10-1's post.

## The lead's own misses (12-03)
Times typed ahead of the clock (now every time comes from `date`; commit titles carry none). Three commits outside the commit
script. A brief naming a taken branch. The 11-27 cost measure shown as a total. Two recommendations to Matt revised on evidence.
