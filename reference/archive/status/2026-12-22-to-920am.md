# Status (one page; rewritten, never appended). Lead: session_01FhBbYN8wYBCXvN3ZxMVwY8. Mon 12-21, rewritten 10:41 PM ET for Tuesday's start.

Rules: `reference/RULES.md`. CHECKED = the lead saw it himself; REPORTED = a helper said so. Every time here comes from `date`.
The lead's branch is `claude/practical-hopper-ddpvwh` (this session can push only there). Helpers read RULES.md, the cards and the methods from
`ccr-30301e37-pzupmq` (5c0951528). Monday in full: `reference/archive/status/2026-12-21-to-1041pm.md`. Earlier days in the same folder.

## Live
- **0.10.17 MERGED by Matt 10:30 PM 12-21** (his word 10:26 PM: "Let's do a push."): PR #94, main db5991b365c2410e8af774c5fe2ec930d96f5807, its files exactly the release
  branch's. Publish run 50963615280, APK run 50963615159. LIVE, CHECKED 11:15 PM: Publish 32 of 32 jobs
  green, gh-pages 1c69ea61e ("Publish db5991b") holds 0.10.17, its pages deployment succeeded, APK v0.10.17-62 on Releases (the site itself cannot
  be opened from here).
- World 3: 9 of 9. World 4: 8 of 9 (4-9 left). Matt's test link EnK5 = the same build.
- KNOWN IN 0.10.17: 4-7's wayside line can be cut by the first climb tip and come back once (engine queue).

## Matt's rulings (standing)
- WORLD 5's WAY (Matt 12-20 8:10 PM, verbatim): "I want to know 3 games that is potentially for each level. Why we're picking those. I will
  then tell you which ones I like. We will then have 3 individual agents do pitches based upon the part of the story. You will then pitch
  those 3 to me, and then based upon the main one I pick, you can then pick out any of the best elements of the remaining 2 to add in."
  Steps: (1) a fresh scout, 3 games a level from his list + why; (2) Matt picks; (3) 3 pitch agents; (4) the lead pitches the 3 per
  level; (5) Matt picks the main one; the lead adds the best of the other two. The 12-19 vote and w5-mix.md are set aside.
- WORLD LENGTH (Matt 12-19 1:08 PM, his answer to the lead's question): ship 4-5 and 4-6 as they are (about 2.5 min each); the lead's
  own November line "each world plays longer on average than the one before" is RETIRED. Matt's 2-minute floor per stage stands.
- NORMAL PACE (Matt 12-17 10:38 AM): the all-out "use the week" burn (12-15) is over. The lead runs about five working lanes at a time,
  resumes a lane only when it is needed, and lets waiting lanes sit idle (an idle lane costs nothing; a resumed one re-reads its whole context).
- LANES ARE THE LEAD'S (Matt 12-15 11:37 AM): the lead sets the count (RULES rule 8); every lane looked at every 30 minutes.
- STORY IN A BOX (Matt 12-15 1:36 PM: "That may be the best innovation we've had in this game in a long time."): every new level tells its
  story in boxes on its own ledges (`src/game/direct/stagePanel.ts`); the lead writes their words. Older worlds: a later question for Matt.
- MORE THAN ONE LEVEL AT A TIME (Matt 12-14 2:33 PM). Each level: pieces (engine line) -> the level (data only) -> its release; levels
  built side by side share ONE base (World 4: t-eng-w4base).
- WORDS ARE THE LEAD'S (Matt 12-11 10:28 AM): Dot's and Pokey's lines, 12-word cap per card, named to Matt when the level ships.
- ART IS THE LEAD'S (Matt 12-12 11:42 PM); HF runs from the lead's thread whenever needed (Matt 12-15 5:59 PM). Painted art only (HF
  first); a code-drawn stand-in for a major look never ships. About $10 stays in reserve; "paint" from Matt tops it up.
- NO TUNNEL VISION (Matt 11-18, 12-11): design choices come from fresh helpers deciding for themselves, from PLATFORMER-100-MATT.md.
- EVERYBODY ON OPUS 5.6 (Matt 12-21 7:03 PM: "going forward, have everybody work in Opus 5.6."), the advisor too: engine high (xhigh for
  the hardest), levels high, release xhigh. tools/team/models.json and its gate carry it. The four lanes already running finish on the
  model they were started with (no tool here changes a running session); every new or replacement session is 5.6.
- World 4 (12-11): the lead's mix `reference/design/v2/w4-mix.md`; Matt's page https://claude.ai/artifact/PmoQwr4ok6Znrrs6BwE8WV.
- CALLS OF THIS SIZE ARE THE LEAD'S (Matt 12-21 5:48 PM: "Hey, I'll let you decide things like this."): decide, tell him in one line.

## Tuesday 12-22, in order (NO HELPER IS RUNNING; each starts on Matt's go for the day, Opus 5.6)
1. **THE LEVEL CHECK'S BOUND** (holds 4-9). It is too strict: of 330 links 1726d31af drops on 1-1, 202 are buried steps (right), 125 not done in
   ~82,000 flights, 3 REAL (Easy doubles over 277-287 px). levelCheck.ts:647-660 airReach, airPath.ts Flood.spans, 36-54 px short; it refuses,
   never lets a bad jump in. RULED: the bound flown on the engine's own step (doubles, take-off to where a late press still jumps), no pad;
   then ONLY the runs of tierBots.test that still move are re-recorded. Page: ENG-BOTS2 REPORT on t-eng-bots2; lists in logs/tierBots-1-1/.
2. **THE EATEN JUMP** (live today): a jump pressed 0 or 1 frame past an edge beside a climb's top is taken by the climb and lost (3-7 x 10,024;
   146 of 197 climbs stand so by place). Own commits. Page: ENG-VAULT REPORT. Then 3-1's still pair, and a count of bare sides in Worlds 5-10.
   Both by ENG-BOTS2, session_01FhBbYKV1CuNMchJiHNsqq3 (it may push only t-eng-bots2).
