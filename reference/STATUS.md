# Status (one page; rewritten, never appended). Lead: session_01FhBbYNaMzqjyr4Y3Ldjhke. Thu 12-10, updated 1:52 PM ET.

Rules: `reference/RULES.md`. CHECKED = the lead saw it himself; REPORTED = a helper said so. Every time here comes from `date`.
Yesterday in full (0.10.8 and 0.10.9 shipped, every lane, every check): `reference/archive/status/2026-12-09.md`; earlier days beside it.

## Matt's rulings (standing)
- World 3 goes one level at a time, each released when ready (pieces, then the level, then its release). Levels built direct.
- Every new Dot/Pokey line needs Matt's word (one question per level), unless he hands the choice over (he did for 12-09's open
  choices, 8:21 PM). "Just make decisions"; "100% urgency"; "solve the WHY". Only "push" is his.
- Builders on Opus 5.5 (engine high, xhigh for the hardest; levels high; release xhigh); Fable 5.2 an ADVISOR only.
- Painted art only (HF first); a code-drawn stand-in for a major look never ships. HF balance ~$25.35 (keep ~$10 in reserve).
- 12-04 (archive 2026-12-04-log.md:20-37): 3-6 = the board's mix WITH THE LEAD'S CHANGE: the right fern GLINTS IN DOT'S LIGHT (not
  stillness). The page: `git show origin/t-board-36:reference/design/v2/3-6.md` section 6. 3-7, 3-8, 3-9 picked the same day.
- 12-10 9:55 AM, Matt: "You can go ahead and start."

## Live
- 0.10.9 LIVE since 11:27 PM 12-09 (3-4 "The Humming Glowworms", 3-5 "Sleeping Vines", the help ladder; 0.10.8's 3-3 quick player
  with it): main 717888b01, gh-pages 083dd1bab, APK v0.10.9-53; Matt's test link EnK5 = main's build 1796874437-43bf. CHECKED 12-09.
- Rough in the live game, accepted for 0.10.9 and the first job today: 3-5's border line ("Nope. I'll be right here...") comes
  2,000-3,300 px late on every save, held behind World 3's fern tips; on a fresh save Dot's last line in 3-4 is lost at the exit.
  Evidence: reference/qa-reports/LEAD-1209/3-5-trace-50c78ed41-*.txt, 3-4-trace-*.txt (the lead's page plays and traces).

## Today, Thu 12-10: what reaches Matt, and by when
- Dot's lines on time (ENG-DQ): ON MATT'S TEST LINK since 12:11 PM (EnK5 version 1796922670-8919, built from 6deb66932 in wtrel; 424 files;
  smoke OK; dist-published updated). The lead's four page plays first, all SHRINE, 0 lives, BAR PASS 7/7 (reference/qa-reports/LEAD-1210/
  trace-6deb66932-*.txt): 3-4 adult N upright lessons-off and fresh; 3-5 kid E sideways fresh; 3-5 adult N upright lessons-off.
  It ships with 3-6's release (or alone, if Matt wants it sooner). DQ's whole suite still to report (~12:30 PM).
