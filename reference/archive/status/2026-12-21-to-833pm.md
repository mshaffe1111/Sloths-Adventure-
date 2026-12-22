# Status (one page; rewritten, never appended). Lead: session_01FhBbYN8wYBCXvN3ZxMVwY8 (new lead from Mon 12-21 2:02 PM ET). Mon 12-21, updated 7:31 PM ET.

Rules: `reference/RULES.md`. CHECKED = the lead saw it himself; REPORTED = a helper said so. Every time here comes from `date`.
The lead's branch is now `claude/practical-hopper-ddpvwh` (this session can push only there). The last lead's branch
`ccr-30301e37-pzupmq` stays as it was at 9:47 PM 12-20; helpers still read RULES.md, the cards and the methods from it.
Today's full lane log to 5:25 PM: `reference/archive/status/2026-12-21-to-evening.md`.
Sun 12-20 in full (0.10.16 shipped, World 5 decided, every lane's entry): `reference/archive/status/2026-12-20.md`.
Sat 12-19: `reference/archive/status/2026-12-19.md`. Thu 12-17: `2026-12-17.md`. Tue 12-15: `2026-12-15.md`.

## Matt's rulings (standing)
- WORLD 5's WAY (Matt 12-20 8:10 PM, verbatim): "I want to know 3 games that is potentially for each level. Why we're picking those. I will
  then tell you which ones I like. We will then have 3 individual agents do pitches based upon the part of the story. You will then pitch
  those 3 to me, and then based upon the main one I pick, you can then pick out any of the best elements of the remaining 2 to add in."
  Steps: (1) a fresh scout, 3 games a level from his list + why; (2) Matt picks; (3) 3 pitch agents; (4) the lead pitches the 3 per
  level; (5) Matt picks the main one; the lead adds the best of the other two. The 12-19 vote and w5-mix.md are set aside.
- WORLD LENGTH (Matt 12-19 1:08 PM, his answer to the lead's question): ship 4-5 and 4-6 as they are (about 2.5 min each); the lead's
  own November line "each world plays longer on average than the one before" is RETIRED. Matt's 2-minute floor per stage stands.
- CLOSING UP 12-17 (Matt 10:11 PM: "Can we start shutting down? Once everybody's done with what they're working on, let's close it up
  for tonight."): the running work finishes (REL-44's freeze-4 list + CI 50212390097; DIRECT-48's suite), nothing new starts, no fixes
  tonight; each lane reports once and stops; the lead updates Matt's test link only if freeze 4 is green, then closes.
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

## Live
- 0.10.16 (4-8 Her Cliff, Floor by Floor): main c5c433d56 (PR #93, merged 8:22 PM 12-20), APK v0.10.16-61, site live (the old lead CHECKED).
- World 3: 9 of 9 live. World 4: 7 of 9 live (4-1..4-6, 4-8). 4-7 is built and accepted, in today's release. 4-9 waits on ENG-LOADFAST.
- Matt's test link EnK5 (https://claude.ai/artifact/EnK5hmtGubQeKhKEdgignb) = the 0.10.17 candidate bb6206ab3 (7:33 PM 12-21).

## One lead
Matt chose this session at 3:03 PM 12-21 (read in the other session's record). The 12-20 lead (session_01FhBbYNaMzqjyr4Y3Ldjhke) is closed.

## What reaches Matt today
- 0.10.17 (4-7 "Off the Edge") is FROZEN at bb6206ab33ee8a5e910514957c9c6c1d6b2a98d8. GITHUB'S FULL SET GREEN, CHECKED: run 50928918351, 31 of
  31. THE LEAD PLAYED IT, CHECKED: 4-7 to the shrine, adult Normal upright 146.2 s and kid Easy sideways 164.8 s, 0 hits, 0 lives, 0 rescues,
  0 page errors, all stills looked at. MATT'S TEST LINK EnK5 = bb6206ab3 since 7:33 PM (version 1797899616-4e0b, 433 files, hashes matched;
  the wrapped page booted at the title, 1-1 and 4-7, 0 problems). REL-49's local list is DONE AND GREEN (REPORTED;
  report, player words and PR text READ by the lead). READY: told to Matt 7:51 PM. WAITS ON HIS WORD "push": then the PR from release-0.10.17
  20e14f0a8 (report-only over the freeze, CHECKED; holds main c5c433d56), body = REL-49/PR-BODY.md, not a draft.
  The three reds of the afternoon and their fixes, all in: petals (DIRECT-47C 3adb04f04), the "seam" that was only a test recorder's
  misreading (ENG-STACKSEAM 56f9b77eb), the breathing rows' read (ENG-BREATH ba9799671); and ruling B on the zone count (8e87dbe60).
  ROOT CAUSE: lanes ran only the tests naming their own work and called base reds "inherited". COUNTERMEASURE: INHERITED = red on
  main c5c433d56, run alone, same name; anything else is an OPEN FAULT named to the lead (in every brief since 5:24 PM; owed on the cards).
  THE 4-5 QUESTION, CLOSED 6:34 PM: 3 of 360 bot rows moved because the BOT changed (ENG-BOTS1 job 6, firsttimer.ts only: CHECKED), not
  the game. METHOD: a castBots comparison across branches holds the bot fixed on both sides.
- KNOWN AND ACCEPTED in 0.10.17: Dot's wayside line in 4-7 can be cut by the first-time climb tip and come back whole (root on the
  engine queue).
- QUESTIONS TO MATT:
  1. THE WIND COUNT: SETTLED 5:48 PM. Matt, typed: "Hey, I'll let you decide things like this." The lead decided B: a hand-made level
     lays at least one of its world's thing, built and reachable; a generated level keeps the generator's count. REL-49 does it as
     its own test-only commit with three planted faults. STANDING: calls of this size are the lead's; decide, tell him in one line.
  2. HUGGING FACE TAPS (told 4:22 PM): the sandbox tool (create, status, terminate) waits for Matt's own Allow in every session;
     exec and file calls do not. ART-W5SLEEPY has sat at its create prompt since 2:29 PM ($0); ART-W5PROPS at its step-2 create
     prompt since ~4:23 PM. The lead's own status call blocked this session 3:41 to 4:17 PM. The lead's miss: two looks read git only.
     COUNTERMEASURE (in the look's text): every look lists the lanes' sessions. The lead calls no Hugging Face tool unless Matt is at
     the prompt. Lanes make ONE create call per job with a tight limit and never call status or terminate.
  3. PARKED: main still carries the pre-12-03 CLAUDE.md, laws hook and lead notes (ride into main with a release, docs only, on his word).
- SHOWN TO MATT 4:22 PM: ART-W5PROPS's first sheet (reference/art/w5-props2/step1/sheet-phone.jpg at d874ee574), with the lead's read.
- His handoff doc (artifact Y664eSHsuhSWhwQAq52pVa) still says 0.10.7 under "Where we are today": brought current when 0.10.17 ships.

## Lanes at 7:31 PM (sessions listed, branches fetched, new work opened by the lead)
- REL-49 session_01FhBbYP1u9SYNJU9UZCN6c5 (release-0.10.17 20e14f0a8): DONE, stopped. See above.
- DIRECT-49B session_01FhBbYJbZZzqRPTDweUebJb, t-direct-49b 234dd0de3 (code 9b8f32205): DONE, STOPPED 7:51 PM (2 h 51 min). Level's own bar green; the
  lock (99/102: 4-9, 9-3, 4-7) and all 14 flags accepted. THE HEAVY LAYER, by taking each away: the wall's round stamps 11.4 ms of p95, backdrop
  7.4, ledges 3.7, shade 3.7, wrapper 2.5, falls 0; 7.6 to lose (1.53x of 4-3, bar 1.2x). OWED before 4-9's release: the frame fix, the whole suite
  once on the final head, the 9 walkers outside the suite, registrycheck --stage 4-9, LOADFAST's owed runs, the lead's play.
- ENG-SPIREFOOT session_01FhBbYMSTTVcW5aD5rKzJ3f (Opus 5.6), t-eng-spirefoot 83c867d9f: BOTH PICTURES ACCEPTED (opened, both shapes): the tower stands in
  4-1's painted white, one baked picture; the look down pans to it and back, 3.0 s, for a child who never stops walking. Left: drawcheck, frames
  beside 9b8f32205 and 4-3, plants, lock, tests. THEN JOB 3, the wall's frame cost: draw one tile of
  the round wall offscreen when the turn changes, copy it down. Hard stop 10:15 PM.
- ENG-W5B session_01FhBbYK5z7V9cQzuMrPVhtq, t-eng-w5base c5d3d35f6: THE LEAD PLAYED IT, four keys-only runs, no page errors: he sits IN the cushion,
  sink, hold, wiggle free, both shapes; a waiting child is offered at once. Found in play: it leaves after 3.0 s from under a child standing against
  the seat; RULED: it holds while he stands within 60 px, 10 s cap. Then the whole bar once. Hard stop 9:45 PM. The grey cocoon is the old stand-in.
- ART-W5SLEEPY session_01FhBbYMq4khLcW9NqwbG4WC, t-art-w5sleepy bb58c8024, STOPPED 7:33 PM: step 1 back (21 takes, ~$1.60), both sheets OPENED, sent to Matt with
  the lead's read. NOT accepted: the droop reads sad, the wiggle too fierce and wrapped like a mummy, the silk comes off his own wrist wraps, the line is
  black where his is soft. Step 1B's script is READY (not run). MEASURED: his line's luminance is 79, the takes' 6-47; bar for 1B: 70 or more, band 0-1 px. TOMORROW: one create (Matt's tap), ~$1.60.
STOPPED TODAY: DIRECT-47C b663239c1; ENG-BREATH 97d7de752; ENG-STACKSEAM 60127c256; ART-W5PROPS 075224679 (12 pieces, ~$2.75 of $8);
ENG-LOADFAST b4fa0963f (OWED in 4-9's release: barc2 rotated on 1-1, the CI shard like for like; check-7 arcs NOT RUN); ENG-MIDPLAY-B
c80f5c563; ENG-MIDCAST-B 4b3c39eb7; ENG-W5A c1bf8c4de.
QUEUE THEY LEFT: ENG-RECORDER (one shared recording context; veilVignette first); a lidded pool's soil darker than the bank (toy 2-97);
soilseam.cjs in no check, 1-1 reads 0.51 over 0.5; the breath read's true middle (ENG-WATCH, design); a behaviour check for Dot's
first-time lines; the bots: hopping back off a goal ledge (4-5), headless and page disagreeing at 4-9's frond-3 stone. NEXT PAINT BATCH:
the flat cushion, painted soft ground, the hedge mouth, a pink orchid half frame, Dot's wing-to-pouch frame, a wheel with clear gaps.
- Lane look: every 30 minutes while a lane runs.

## Next, in order
1. (STARTED 12-21, see Lanes) ENG-W5B on W5A's base: 5-1's props (the polite trolley, the set table with a card, the firefly), after W5A's step 0 table
   says what art exists. The lead paints what is missing on Hugging Face and writes 5-1's words before the level brief.
2. When LOADFAST is inside the line: DIRECT-49B (4-9), then 4-9's release with SPIRE3 1234a6a7a, AIRFAST 92710970b/d67b2f5e0,
   ZOOMFLUSH 147af56ec, AIRFAST2 d9cf32de4. World 4 is then 9 of 9.
3. The release after 0.10.17: MIDPLAY decb7bceb + MIDPLAY-B, with the danger watch's reach decided.
4. ENG-LAIRDRAW (boss lairs' per-frame drawing: 5-10, 6-10, 9-10, 10-10; list in ENG-DRAW59's REPORT).
5. ENG-WATCH (RULED 4:37 PM 12-21, item 4 of ENG-MIDPLAY-B's REPORT): Dot's danger watch leans the way he FACES, 212 px ahead and
   168 px behind his middle; the lesson cards' safe-to-stop takes the same lean; an animal's middle settled engine-wide first (the kick
   reads e.x + e.width / 2, the shadow e.x). Option 1 (today's read) ships meanwhile; option 2 (centred) closed, measured worse.
   The release after 0.10.17 = t-eng-midplay's five commits (42c6f04e6, 71d05dbba, 7dbeba09e, 1e71434f3, decb7bceb) + 16d9d4f9d.
6. Engine queue: NEW 12-21: a story line must not start when a first-time lesson is due inside its read time, and the card timers
   move off the wall clock (way.4-7 twice, REL-49's BISECT.txt c5ddc7285). Then, unchanged: touch-input castBots; 4-9's story plate decode on the main thread; the climb-down lesson; 4-5's first net
   knot upright (Dot half off-screen); 4-7 upright exit words under Dot; soil seams w5/w6/w7/w10; soilseam.cjs RED 1.
CARRIED: 5-5, 1-10, 2-10, 3-10, 4-10 every bot tier 0/40 on the base (ENG-MIDCAST-B 12-21; 5-5 looked at when World 5 is rebuilt); 8-5 kid
Normal 0/40 with 157 rescues on the base; easyMode.ts:140 check 7 without arcs, count NOT RUN; 8-9 Normal and 4-9 unbeaten by every bot tier (0/40 on base); 10-2 child N 0/40 on base; child N s26 bot late start; 4-2
updraft-top HUD overlap; netting frames art repack; 4-2 tapped wind-line drop; Dot over "Touch the door!" (4-8); only the last hint due
in a frame is said; old 4-9 mist band hard ends; the knot stall near x7400; 10-7 Normal 0/40 every tier on base.

## Scoreboard (levels live / hours per level / dollars per level), written 3:18 PM 12-21
- Live on the new maker: World 3 9 of 9; World 4 7 of 9 (4-7 built, in 0.10.17; 4-9 waits on load speed).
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

## Lane log (since 5:00 PM; earlier in the archive file named at the top)
- 5:04 PM: REL-49 RED: three new reds from the whole suite; told to Matt the same minute, with the correction of 4:22 / 4:51.
- 5:08 PM: ENG-W5B's step 0 and the trolley's home ruled. DIRECT-49B checkpoint (a) accepted.
- 5:19 PM: DIRECT-49B checkpoint (b): flags GO, #794 ruled, the door entry asked for.
- 5:20 PM: REL-49's bisects in. 5:24 PM: DIRECT-47C, ENG-BREATH, ENG-STACKSEAM started on a3606cc4f; REL-49 told to wait idle;
  DIRECT-49B and ENG-W5B told the one meaning of "inherited".
- THE LEAD'S OWN MISSES today: two looks that read git and not the lanes' state (paint lanes stuck 2 h); a typed hash in two art
  briefs; a typed time twice; a wrong path sent to MIDPLAY-B; "nothing else red" passed to Matt from a part-done run.
- 5:25 PM: LANE LOOK. Eight lanes: six running (three are the release's fixes), two waiting on Matt's tap. No new push to open since
  5:19 PM; the three new lanes have not sent start lines yet.
- 5:28 PM: DIRECT-47C's plan (seven gaps, nine petals): GO. 5:36 PM: STACKSEAM's root (the recorder): fix it, plants, list.
  5:36 PM: DIRECT-49B's water-rule clash and door entry ruled. 5:44 PM: ENG-BREATH ruled A.
- 5:41 PM: Matt tapped Allow in both paint lanes (PROPS painting; SLEEPY got 403). 5:48 PM: Matt: "Hey, I'll let you decide things
  like this." -> the wind count: B; saved as a standing rule in memory.
- 5:50 PM: the lead told Matt of a "second hidden change" (findTarget) from the lane's first reading; the lane withdrew it at
  5:54 PM and Matt was told the same minute. MISS: passed on before the lane had read the filters. Also a third typed time (5:45).
- 5:57 PM: LANE LOOK. Eight lanes running, none blocked. Sessions listed; every branch fetched; 4-9's test diffs read.
- 5:58 to 6:08 PM: ART-W5PROPS step 2 judged, picks sent, the cut accepted, two sheets sent to Matt. ENG-STACKSEAM final.
- 6:03 PM: DIRECT-47C's 28 stills opened; F sent back. 6:09 PM: ruling B's wording corrected with REL-49 (World 3 = the dark).
- 6:17 PM: ENG-BREATH: 4-5 moves with the 4-7 line (M1). Told to Matt 6:18 PM; bisect ordered. ROOT of the miss (the 12-20
  lead's, carried by this one): an engine lane's castBots on the neighbouring stages were dropped from its bar when time ran short.
  COUNTERMEASURE to write into the engine card: an engine change is compared with the LIVE game on every stage that has the thing
  it touches, and that run is never the part cut.
- 6:29 PM: LANE LOOK. Six running, one at Matt's prompt (ART-W5SLEEPY). Breath fix and ruling B read by the lead; breath named.
- 6:32 PM: DIRECT-47C's petal F opened and accepted. 6:49 PM: 0.10.17 frozen. 6:41 PM: 4-9's flags ordered moved.
- 7:01 PM: LANE LOOK. Four running, one of them at Matt's prompt. The lead's miss: it took the art lane's seat number unmeasured at 6:05 PM;
  found by playing the toy. COUNTERMEASURE: a painted piece he stands on is measured, painted top against solid top, before it is accepted.
- 7:03 PM: Matt: everybody on Opus 5.6 going forward; the table, the gate and CLAUDE.md changed on the lead's branch.
- 7:11 PM: 4-9's lock accepted; the tower's square cut and the missed look down FOUND BY THE LEAD in a still; ENG-SPIREFOOT started 7:12 PM.
- 7:15 PM: the respawn sheets opened, flags accepted; the 'spire.look' panel does play for a running child (the lane read game time).
- 7:28 PM: 4-9's quiet frame table: over the bar, always was. ROOT: 12-19's 1.28x was reported beside a 1.2x bar and not called red.
  COUNTERMEASURE: a frame result is written as its ratio, the bar and the word PASS or RED, never as milliseconds alone.
- 7:31 PM: LANE LOOK. Five running, none blocked. 0.10.17 green on GitHub; the lead's own play running.
- 7:34 PM: 0.10.17 on Matt's test link after the lead's two plays. ART-W5SLEEPY stopped, step 1B ready.
- 7:41 PM: trolley replayed and shown to Matt; 4-9's tower foot and look down accepted and shown to Matt.
- 7:51 PM: 0.10.17's full set green on GitHub and locally; told to Matt; his "push" awaited.
- 7:53 PM: DIRECT-49B closed; the wall's drawing named as 4-9's heavy layer; the fix given to ENG-SPIREFOOT as job 3.
- 8:03 PM look: ENG-SPIREFOOT (7dac58ae2) and ENG-W5B (7558a0a81) both working, neither blocked. Trolley's hold PLAYED by the lead, accepted; the props'
  measured spans wait on four walk-up stills. 5-1's words are final: reference/design/v2/w5-words-51.md (the level lane puts them in, with the
  tests that hold the two stand-ins). Next look 8:33 PM.
- 8:07 PM: spireMoves.test 7+8 RED on 4-9's line = OPEN FAULT, bisected by the lead: the test bot's back-out (ENG-BOTS1 job 1's wider reach), not the
  game. Lane ENG-BOTS2 opened (t-eng-bots2, brief briefs-1221/eng-bots2.txt, stop 10:15 PM); 4-9's whole suite needs it. ENG-SPIREFOOT: jobs 1-2
  lock 102/102, 108/108 to the shrine; job 3 built, 0.028% / 0.015% of the wall's px differ (REPORTED); frames running, the lead looks next.
- 8:15 PM: ENG-BOTS2's trace corrects the lead's 8:07 PM reading: the back-out rule is right (he was shut in); the child bot leans LEFT up the climb and
  is vaulted off the ledge it reached; a second fault walks it at a still spot across a gap. Both fixes GO, bot only. QUESTION it brings back:
  would a real child's thumb do the same at a climb with a ledge on one side only (angle, ledge read or not, how many climbs)? The lead rules then.
- 8:19 PM: ENG-W5B's props ACCEPTED on db9332a54 (walk-up stills shot by the lead: Pokey stops at each, nothing passes through his body). Its
  whole bar runs on that head, stop 9:45 PM; then 5-1's pieces are frozen and the level can be briefed.
- 8:24 PM: 4-9's wall (job 3, t-eng-spirefoot dce35d3da, code 81a959816): PICTURE ACCEPTED by the lead (old and new read the same, still and walking).
  Frames REPORTED 1.49x -> 0.70x of 4-3 upright, but by a timer that may miss late drawing: the strict ratio is being taken; not quoted before that.
  Job 4 given: sky shows through the crown's foot at the join (old fault, one slit visible upright). ENG-BOTS2: two fixes in (rescues 17 -> 8 of 360),
  tracing the rest; the lead asked whether ring 2's crumbling stones are the narrowest in the game.
- 8:30 PM: ENG-BOTS2's four bot fixes (4547ea988) READ and accepted as code; 4-9 kid + adult 160/160, 0 rescues (REPORTED); other sweeps running.
  RULED: 4-9's crumbling stones stay (110 px, the game's narrowest hops across, 1-5 had 120; a miss costs no life; Easy 130).
  FOUND (reported from traces): at the top of a climb a held left thumb throws him off the side with no ledge; 151 of 197 climbs in Worlds 1-4 have
  one ledge. RULED: he goes to the one ledge there is, a fresh push away still counts. ENG-VAULT (t-eng-vault), same session, tonight to 10:15 PM;
  its all-level sweep tomorrow. In the live game today too; not in 0.10.17.
- 8:32 PM: STRICT FRAMES, 4-9 upright (REPORTED; every frame's drawing paid inside the timer): of 4-3, base 0.80x, jobs 1-2 0.92x, job 3 0.69x, bar 1.2x:
  PASS each. So 4-9 was never dearer than 4-3; the 1.49x was the timer missing 4-3's late drawing. Job 3 still saves (p95 31.1 -> 26.9). No phone
  measured: all in a software renderer. METHOD LINE OWED on the cards: a frame bar is taken with a readback closing each timed render; ratios taken
  without one (4-7's too) are not compared with these.