3. **4-9 TO ITS RELEASE**: join t-eng-spirefoot 553a168b8 + t-eng-bots2 (bot 4547ea988, vault a8eb035e5, then 1 and 2) + main db5991b36. Trial: tower and
   bots2 0 conflicts. The whole suite ONCE on that head; the 9 walkers outside the suite; registrycheck --stage 4-9; a lock against live MAIN
   (did the strict check move any live layout?); LOADFAST's owed runs (`STAGES="1-1" tools/barc2.sh 20` rotated, the CI shard like for like;
   check-7 arcs NOT RUN); the lead checks the words and plays to her door. RULED: ring 2's crumbling stones stay (110 px).
4. **5-1, side by side with 3**: brief ready, `reference/handoffs/briefs-1221/direct-51.txt` (base main db5991b36 + t-eng-w5base 8b4c8a2d0, 0 conflicts).
   Pieces FROZEN. Owed: 402 touched files never reached (named in ENG-W5B's logs). Watch: chair, still, spider, double are first taught in the
   live 5-1. Joining it with 4-9's line later: 2 conflicts (CATALOG-MASTER.csv, lay.ts).
5. **SLEEPY STEP 1B** (t-art-w5sleepy bb58c8024): ONE Hugging Face create, Matt's tap, ~$1.60; bar: line luminance 70 or more, band 0-1 px. Needed
   before anything of World 5 goes toward main. HF: only the create, status and terminate calls wait on his tap; the lead calls none.
6. The release after: MIDPLAY's five commits (42c6f04e6, 71d05dbba, 7dbeba09e, 1e71434f3, decb7bceb) + 16d9d4f9d, the danger watch decided.
7. ENG-LAIRDRAW (boss lairs' drawing: 5-10, 6-10, 9-10, 10-10). 8. ENG-WATCH (RULED 4:37 PM 12-21: the watch leans the way he faces, 212 px
   ahead, 168 px behind; the lesson cards' safe-to-stop the same; the kick and the shadow read one middle).
9. 3-1: every bot reaches the shrine only WITH RESCUES (x 695, 483, 477), the same since 0.10.6 (CHECKED by the lead): the bot's or the level's?

## Branches that hold work (all stopped)
t-eng-spirefoot 77bac77b2 | t-eng-bots2 289d05816 | t-eng-w5base 8b4c8a2d0 | t-direct-49b 3cf9f4726 | t-eng-loadfast b4fa0963f | t-art-w5sleepy bb58c8024 |
t-art-w5props 075224679 | t-eng-midplay-b c80f5c563 | t-eng-midcast-b 4b3c39eb7 | release-0.10.17 20e14f0a8 (merged).

## Waiting on Matt
- PARKED: main still carries the pre-12-03 CLAUDE.md, laws hook and lead notes; the current ones ride in with a release, docs only, on his word.
- Pictures shown, no word back (none needed): 5-1's props (8:19 PM), 4-9's tower top (8:40 PM), the climb fix (9:09 PM); 5-1's words (8:03 PM).

## Engine queue
a story line must not start when a first-time lesson is due inside its read time, and the card timers
   move off the wall clock (way.4-7 twice, REL-49's BISECT.txt c5ddc7285). Then, unchanged: touch-input castBots; 4-9's story plate decode on the main thread; the climb-down lesson; 4-5's first net
   knot upright (Dot half off-screen); 4-7 upright exit words under Dot; soil seams w5/w6/w7/w10; soilseam.cjs RED 1.
QUEUE THEY LEFT: ENG-RECORDER (one shared recording context; veilVignette first); a lidded pool's soil darker than the bank (toy 2-97);
soilseam.cjs in no check, 1-1 reads 0.51 over 0.5; the breath read's true middle (ENG-WATCH, design); a behaviour check for Dot's
first-time lines; the bots: hopping back off a goal ledge (4-5), headless and page disagreeing at 4-9's frond-3 stone. NEXT PAINT BATCH:
the flat cushion, painted soft ground, the hedge mouth, a pink orchid half frame, Dot's wing-to-pouch frame, a wheel with clear gaps.
CARRIED: 5-5, 1-10, 2-10, 3-10, 4-10 every bot tier 0/40 on the base (ENG-MIDCAST-B 12-21; 5-5 looked at when World 5 is rebuilt); 8-5 kid
Normal 0/40 with 157 rescues on the base; easyMode.ts:140 check 7 without arcs, count NOT RUN; 8-9 Normal and 4-9 unbeaten by every bot tier (0/40 on base); 10-2 child N 0/40 on base; child N s26 bot late start; 4-2
updraft-top HUD overlap; netting frames art repack; 4-2 tapped wind-line drop; Dot over "Touch the door!" (4-8); only the last hint due
in a frame is said; old 4-9 mist band hard ends; the knot stall near x7400; 10-7 Normal 0/40 every tier on base.

## Scoreboard (levels live / hours per level / dollars per level), written 3:18 PM 12-21
- Live on the new maker: World 3 9 of 9; World 4 8 of 9 (4-9 left).
- WORLD 4, dollars per level (REPORTED: a helper read the platform's own cost figure for 116 sessions since 12-11; 10 had none yet;
  full tables reference/archive/status/scoreboard-w4-2026-12-21.md). Lanes naming one stage: 4-1 $113, 4-2 $117, 4-3 $358, 4-4 $158,
  4-5 $147, 4-6 $108, 4-7 $220, 4-8 $183, 4-9 $201 so far = $1,606, about $178 a level. Plus World 4's shared engine $228, its
  releases $307 (REL-49 not in yet), its design $22: about $2,163, or about $240 a level all in. Not placed: six lanes, $216
  (ENG-WIND $132 is likely World 4's). World 3 for scale: $784 levels and engine + $122 releases.
- HOURS: only wall time from a lane's start to its last event is known (an idle lane still counts), so it is an upper bound and not a
  fair "hours per level": 469 h across the 42 stage lanes; 4-3's 135 h is two lanes left idle about 50 h each. A true figure needs
  each lane's start line and report time; owed by the lead, per level, from the next level on.
- The 12-20 lead's session: $1,213 since 12-03. Everything since 12-11 without it: $3,718. Today from 2 PM: $36 so far (9 lanes not
  yet priced).

## Owed on the cards (they go to main with a release, on Matt's word)
- INHERITED = red on live main, run alone, same name; anything else is an OPEN FAULT. - castBots across branches hold the BOT fixed. - A painted
piece he stands on is measured, painted top against solid top. - An engine change is compared with the LIVE game on every stage with the thing it
touches; that run is never the part cut. - A frame result is its ratio, the bar and PASS or RED, taken with a readback closing each timed render
(without one 4-3's late drawing was missed and 4-9 read 1.49x; the true base was 0.80x). - Push before you name a file.

## Log
- 10:41 PM: 0.10.17 publishing: the APK job done, 12 of 31 Publish jobs green, none red. THE LEAD'S JOINED RUN (553a168b8 + 4547ea988; not the vault), a look
  ahead for 4-9: 1,202 tests of the first batch 0 red, gen2/game.test green (1,560 s), 380 of the other 823 files done, 0 red; still going.
  4-9's line does not slow the tests (easyMode.test 246 s on 0.10.17, 257 s joined).
- 11:16 PM: 0.10.17 CONFIRMED LIVE (above). His handoff doc's top part brought current (0.10.9 to 0.10.17 added; next is 4-9, then 5-1).
- Tue 12-22 12:12 AM: THE LEAD'S JOINED RUN IS IN (reference/qa-reports/LEAD-JOIN-49/): 819 of 823 files green, 3 RED, 1 not finished (gen2/darkBots.test.ts; still running at 12:12 AM, stopped by its time limit). All 3 reds run alone: green on 0.10.17's code, red on the join, so they are 4-9's, and HOLD 4-9: (a) petals.test: 4-9 has 2447 px with no petal, from x 11190: the level (its row's petals); (b) netKnotTeach.test, 2 tests: with 4-9 laid direct no shipped level has a knot on the ground that frees a vine; the test's own note asks for a toy row (ENG-47DRAW job 4): engine line, never a loosened test; (c) pieceHook.test: engine.ts draws the pieces a second time for the tower (about lines 10167 to 10212), so 13 calls where 7 are pinned: engine line proves no layer is drawn twice in one frame, then the check covers both paths. These go into Tuesday's 4-9 work, before the join.
