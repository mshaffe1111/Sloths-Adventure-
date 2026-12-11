# Status (one page; rewritten, never appended). Lead: session_01FhBbYNaMzqjyr4Y3Ldjhke. Fri 12-11, updated 10:29 AM ET.

Rules: `reference/RULES.md`. CHECKED = the lead saw it himself; REPORTED = a helper said so. Every time here comes from `date`.
Yesterday in full (3-6 built, its fixes, the night call): `reference/archive/status/2026-12-10.md`; earlier days beside it.

## Matt's rulings (standing)
- World 3 goes one level at a time, each released when ready (pieces, then the level, then its release). Levels built direct.
- WORDS: Matt 12-11 10:28 AM, asked 3-7's words: "Going forward you can make these decisions." The LEAD now decides each level's new Dot and
  Pokey lines (12-word cap per card; from the board's pitches; in character) and names them to Matt in a line when the level ships. 3-7's set
  DECIDED as asked (STATUS "3-7's words" below). "Just make decisions"; "100% urgency"; "solve the WHY". Only "push" is his.
- Builders on Opus 5.5 (engine high, xhigh for the hardest; levels high; release xhigh); Fable 5.2 an ADVISOR only.
- Painted art only (HF first); a code-drawn stand-in for a major look never ships. HF balance ~$25.35 (keep ~$10 in reserve).
- 12-04 (archive 2026-12-04-log.md:20-37): 3-6 = the board's mix WITH THE LEAD'S CHANGE: the right fern GLINTS IN DOT'S LIGHT (not
  stillness). The page: `git show origin/t-board-36:reference/design/v2/3-6.md` section 6. 3-7, 3-8, 3-9 picked the same day.
- 12-11 10:08 AM, Matt: "Start up... Let get a few done today."
- 12-11 10:11 AM, Matt APPROVED 3-6's words, all as written (nine lines incl. the lamp line split in two; thimble, spectacles, button tin,
  brooch, locket). 3-7 = the board's mix WITH THE LEAD'S CHANGE: threads and ledges ALWAYS THERE, dark, faint glints show them; not
  stillness (archive 2026-12-04-log.md:34). Its page: `git show origin/t-board-37:reference/design/v2/3-7.md` sections 2 and 6.

## Live
- 0.10.9 LIVE since 11:27 PM 12-09 (3-4, 3-5, the help ladder): main 717888b01 (CHECKED 12-11: origin/main unchanged), APK v0.10.9-53.
- Matt's test link EnK5 = 1796946719-93be (12-10 6:52 PM): 3-6 at 39708af4b with the PROPOSED words (now approved), before ENG-36R's
  fixes: it still shows "BUTTONTIN" and the lime shape at the last hollow.