- 3-6 "All Ferns Look Alike": its pieces built and proven TODAY (two engine lanes + the lead's painted art), then merged and frozen,
  then the level. No date for 3-6 itself goes to Matt until its pieces pass (rule 1). Its new words go to him as one question.
- How Dot holds the light (the board left it open): DECIDED by the lead 10:00 AM: a glowworm riding on her back (the board's lean;
  the most animal-friend, the least like 8-4's jar). Told Matt.
- 3-6's words ASKED of Matt 10:41 AM as ONE question (7 new lines + the things' names; picture reference/qa-reports/LEAD-1210/3-6-things.png):
  thimble, spectacles, button tin on the path; brooch and locket hidden; yarn and hairpin kept for later. Waiting on his answer.

## Lanes (at most 4; the lead opens each every 30 minutes: its branch, logs and pictures, not its summary). As of 11:35 AM:
- ENG-36Z (the merge box), session_01FhBbYNbnpMS1H4dCGPL4TQ, xhigh, t-eng-36z. 11:10 AM, budget 12:40 PM, hard stop 2:10 PM, moved 12:58 PM to 2:30 PM (the card fix). All FIVE merged by
  12:02 PM (36Z first wrote 12:06 PM without the clock; corrected by it), head 9ac967d17 (SPD 7cbbb58ff, 36L a87dfbd88, 36F 8dfaf8f45, RAIL e2d876f19, the join 794b72ba7, DQ 9ac967d17); tsc 0;
  REPORTED so far: dotOnTime 24/24, dotLamp 9/9, fernPiece+fernBots 11/11, fernLamp 2/2, veil hash same, generality and artcheck PASS.
  RED in the suite: textSize.test (no text under 12 px): 36F's ab12f1a41 set the end card chip's two-line label to 10.5 px (36F's own head fails
  it, base passes; CHECKED by 36Z on both). RULED (B) 12:05 PM: fixed in the merge box at 12 px or more, the chip made to fit, never the test;
  stills of the chip both ways to the lead. New time ACCEPTED: frozen head + REPORT by 1:30 PM (the whole suite is the long pole; no cut).
  Done 12:11 PM in fa27f1bbd (12 px; the chip's column grows to its longest word); the lead LOOKED at its stills: fine at 2 things. FOUND by
  36Z and SEEN by the lead (card-chip-widest-12px-sideways.jpg): with 7 things, sideways, the icons wrap 3 rows and push the card's buttons
  off the bottom (36F's, same at 10.5 px). RULED 12:13 PM: fixed in the merge box: every button row on screen at 844x390 for 1-7 things,
  icons ~28 px or more; stills for 5 and 7 both ways. DONE 12:27 PM in b935ca9eb: the things are a bar of their own over the chips row.
  The lead LOOKED at card-5-things-sideways and card-7-things-upright and READ cardbar-measure.txt: 1-7 things both ways, last button 375/390
  sideways, 752/844 upright, icons 28 px, text 12 px: ACCEPTED. New frozen time ~1:30-1:45 PM (inside the 2:10 PM hard stop). RULED: freeze on
  the whole suite on 9ac967d17 + a re-run of every test file the two card commits touch, textSize and clipcheck on the final head (the full
  set runs again on the release head). REPORTED: lock 102/102, drawcheck 14/14, lampBots/fernBots 3/3 every tier, fern stills 18/18.
  12:35 PM REPORTED: bar e fresh traces on b935ca9eb 3-4 adult N up and 3-5 kid E side BAR PASS 7/7 (pre-DQ head FAILED both: the
  tool proven); lessons-off running. The lead LOOKED at bar f: the right fern glints in her light alone (good), a wrong fern at her edge (good),
  the door open with the rock cover: Dot sits over the find's words ("...DMA'S LOCKET!"). RULED 12:38 PM: fixed in the merge box (the words
  read whole with Dot near), stills both ways, drawcheck 3-88/3-89, lock unchanged.
  Look 5 (12:41 PM): 36Z pushed a108699ae (engine.ts drawPopups lifts any floating words off Dot's box; findWords.test RED before, GREEN
  after). 12:45 PM: the lead LOOKED at its stills (fern-find-words-whole-upright, fern-door-open-rock-cover-sideways): the words whole: ACCEPTED.
  REPORTED on a108699ae: lock 102/102, drawcheck 3-88/3-89 PASS, 47/47 piece tests; lessons-off traces 3-4 and 3-5 BAR PASS 7/7. Freeze when
  the whole suite on 9ac967d17 ends (darkBots the last file).
  12:56 PM REPORTED by 36Z: clipcheck on b935ca9eb FAILS, 4 new breaches: the cleared card WITH MEDALS puts its buttons inside the bottom
  inset (844x390, 412x915, 390x844); cause its own things bar (the card grew); its measure missed the insets and the medals card (named).
  RULED 12:56 PM: NO revert (3-6 shows five things: the old chip would overflow on 3-6 itself); fixed in place keeping every number the card
  shows, 12 px / 28 px, 1-7 things, medals or not, inside the insets; clipcheck PASS + the extended measure + medals stills. RULE 9 RE-DECIDED:
  the hard stop moves to 2:30 PM for this fix and the freeze only. Frozen ~1:45-2:00 PM (36Z's estimate).
  Look 6 (1:10 PM): the lead READ 36Z's REPORT draft (merges, conflicts, the join, the fixes outside it); no card-fix push yet. Both whole
  suites still running (36Z's on 9ac967d17, DQ's on 6deb66932); no red beyond the fixed UI-14.
  1:16 PM: the medals card fixed in a8f7e6d27 (every number kept; tighter rows); REPORTED its measure 56/56 (1-7 things, clipcheck's four
  phones with insets, medals or not). 1:21 PM: the lead LOOKED at the 5-thing medals card upright and sideways: ACCEPTED pending clipcheck
  (running since 1:16 PM): clipcheck PASS (83 known) on a8f7e6d27 (the lead READ its log). CODE HEAD TO FREEZE a8f7e6d27 (full
  a8f7e6d2760b165ab3dfc5d98427e6c78c94cf46); after it only its report folder (CHECKED). Waiting only on its whole suite's last files.
- 36Z 1:40 PM: its "12 files left" was wrong (it corrected itself): ~140 of 792 files not yet printed, ETA 2:05-2:25 PM. RULED (B): the suite
  finishes past 2:30 PM if it must (freeze only, nothing new); any new red goes to the lead at once.
- DIRECT-36 (3-6 the level), session_01FhBbYJy58buGm2udUQ19df, high, t-direct-36 from a8f7e6d27 (36Z's code head). Started 1:41 PM: READ
  AND PLAN ONLY; checkpoint (a) at 15 min; GO waits for 36Z's suite (rule 2: no laying before the pieces pass). The seven lines in its brief are
  PROPOSED pending Matt (decided 1:32 PM; one place each, so his answer is a text edit; nothing ships without it). Budget 2 h, hard stop 4 h,
  counted from GO.
  Checkpoint (a) 1:49 PM: the plan (25,000 x 2,900; 10 beats; 14 flags; 8 line rows by id) READ by the lead at 1:50 PM. RULED: 3-6's relic_hunt
  target 3 -> 2 (the two door things), so the exit is never locked (the board's own rule, 3-6.md: never locked; row 20); line 1 after she
  has the light; flag gaps 1,500-1,900 with only the pre-climax exception (two gaps in beats 8-10 to fix); a still of the trail to secret 1.
  GO waits for 36Z's suite.
  FOUND by DIRECT-36 1:52 PM (CHECKED by the lead: the files exist, no piece draws them): the painted grotto.webp and glow-mushrooms.webp have
  no piece. RULED: they are pieces, so the engine line builds them (ENG-36G below) while DIRECT-36 lays the rest; DIRECT-36 merges ENG-36G
  when final and adds `back: 'grotto'` and the mushroom xs (shapes fixed in the brief). World ~1,600 tall (no shaft). Goal row 5 -> 2 (the
  map words unchanged, '...Find 2 of them.'; stagePlanGoals stays green; the end card still 'N of 5').
- ENG-36G (the grotto wall + the mushroom trail), session_01FhBbYJm9n3iEa5uz7wEtYj, high, t-eng-36g from a8f7e6d27, brief eng-36g.txt.
  Started 1:52 PM. Budget 45 min, hard stop 1 h 30. Drawing and data only; toy 3-88; lock unchanged; veil hash unchanged with no mushrooms. DQ's whole suite still running (at 12:36 PM DQ was waiting for it to pass 3,200 tests; no red reported); its hard stop 2:02 PM. THE JOIN AGREED: the ferns read lightAt, FERN.litAt 0.5 (her
  edge crosses it mid-edge); render's veil block moved into fillVeil() unchanged (veil hash same); the toy's door-fern glowworm asleep so
  her light is what shows it; fernLamp.test 2/2 with two planted faults failing. Limit named: the bots read lit everywhere headless.
- DONE: ENG-DQ (Dot's queue) 10:05 AM-1:22 PM (3 h 16 of 2 h; the extra was its whole suite's runtime, 110 min), final b7e29fcba, CODE
  6deb66932 (src unchanged after it: CHECKED). The lead READ its suite log: 5193 tests, 0 fail, 3 todo (main's), EXIT 0; and ran his own four
  page plays on 6deb66932 (all BAR PASS). REPORTED: lock 102/102, 385/385 Dot-related tests, dotPace --fresh 55/55 identical, 3-3 sayspage
  PASS (6.2 s vs 19.2). NOT CHECKED: 1-1's touch coach on the page (the bot sticks at 1-1's opening on base and head alike). On Matt's link
  since 12:11 PM; merged in ENG-36Z. Accepted 1:22 PM; archive once idle. Cost: not shown by get_session.
- DONE: ENG-DRIFT (rail head) 11:44 AM-12:03 PM (19 of 45 min), final 6080db08e (fix 00091bd64: rail.ts:258-263 + its test). The lead READ
  the diff and the report and re-counted its castBots rows: 3-5 1-40 all 9 lines PASS 40/40, 0 rescues, 0 lives, base and fix; expert N's
  runs sit in three groups (~250/290/315 s), two seeds moved up a group (mean +1.6 s, worst fell): ACCEPTED. Test base RED, fix 13/13, planted
  old clamp caught; lock byte-identical; drawcheck 3-5 PASS. Ships with 3-6's release (merged there, not in 36Z). Archived, $3.14.
- DONE: ENG-RAIL (bots) 11:07-11:41 AM (34 min of 1 h), final 739b3ffd9, tools only. The lead READ fix3-35.txt: castBots 3-5 1-40
  all 9 lines PASS 40/40, lives 0, none under the floor (medians 247-516 s; the waits cost +21 to +117 s, RULED accepted); castBots.test
  29/29 with the plant failing as it should; 3-3 identical; no check reading bot times got worse. Merged into ENG-36Z.
- DONE: ENG-36F (the ferns) 10:04-11:34 AM (1 h 30 of 2 h 30), $32.85, final b58f78c57 (code ab12f1a41). The lead looked at its stills:
  glint, dew, rude puff, parting door, the hollow; the cover the lead's painted rock face; Grandma's seven things as PICTURES on the
  pop-up, the chip and the end card (names from data). clipcheck, artcheck, drawcheck 3-88, lock 102/102, 14 planted faults (REPORTED).
- DONE: ENG-SPD (the speed test) 10:02-11:10 AM (67 min of 1 h), ~$5.6+, final 8f6043934 (code 177ee3955). The lead READ its final log
  (tsc 0; stageQuality 26/26; the planted slowdown caught; lock 102/102; only the test file changed) and the CI line (job 149281344013).
  DECIDED 11:05 AM: ship the scaling (spread 2.9x raw -> ~1.5x scaled across CPU types; never easier than raw on a fast runner; REF 58 kept
  though EPYC measured 43), with the CPU/ref/raw/scaled print as data; NOT machine-independent, said in the test, gates.md, the REPORT.
  Follow-up job: a reference with the builder's memory profile fitted to the CI pairs. Found, not its: wall-clock tests in
  meecaMusic.test.ts:25 (under 50 ms), darkHarness.test.ts:47, stageSheets.test.ts:187, seedListLoad.test.ts:~176.
- DONE: ENG-36L (Dot carries the light) 10:04-11:08 AM (1 h 04 of 2 h 30), $20.29, final 4cb2c271c (code b9408518d). The lead READ: veil
  calls hashed same as base with no lamp (planted change caught), lock 102/102, flight byte-identical, lampBots 3/3 every tier; stills
  looked at, two redos done (ground glare under the floor halved by 60 px; rim moss only as a short lip). Archived.
- 3-6 PAINTED ART: round 1 16 pieces (dbfeac683; white flecks re-cleaned 7ea379be3); round 2 the rock face (88c12a804). HF ~$1.65 today.

## Next, in order
1. ENG-DQ (engine, xhigh): Dot's queue. A line the level lays at its spot outranks a wayside or tip line; a tip about a thing he has
   passed is dropped; a line queued at the exit is not lost (ENG-33N). Bar: the lead's lessons-off and fresh-save traces of 3-4 and
   3-5 every line ok; 3-3's sayspage; the lock unchanged.
2. ENG-SPD (engine, high, ~1 h): stageQuality.test.ts:509's speed bar sits inside CI runners' own spread (p90 277-507 ms for one
   code): measure against the runner's own speed; never loosen the bar; the planted-slowdown test still fails.
3. 3-6's pieces (section 6's honest cost): ENG-36L Dot's light (M: lantern.ts's ring, followed, no drain; taller upright, longer
   sideways; never fully black; no blind jump) and ENG-36F the fern pieces (the glint in a light, the fern door to a pocket room, the
   dew decoy (replaces the wind decoy), wrong and rude ferns, the count); the lead's HF art round 1. Then ENG-36Z (merge box, frozen) -> DIRECT-36 -> the
   lead plays it -> the release.
4. Bots: railPlan waits for drift and holds still through its reaction (3-5 middle Easy seed 32, 39/40).
5. Tools: sayspage for stages without a giant; remove the dead hand-built plans of direct ids.
6. Follow-ups carried (detail in the 12-09 archive, "Next" item 6): water per pool at its own surface; deploy.yml test jobs need a time
   limit; 4-7 as played unproven; no climb is bot-proven; 3-3's upright framing; drawcheck time (~19 min); scratch worktrees.

## Scoreboard (levels live / hours per level / dollars per level)
- World 3 levels live: 5 of 9 (3-1, 3-2 in 0.10.6; 3-3 in 0.10.7; 3-4 and 3-5 in 0.10.9, 12-09).
- 3-5: 4 h 06 from the lead's first brief to played at the exit (target 5 h); pieces + level about $55 logged (ENG-35G $17.53,
  ENG-35Z $17.05, DIRECT-35 $19.74+; ENG-35H not logged) + HF $0.73.
- 3-4: pieces about $123 (eight engine lanes, 12-08/09) + DIRECT-34 $41.25 + HF ~$1.35. REL-0109 (both levels) $73.06.
- 3-3: about $375. The trend is down; the target is one sitting of ~2 h for the level itself.

## Where the hours went on 3-4/3-5 (the one change, tried on 3-6)
- Both levels' last faults were Dot's lines arriving late or lost, found only by the lead's traces on the real page after the level
  was laid. THE ONE CHANGE: the line trace (says.mts + trace.py, lessons off and a fresh save) becomes part of the engine bar for
  any piece that queues a line, so a level cannot be laid on a queue that loses its lines (in ENG-DQ's brief).
