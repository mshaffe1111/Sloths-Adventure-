# Status (one page; rewritten, never appended). Lead: session_01FhBbYNaMzqjyr4Y3Ldjhke. Thu 12-10, updated 11:05 AM ET.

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
- Dot's lines on time (ENG-DQ): on Matt's test link THIS AFTERNOON, after the lead plays 3-4 and 3-5 to the exit with every line's
  trace ok. It ships with 3-6's release (or alone, if Matt wants it sooner).
- 3-6 "All Ferns Look Alike": its pieces built and proven TODAY (two engine lanes + the lead's painted art), then merged and frozen,
  then the level. No date for 3-6 itself goes to Matt until its pieces pass (rule 1). Its new words go to him as one question.
- How Dot holds the light (the board left it open): DECIDED by the lead 10:00 AM: a glowworm riding on her back (the board's lean;
  the most animal-friend, the least like 8-4's jar). Told Matt.
- 3-6's words ASKED of Matt 10:41 AM as ONE question (7 new lines + the things' names; picture reference/qa-reports/LEAD-1210/3-6-things.png):
  thimble, spectacles, button tin on the path; brooch and locket hidden; yarn and hairpin kept for later. Waiting on his answer.

## Lanes (at most 4; the lead opens each every 30 minutes: its branch, logs and pictures, not its summary)
- ENG-DQ (Dot's queue), session_01FhBbYNqYp2eNSyXcngisof, xhigh, t-eng-dq from main 717888b01, brief briefs-1210/eng-dq.txt.
  Started 10:02 AM. Budget 2 h (to ~12:02 PM), hard stop 4 h. CP1 10:22 AM ACCEPTED (REPORTED: dotOnTime.test.ts 13 tests, 8 red on
  717888b01; its base page play 3-4 adult N up fresh: BAR FAIL (5), "That was YOU?" MISSING). WHY: a laid line ranks 20.5, under every
  general tip (40) (dotGuide.ts:286); a read move tip holds to its 12 s cap (:580-589); no tip knows where its thing is; onVictory
  fires at once (engine.ts:3888). CORRECTION to the lead's 12-09 reading: the fern card "at x848, 983, 2564, 4058" was ONE card up
  16.4 s (pagebot logs each +N change). FIX A-E: laid lines rank above tips; a level line cuts a general card after 1.5 s; a tip
  >500 px behind him is dropped; the clear card waits for an unread level line. The lead's change: a cut FIRST-TIME LESSON comes
  back once after the level line unless the move is done (every mechanic still taught).
- ENG-SPD (the speed test), session_01FhBbYLkV9agDhCNYV1p9e1, high, t-eng-spd from 717888b01, brief briefs-1210/eng-spd.txt.
  Started 10:02 AM. Budget 1 h (to ~11:02 AM), hard stop 2 h. CP1 10:11 AM, ACCEPTED 10:10 AM (REPORTED, from its gh api reads of
  test (4) in the four runs): THE MACHINE. Every test in the shard ran 1.5-1.7x slower on the two slow runners (machine index 1.54,
  1.65), tracking the speed test within ~5%; no CPU model is logged. Fix: a reference workload in the same test, INTERLEAVED with the
  builds and shaped like the builder's work (the lead's two conditions); the bar = 500 ms x (ref / ref on the reference machine).
- ENG-36L (Dot carries the light), session_01FhBbYNGLJ3dSnnA6uy6KNF, high, t-eng-36l from 717888b01, brief briefs-1210/eng-36l.txt.
  Started 10:04 AM. Budget 2 h 30 (to ~12:34 PM), hard stop 4 h. CP1 10:13 AM ACCEPTED 10:14 AM (REPORTED, read in the code): the
  dark is one half-res veil (zoneArt.ts:692 drawDarkness) cut by a light list built at engine.ts:8711-8761; the only lit test today is
  a boolean (zones.ts:177 litRing). Plan: lightField.ts lightAt (0..1, one hole profile shared with the veil), dotLamp.ts (the shape,
  the leash), a lamp piece, lampCheck in layDirect, toy 3-89. Told: bake the lamp hole once; the lock must stay 102/102.
- ENG-36F (the ferns), session_01FhBbYNhLCkF3bTRc9AEGrS, high, t-eng-36f from 717888b01, brief briefs-1210/eng-36f.txt.
  Started 10:04 AM. Budget 2 h 30 (to ~12:34 PM), hard stop 4 h. CP1 10:12 AM ACCEPTED 10:14 AM (REPORTED, read in the code): the
  hidden relic fern exists (engine.ts:3624-3640, laid only by the old builder), no glint/dew/door; the fern hint is for 'find' only
  and Dot never flies to a hidden fern; the kit gate holds the door; no bot can search a fern. Plan: fernPiece.ts, lay.ts rows
  searchFerns + hollows, the door as a kit gate + a 'fern' kit piece, Dot perched on the right fern, a FERN bot skill, toy 3-88.
  Given 36L's light query (lightAt 0..1) at 10:14 AM: glint above a stated threshold.
- FOUR LANES: none more until one ends. Next to start when ENG-SPD ends: railPlan (bots).
- 3-6's PAINTED ART LANDED 10:35 AM (dbfeac683, reference/art/hf36/, README): 16 pieces (the fern, the hollow's mouth, a leaf puff,
  the glowworm, two hollow backdrops, glowing rim moss, a crumbling shelf, glowing mushrooms, seven of Grandma's things). CHECKED by
  the lead on the cave colour (and again at 10:41 AM: white shut inside the fern, the shelf, the hollow mouth, the button tin's edge,
  cleared with derim36.py --pockets/--outer, 7ea379be3; both lanes told to take that commit): rejected and repainted the sky-roofed grotto, the top-down shelf, three keepsakes with a grandma's
  face painted in; the pale sticker rims cleared (derim36.py). Sandbox 6b1ac089 10:09-10:33 AM, ~$1.10. Sent to 36L and 36F 10:38 AM.
- LOOK 11:00 AM (the lead opened the branches' logs and pictures):
  DQ 28aa80400: 3-4 lessons-off page traces on 9130c1c79, adult N up / kid E side / middle E side: every line ok (lag 28-309 px), BAR
  PASS x3 (READ in its trace files; base was BAR FAIL 5). Its 4 rewritten tests READ: tighter, kept. Fresh-save and 3-5 traces to come.
  SPD CI LINE 11:05 AM (READ in job 149281344013's log): AMD EPYC 9V45 x4, reference 43.0 ms (REF.ms 58: 26% off, not adjusted), raw
  p90 175, scaled 260. Across CPU types the reference does not track the builder (EPYC 4.1x, the Xeon container 6.3-6.7x): scaled spans
  260-387 vs raw 175-507. DECIDED 11:05 AM: ship the scaling (narrows 2.9x to ~1.5x, never easier than raw on a fast runner, REF kept at 58),
  keep the CPU/ref/raw/scaled print as data; said plainly as NOT machine-independent; follow-up job: a reference with the builder's
  memory profile fitted to the CI pairs.
  DQ 11:05 AM: 11 of 12 page plays BAR PASS (3-5 adult fresh / loff, kid fresh READ by the lead: 7/7 ok, the border line 124-133 px, was
  2,100-3,300). The wayside aside yielding to a level line (said on a later play) ACCEPTED.
  SPD 1198e9e8b: a 15-run reference window (scaled was noisier than raw on a 3-run window); its own sanity guard 1/8-8; the bar 500/1500
  unchanged. CI run 48582926401 (on 68984eaae) running: its 'speed:' line is the proof. Over its 1 h budget 11:02 AM; hard stop 12:02 PM.
  36L CP3 d7a971958: veil proof by recorded draw calls (600 veils, sha256 same as base; a planted 0.97->0.96 caught), lock 102/102,
  flight byte-identical, lampBots 3/3 every tier, dotLamp 9/9, 502/502 related tests (REPORTED counts; pictures READ). REDO sent: the
  oval lights a big pale stone area under the floor (the brightest thing on screen): half by 60 px below his feet; rim moss only over
  the last 60-80 px of a lip. Accepted as is: Dot ~30 px over him on a short vine, the sideways oval, the light staying with him.
  36F CP3 dfdb78ace: glint, dew, rude puff, parting, chip, the hollow's inside ACCEPTED (stills READ). NOT accepted: the door cover, a
  hard dark rectangle at phone size. The lead painted a ROCK FACE (HF round 2, sandbox 6b1ac959 10:46-10:58 AM, ~$0.55, 88c12a804);
  sent to 36F to draw tiled with a feathered edge; re-shoot to come.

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