## Today, Fri 12-11: what reaches Matt, and by when
- MATT 10:16 AM: "Need to get up to 3-8 done today. Im challenging your management skill and pushing you hard today to start figuring out
  some of our issues." THE PLAN (the lead, 10:18 AM): 3-6 ready for push ~4 PM; 3-7 and 3-8 in ONE release tonight, ready ~9:30 PM if nothing
  breaks (said to Matt as a target, not a promise; a slip is told the same hour, and by 3 PM if 3-8 will not make it).
  HOW WE WORK TODAY (the issues 3-6 showed, each with its fix, tried today and kept only if the hours drop):
  1. The next level's pieces run BESIDE the current level (ENG-37A and ENG-38A both started this morning), not after it.
  2. No separate merge box: the level builder merges its accepted piece heads by hash as its first step; a conflict is an engine fault (stop).
  3. Faults found at the end: the level runs the whole unit suite right after it is laid (cards/level.md step 3, 12-10).
  4. Lanes miss tests that read what they changed (castBots.test 12-10, UI-22 today): the touched set is BUILT BY A TOOL from the importers of
     every changed file (ENG-36R job 8), and the lead runs it before accepting any engine head.
  5. Words held to the end: Matt's words for 3-7 and 3-8 are asked at the start of each level's build, one question each.
  6. Scope: the lead cuts each board to what lands in a day (3-8's cut is in briefs-1211/eng-38a.txt); the cut is named to Matt.
  7. Art waits on the lead: the lead paints each level's pictures on HF as soon as its plan gives the list and sizes.
- 3-6 "Grandma's Things" in 0.10.10 (with Dot's lines on time and the rail head's drift). Words APPROVED 10:11 AM. The chain:
  ENG-36R job 7 (the rock cover at its own scale; GO 10:09 AM, budget 45 min, hard stop 11:40 AM) -> DIRECT-36 part 1 NOW (merged
  98be3f7e7: tsc, tests, castBots 1-40 rows, 4 traces, walked probe; budget 1 h 15 from 10:10 AM) and part 2 after job 7 (stills,
  drawcheck) -> REL-1210 phase 2 (one hash), the full set once -> the lead plays the built page to the exit both ways -> Matt's "push".
  Estimate for "ready for push": about 4 PM if every check is clean (the lead ran 3-6's registration check and played it 12-10; rule 1).
- 3-7 "deeper in; the hidden door to the glowworm river": pieces started 10:13 AM (ENG-37A, plan first). No date for 3-7 until it is
  built and the lead has run its registration check and played it. Matt's "a few today": the honest read is 3-6 live today and 3-7 as far
  as its pieces and level go; 3-8 and 3-9 need their own pieces first.

## 3-7's words (DECIDED by the lead under Matt's 12-11 hand-over; Dot unless marked; each "+" is a second card)
Start: "Do you hear humming? I don't like humming I can't see." / Dead end: "Dead end. Lovely." + "The humming's coming from over there.
Across. Where we can't go." / First dark rope: "It was hanging there the whole time?!" / Over the start: "That's the big knot! We were down
there! ...We are very high." / Over the dead end: "That's our dead end. I hate it from up here too." / The river: "It's a river. A glowing
river." + "Okay, I take back some of what I said about the dark." / Pokey at the river: "We just weren't listening yet." / Lost (help rung 1):
"Do you hear that? It's louder this way." and "Remember that humming wall? I bet it's above us now."

## Lanes (at most 4; the lead opens each every 30 minutes: its branch, logs and pictures, not its summary)
- ENG-36R session_01FhBbYKTiZVgzev2ySoXuE6, t-eng-36r at 98be3f7e7 (jobs 1-6 ACCEPTED 12-10). JOB 7 GO 10:09 AM: the rock cover draws its
  one face at its own scale, k = max(1, h/fh), mirrored copies across (fernArt.ts coverBake :392-399); bar: planted stretch RED, before/after
  stills of every rock cover both ways (the lead looks at each), tsc, fernArt importers green, drawcheck 3-6 + 3-88, lock nothing laid moves.
  10:19 AM: c0b3427d0 (code 51dbbf233). Job 7 LOOK ACCEPTED: the lead LOOKED at door 2 closed before/after, upright and sideways: the lime
  shape gone, the face at its own scale, the first mirror join ~570 px in from the mouth (not behind the door). REPORTED: 37/37, planted
  old scale RED, lock 3-6 unchanged, 3-88 hashed identical. Job 8 (UI-22 reads stageDescription) + tools/team/touched.ts: runs in flight.
- DIRECT-36 session_01FhBbYJy58buGm2udUQ19df, t-direct-36 at 0860ea831. GO 10:10 AM (budget 1 h 15, hard stop 2 h). Part 1: merge
  98be3f7e7; tsc, directLevel36 + touched, registrycheck 3-6, castBots 1-40 with rows, 4 traces, walked crouch probe; the approved-words
  comment (dotLinesData.ts:207). Part 2 after job 7: merge, tsc, drawcheck 3-6, every still (door 2 and the grotto mouth first).
  10:16 AM: merged at 170b83f9e (the comment changed, no line text). REPORTED: tsc 0; registrycheck 3-6 PASS; 120 tests, 1 FAIL:
  stagePlanGoals.test.ts:13 (UI-22) '3-6 easy: the map says 2, the stage asks 1': the test reads l.description, the map now shows
  stageDescription(l, d) ('Find 1' on Easy). RULED (c): ENG-36R JOB 8 (with job 7, one hash) makes the test read the map as shown; planted
  Normal's count on Easy -> RED; and re-runs its touched set by grep of every importer (its touched.txt missed this importer of worldsData.ts).
  PART 1 DONE 10:29 AM (head c953864cc; code 170b83f9e, the logs-only commits after it CHECKED: no src/tools change). CHECKED by the lead:
  castBots 3-6 1-40 both settings, 9 lines PASS 40/40, the 360 rows read: dark.unlit none, lives 0, rescues 0 (quick median 153 s N,
  151 s E). REPORTED: tsc 0, registrycheck 3-6 PASS, 4 traces BAR PASS, walked probe (wrong 1.7 s; rude during the crouch). Waits for 36R.
- REL-1210 session_01FhBbYJYxZ6DEwNe5tRmu7q, release-0.10.10 at 5abd5b4a3 (no freeze, 0 runs: CHECKED 12-10). Resumed 10:10 AM (~1 h 30
  used of 4.5 h): What's New in the code + version 0.10.10, [skip ci], then waits for PHASE 2.
  DONE 10:13 AM at d0cdc534f: CHECKED by the lead: whatsNew.ts 0.10.10 '2026-12-11' 'Ferns in the dark', the three approved lines
  verbatim; package.json:4 "0.10.10"; 0 workflow runs (no freeze). REPORTED: tsc 0, whatsNew+playerText 86/86. Waits for PHASE 2.
- ENG-37A session_01FhBbYLbA58tP6exk1P3KPh, t-eng-37a from 98be3f7e7, high, started 10:13 AM, brief briefs-1211/eng-37a.txt: 3-7's
  pieces P1-P6 (dark threads and ledges with faint glints, the let-down root, the hum compass, the waking line, the exit and loop camera,
  Dot's help when lost); checkpoint (a) the plan + the art list + a split into halves, within 25 min, BEFORE code. ENG-37B (half B)
  starts when ENG-36R is done (four lanes).
- ENG-38A session_01FhBbYJvdHrBYAaymhyjHxP, t-eng-38a from 98be3f7e7, high, started 10:18 AM, brief briefs-1211/eng-38a.txt: P0 the liana
  tests off 3-8's generated roll onto a toy; 3-8's pieces with the lead's CUT (keep: the glow-bead carried dim, set down, toss up, throw
  forward, the miss rolls back; the cradle; light-only ledges lit by the bead; the shaft; the eye pairs. Cut: the hook and fuse, the mushroom
  bounce, the basket lift, the bud ledge); checkpoint (a) plan + art list + split within 25 min. ENG-38B (half B) when a lane frees.
  LANE ORDER (four active at most; REL-1210 idle until phase 2): ~11:40 ENG-36R ends -> ENG-37B; ~12:15 DIRECT-36 ends -> REL-1210 runs;
  ~1:15 ENG-37A ends -> ENG-38B; ~2 PM ENG-37B ends -> DIRECT-37 (merges 37A + 37B itself); ~3:30 REL-1210 ends -> DIRECT-38 when 38A/B land.

## Next, in order
0. Before DIRECT-38: helpRungFlight's liana-over-water tests read 3-8's GENERATED roll 1 (ENG-36R, 12-10): move them to a toy row first.
0. After 3-6 ships: a REACTION line (a fern's crouch line) waits storyGapMs 8 s behind any card (dotGuide.ts:739): a reaction should land
   while he is still reacting. Engine job; 3-6 avoided it in data (12-10).
1. 3-7: ENG-37A's plan -> half A + ENG-37B half B -> the lead's painted art (HF) -> the merge box, frozen -> DIRECT-37 (the level) ->
   Matt's words for 3-7 (one question, before the level lays them) -> its release. 3-8 and 3-9 next, the same way.
2. Tools: castBots' PASS line must read the rows' dark.unlit (every gap lit 1 s ahead) and fail on it; the live 3-4 has 27/360 runs
   with one: trace them. Then: the dead-time measure (tools/inspect/deadProbe.ts, analyze.ts deadTime) does not count World 3's own actions (crouch searches,
   glowworm waits): the live 3-4 and 3-5 read 15.7 s and 43.8 s longest. Make it count them, then hold World 3 to it.
3. Speed: a reference with the builder's memory profile fitted to the CI pairs (ENG-SPD's follow-up); the wall-clock tests
   meecaMusic.test.ts:25, darkHarness.test.ts:47, stageSheets.test.ts:187, seedListLoad.test.ts:~176.
4. Rail (found by ENG-DRIFT): a lantern between a head's sleep spot and its loop; resetRail snaps.
5. Tools: sayspage for stages without a giant; remove the dead hand-built plans of direct ids (with their dead hint rows, e.g. hint.3-6.search
   'rustling fern' and hint.3-6.dark, protoStage.ts:2673/:2693); 1-1's touch coach checked on the page.
6. Follow-ups carried (detail in the 12-09 archive, "Next" item 6): water per pool at its own surface; deploy.yml test jobs need a time
   limit; 4-7 as played unproven; no climb is bot-proven; 3-3's upright framing; drawcheck time (~19 min); scratch worktrees.

## Scoreboard (levels live / hours per level / dollars per level)
- World 3 levels live: 5 of 9 (3-1, 3-2 in 0.10.6; 3-3 in 0.10.7; 3-4 and 3-5 in 0.10.9, 12-09).
- 3-5: 4 h 06 from the lead's first brief to played at the exit (target 5 h); pieces + level about $55 logged (ENG-35G $17.53,
  ENG-35Z $17.05, DIRECT-35 $19.74+; ENG-35H not logged) + HF $0.73.
- 3-4: pieces about $123 (eight engine lanes, 12-08/09) + DIRECT-34 $41.25 + HF ~$1.35. REL-0109 (both levels) $73.06.
- 3-3: about $375. The trend is down; the target is one sitting of ~2 h for the level itself.
- 3-6 (not live yet): pieces from 10:02 AM (ENG-36F $32.85, 36L $20.29, DQ $30.52, SPD ~$5.6, RAIL n/l, DRIFT $3.14, 36Z $34.99, 36G $10.23),
  the level from 2:00 PM (DIRECT-36 $46.42 so far), its fixes (ENG-36K $13.57, ENG-36R $3.28+ (container restarted; undercounted)), REL-1210
  $6.51 so far, HF ~$1.65: about $209 to 8:30 PM. Hours: 10 h 30 so far, past the 5 h target. Where they went: below.

## Where the hours went on 3-6 (the one change, for 3-7)
- The level was laid by about 4 PM; its own whole-suite run came only at the end (6:30-7:08 PM) and found 10 reds: 4 engine faults (the
  Easy goal and map card, a liana test reading 3-6, a door's thing inside its gate, a missing preload row), 2 data (petal gaps, the rude
  line late) and the known todo. Fixing them after the fact cost ENG-36R plus a second round of DIRECT-36's checks and held the release
  about 3 h. Two more (the BUTTONTIN words and the lime shape at the last hollow) were in the 5 PM stills and missed by the builder and the lead.
- THE ONE CHANGE (cards/level.md step 3, 12-10): the level runs the whole unit suite once in the background right after it is laid and
  registered, and every red is read before the bots; the release still runs the full set once. (3-4/3-5's change, the line trace in the
  engine bar, stays: DQ's queue held on 3-6 except the reaction wait, now Next item 0.)
