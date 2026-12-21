# Status (one page; rewritten, never appended). Lead: session_01FhBbYN8wYBCXvN3ZxMVwY8 (new lead from Mon 12-21 2:02 PM ET). Mon 12-21, updated 4:58 PM ET.

Rules: `reference/RULES.md`. CHECKED = the lead saw it himself; REPORTED = a helper said so. Every time here comes from `date`.
The lead's branch is now `claude/practical-hopper-ddpvwh` (this session can push only there). The last lead's branch
`ccr-30301e37-pzupmq` stays as it was at 9:47 PM 12-20; helpers still read RULES.md, the cards and the methods from it.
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
- Builders on Opus 5.5 (engine high, xhigh for the hardest; levels high; release xhigh); Fable 5.2 an advisor only.
- World 4 (12-11): the lead's mix `reference/design/v2/w4-mix.md`; Matt's page https://claude.ai/artifact/PmoQwr4ok6Znrrs6BwE8WV.

## Live
- 0.10.16 (4-8 Her Cliff, Floor by Floor): main c5c433d56 (PR #93, merged 8:22 PM 12-20), APK v0.10.16-61, site live (the old lead CHECKED).
- World 3: 9 of 9 live. World 4: 7 of 9 live (4-1..4-6, 4-8). 4-7 is built and accepted, in today's release. 4-9 waits on ENG-LOADFAST.
- Matt's test link EnK5 (https://claude.ai/artifact/EnK5hmtGubQeKhKEdgignb) = 0.10.16 FREEZE 2 311950c38. CHECKED 12-21: main c5c433d56
  differs from 311950c38 only in reference/qa-reports/REL-48 files, so the link already IS the live game; no rebuild needed.

## One lead (settled 3:03 PM by Matt)
- Two lead sessions were live from 2:47 to 3:03 PM (Matt typed "Lets start" here at 2:02 PM and "Start now" in the 12-20 lead's
  session at 2:48 PM). The 12-20 lead stopped its four duplicate lanes at 2:59 PM before any pushed (CHECKED: no such branch on the
  remote). Matt's answer in that session, read by this lead in its event record: "Session start leads". This session leads; the
  12-20 lead (session_01FhBbYNaMzqjyr4Y3Ldjhke) is closed and points Matt here.
- OWED from its list: check Matt's handoff doc (artifact Y664eSHsuhSWhwQAq52pVa) says 0.10.16 under "Where we are today".

## What reaches Matt today
- NEEDS MATT'S TAP (found 3:41 PM, told to Matt 4:22 PM): Hugging Face's sandbox tool (create, status, terminate) waits for a person's
  own Allow in every session; exec and file calls do not. ART-W5SLEEPY has sat at its `create` prompt since 2:29 PM (nothing painted,
  $0). ART-W5PROPS's first sandbox got its Allow at 3:03 PM, then sat at `terminate` and `status` until the limit ended it. The lead's own
  status call blocked THIS session 3:41 to 4:17 PM. The lead's miss: the 2:40 and 3:10 looks read git only, not the lanes' state.
  COUNTERMEASURE (in the look's text now): every look lists the lanes' sessions and reads any BLOCKED one. The lanes now make ONE create
  call per job, with a tight limit, and never call status or terminate. The lead calls no Hugging Face tool unless Matt is at the prompt.
  The sleepy sheet promised for ~3:40 PM and the props sheet for ~4:12 PM: sleepy did not happen; props came 4:19 PM.
- 4-7 "Off the Edge" on his test link as 0.10.17, with World 4's wait-place marks and the soil-seam fix, once REL-49's full set is
  green and the lead has played it to the shrine. No time is promised until the freeze is green (RULES rule 1). Then his "push".
  ONE THING HOLDS IT: the wind count, Matt's A or B, below (and REL-49's whole unit suite, running since 3:23 PM).
  KNOWN AND ACCEPTED in 0.10.17 (the lead, 3:21 PM): Dot's wayside line in 4-7 can start, be cut 4 s in by the first-time climb tip, and
  come back whole 17 s later (adult runs of the union, 3 of 3; once on the lanes before DRAW59, a drawing-only lane). The cards run on
  the wall clock, the game per frame, so either shape can happen on a phone; mechanism NOT proven. Root goes on the engine queue.
- OPEN QUESTION TO MATT (asked 2:50 PM; the only one open): zones.test is RED on 4-7. Slot 7 of World 4 asks 3 wind pieces; 4-7 lays 2
  (its two spray lifts). A = the level line adds a third wind piece to 4-7 (4-7 slips, its checks run again); B (the lead's pick) =
  hand-made levels are asked for at least one of their world's thing, not the old generator's number. The lead bends no count himself.
- PARKED behind it: `main` still carries the pre-12-03 CLAUDE.md, laws hook and lead notes (fix proposed: RULES.md, STATUS.md,
  CLAUDE.md and the cards ride into main with a release, docs only, on his word).
- The scoreboard below is written (3:19 PM); hours per level are still owed in a fair form.
  12-20 costs as the platform gave them: REL-48 $90.75, ENG-MIDPLAY $30.98, ENG-DRAW59 $12.01, ENG-MIDCAST $6.76, the scout $2.43,
  three pitches $6.47. His handoff doc's "Where we are today" last says 0.10.7 (Dec 8): brought current when 0.10.17 ships.

## Lanes (started 2:10 PM 12-21 on Matt's "Lets start", 2:02 PM)
- REL-49 session_01FhBbYP1u9SYNJU9UZCN6c5 (release, xhigh; brief reference/handoffs/briefs-1221/rel-49.txt @ 1d182c593): release-0.10.17
  from main c5c433d56 = M1 the 4-7 line 7bc5507ad (4-7 edbc43824 + FALLFRAME 903a777ac + PERF47 b9b8e3103 + SOILSEAM), M2 ENG-47FIX
  4dc420844, M3 wait help f984986d1 (WAITHELP ef5b7fc68 + W4MID 2ea813937 + DRAW59). Lead's trial merges onto main (CHECKED): 9, 9 and 3
  conflicts, mostly tests and perf tools. Budget 4 h, hard stop ~7:10 PM.
  UNION PUSHED 2:25 PM: release-0.10.17 = f45382167 (CHECKED by the lead: three commits M1 0df436bba, M2 532d984ab, M3 f45382167 on
  main c5c433d56; dotGuide.ts and heroPoint.ts present, w4LongDrop.ts gone). tsc 0 after each merge (REPORTED). Full set not run yet.
- ENG-MIDPLAY-B session_01FhBbYLNyLxgJ8xkjRe7KQY (engine, high; briefs-1221/eng-midplay-b.txt): base t-eng-midplay 91fe812a6, branch
  t-eng-midplay-b. Ruling B (danger watch back to the base's read, with a toy), castBots 5-9 and 6-5, then the 45 stages nobody ran,
  then one page of options for the watch's reach. Budget 2 h 30, hard stop ~5:40 PM. For the release after 0.10.17.
  CHECKPOINT 1, 2:25 PM (t-eng-midplay-b e2c089dcf, code 16d9d4f9d): ruling B done (the lead read the diff: dangerFrom, CHECKED); toy red
  on base, green on head; 5-9 and 6-5 equal to base on every tier (REPORTED). Pace 4-5 min a stage, so the 45 need a second lane:
- ENG-MIDCAST-B session_01FhBbYL6WtVeebmAH8k1HtT (engine, high; briefs-1221/eng-midcast-b.txt @ e0952a369): bot runs only, no code. The 45
  stages from the LAST backwards, base 2b2428a60 against head 16d9d4f9d, branch t-eng-midcast-b; stops where the two lanes meet.
  Budget 2 h, hard stop 2 h 45 from its start line.
- ENG-LOADFAST session_01FhBbYKh8i6rc1a6EinS1xy (engine, high; briefs-1221/eng-loadfast.txt): base t-eng-airfast2 faeddbb30, branch
  t-eng-loadfast. 1-1 Easy load 1.28x -> inside 1.25x with the same answers; darkBots.test and the CI shard. Budget 2 h, hard stop
  ~5:10 PM. Gates 4-9's release (then DIRECT-49B finishes 4-9).
- ENG-W5A session_01FhBbYNKqdmxTubLoThC1xn (engine, high; briefs-1221/eng-w5a.txt @ dc8fdb54b): World 5's one rule (bark safe, soft makes
  him sleepy, stopping on soft sits him until he wiggles; the old sit-anywhere rule retired) and stand-to-find, on toy rows, branch
  t-eng-w5base. Step 0 done and read. JOB 1 (soft ground, the rule, toy 5-81) building on main since the 2:21 PM go; JOB 2 (stand-to-find)
  merges REL-49's union head f45382167 first (sent 2:28 PM). Build budget 3 h from the go, so ~5:20 PM.
- ART-W5SLEEPY session_01FhBbYMq4khLcW9NqwbG4WC (art, high; briefs-1221/art-w5sleepy.txt @ bc806e32d): Pokey's 21 sleepy cells on
  Hugging Face to ENG-W5A's ART-SPEC.md (t-eng-w5base 44094cb0e); base ccr-30301e37-pzupmq 5801f786d, branch t-art-w5sleepy. STEP 1 is
  a gate: 7 key poses x 3 takes, a phone-size contact sheet to the lead (due ~3:40 PM), then it WAITS. Cap $9 (step 1 $3.50).
- ART-W5PROPS session_01FhBbYNub9UK2W53zeaPKWo (art, high; briefs-1221/art-w5props.txt @ ce5eeedfd): 5-1's missing painted pieces on
  Hugging Face: three soft cushions he walks on (the rule's stills show soft ground drawn as ordinary ground), the polite tea trolley
  (seat folded, seat offered, a wheel), three small hop props (orchid pot, rolled rug, cup). Base ccr-30301e37-pzupmq, branch
  t-art-w5props. STEP 1 is a gate: 3 takes a piece, a phone-size sheet to the lead, then it WAITS. Cap $8 (step 1 $3.50).
- STATE AT 4:51 PM (sessions listed and every branch fetched by the lead):
  RUNNING: REL-49 release-0.10.17 45d74bfbb (code 86afcd6a7): whole unit suite about 3,500 tests in, 0 failures, darkBots still
  going (its session summary); freezes the moment Matt answers the wind count. ENG-W5A 800fffb80 (code b026c9ee4): bar (d) at ~525
  of 546 test files, no red; then its final word and it stops.
  BLOCKED ON MATT'S TAP: ART-W5SLEEPY 1cecd732e (create prompt since 2:29 PM, $0); ART-W5PROPS 0fe43d28b (step 2's spec pushed; at
  its one create prompt since ~4:23 PM).
  DONE AND STOPPED: ENG-LOADFAST b4fa0963f (code 701819995) ACCEPTED 4:44 PM: 1-1 Easy 1.17x on 40 pooled interleaved reps (line
  1.25x, not moved), same answers (lcdump 0 lines over 3264 builds, 43,903 checks, lock 102/102), 2 h 31. OWED IN 4-9's RELEASE, at
  its REPORT's top: one rotated read of 1-1 Easy and Normal, 20 reps, quiet box (`STAGES="1-1" tools/barc2.sh 20`; over 1.25 stops
  the release) and the CI shard like for like. ENG-MIDPLAY-B c80f5c563 (code 16d9d4f9d) FINAL 4:49 PM, 2 h 40: 45 of 45 stages run
  with ENG-MIDCAST-B, 43 identical, 8-3 and 8-5 moved by the heart-fall reader alone and ACCEPTED (verdict files read by the lead);
  bars REPORTED (calibration identical, tierBots 9/9, lock 102/102, generality, tsc; 10 inherited reds in 3 files). ENG-MIDCAST-B
  4b3c39eb7 FINAL 4:38 PM, $9.63: 36 of 36 identical by rows (REPORT top read).
  STARTED 4:56 PM: DIRECT-49B session_01FhBbYJbZZzqRPTDweUebJb (level, tag content, high; briefs-1221/direct-49b.txt @ df8199557):
  finish 4-9 on release-0.10.17's tip 45d74bfbb, branch t-direct-49b. Merges: t-eng-loadfast b4fa0963f (7 conflicts expected),
  t-eng-zoomflush fea4b9a4e, CARDLIFE job 4 5a1648f77, t-direct-49 373b213d0. Its own reds: levels.test flag gaps (more flags, the
  lead's GO on their places), stageSheets #794 (diagnose only), w4RealReach with 4-9. Bar: every all-levels test, the suite once,
  castBots 1-40 both inputs (no run under 2:20, quick median 2:40), drawcheck, frame pass vs 4-3, four page plays, stills, the lock
  (4-9 and 9-3 may move). Budget 2 h 30, hard stop 3 h 30 from its start line. Facts from a read-only helper (ZOOMFLUSH and CARDLIFE
  job 4 were NOT in any 4-9 line; BOTS1, FALLFRAME, 47DRAW already in the release by content; the "0/40" line was the OLD 4-9).
  STARTED 4:58 PM: ENG-W5B session_01FhBbYK5z7V9cQzuMrPVhtq (engine, high; briefs-1221/eng-w5b.txt @ f92ba4a68): 5-1's other pieces
  on t-eng-w5base from c1bf8c4de: the polite trolley (never pushes; stops, offers a SOFT seat, rolls away; teach line "A polite
  trolley. Hop over it, or wait on the bark."), the glide-in start, hop props (pot and cup hard, the rolled rug SOFT), shy orchids
  that close as he passes, and maker rows for the carving, the set table's card, a bounce bloom over a pond, the firefly; Dot's
  wing-to-pouch frame read only. Named stand-ins until the props atlas is cut. Budget 3 h, hard stop 4 h from its start line.
  ENG-W5A FINAL 4:54 PM, ACCEPTED and stopped: t-eng-w5base c1bf8c4de (code 06fc22e0a); 546 touched files 4380 pass, 8 fail (2 its
  own, fixed; 6 inherited on the union base: groundStack #6, padRide #27, validate #40-43: REL-49 asked to name each in its suite);
  about 2 h 40, $8.74 at least. OWED before anything of World 5 goes toward main: painted soft ground, sleepy frames, a bare stump.
- Lane look: every 30 minutes while a lane runs; next about 30 minutes after 4:51 PM.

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

## Lane log (today)
- 2:02 PM: START (Matt: "Lets start"). A new lead session. Its start text was main's retired CLAUDE.md and laws; the real state was found
  on ccr-30301e37-pzupmq (STATUS 12-20, RULES v5). Drill done: RULES.md and STATUS.md read; sessions listed (no lane running, every
  12-20 lane archived; ENG-SPIRE2 and ENG-CARDLIFE idle since 12-19); no lane look armed; no notifications.
- 2:10 PM: the lead's files carried onto claude/practical-hopper-ddpvwh (963954930), briefs written and pushed (1d182c593), REL-49,
  ENG-MIDPLAY-B and ENG-LOADFAST started; lane look armed for 2:39 PM. 0.10.17 goes WITHOUT MIDPLAY (the lead's call: a finished level
  does not wait behind a 45-stage bot run).
- 2:13 PM: ENG-W5A started (2:13 PM), step 0 read-only first. Four lanes: REL-49, ENG-MIDPLAY-B, ENG-LOADFAST, ENG-W5A.
- 2:16 PM: start lines from all four lanes (MIDPLAY-B 2:11, LOADFAST 2:12, W5A 2:14, REL-49 2:16), each on its brief's base.
- 2:20 PM: ENG-LOADFAST's table (d75989fc7, REPORTED): 1-1 Easy's 8 checks cost 85.2 ms on base 6de38171b and 146.4 ms on d9cf32de4;
  all of the extra load is in the checks; checks 2-6 re-gather walls and re-key a kept flood each ask. PLAN ACCEPTED: an exact "air
  world" memo by fingerprint (planted 1 px miss test, bounded, MB named, lcdump 0 lines before any timing claim). RULED: easyMode.ts:140
  runs check 7 with no arcs (looks like an oversight); NOT changed in this job; a read-only count of what it would change, if time.
- 2:21 PM: ENG-W5A STEP 0 read by the lead (t-eng-w5base f4b490465, STEP0.md; engine.ts:11330 CHECKED). GO on job 1 (soft ground, the
  rule, toy 5-81) on main now; job 2 (stand-to-find, patience runner lifted out of W4Play) waits for REL-49's union head.
  RULED: (1) heart-on-stopping leaves live 5-1, 5-2, 5-3, 5-4, 5-5, 5-7, 5-9 when the new rule ships: one rule, no switch;
  (2) silk sheets and the Seamstress's lace keep no cost, no stage rebuilt, and no line may name a cost that is gone (list owed);
  (3) the screen-wide violet veil and the code-drawn glow retire; the tell is painted frames of his face; (4) Silk Shaker counts
  wiggle-frees, thresholds unchanged for now, earned badges kept; (5) cakes, tray, silk vine untouched; (6) three teach lines, the
  lead's: "Soft makes you sleepy, Pokey. Don't stop on it." / "Wiggle! Left, right, left, right!" / "A sparkle on bare bark. Stand
  by it a moment." ART OWED BY THE LEAD: Pokey has NO side-on droop, nod, sat, sat-in-silk, wiggle or pop-off frame (Meeca has all);
  W5A pushes ART-SPEC.md first; then an art lane on Hugging Face (balance ~$52.66 ESTIMATED, the old lead's last line 12-19).
  Also missing for 5-1 (W5B + art): the trolley, the small hop props (pots, rolled rug, cup), a glide-in onto bark, a secret's sparkle;
  orchids close on a timer today, not as he passes.
- 2:23 PM: W5A's ART-SPEC.md pushed 2:22 PM (44094cb0e): 21 cells, 256x256, anchor 128,248, matched to hero-standard.webp. ART-W5SLEEPY
  started 2:23 PM. The spend log (reference/art/HF-SPEND.md) carried onto the lead's branch. Five lanes.
- 2:25 PM: ENG-MIDPLAY-B checkpoint 1 ACCEPTED (item 1 CHECKED in the diff; 5-9, 6-5 REPORTED equal). Its pace would reach ~20 of the 45
  stages by its budget, so ENG-MIDCAST-B started 2:26 PM from the far end. Six lanes (one is bot runs only).
- 2:28 PM: REL-49's union head f45382167 pushed 2:25 PM and CHECKED by the lead; sent to ENG-W5A as job 2's base. RULED for W5A: the
  cake / teapot-steam sleepy tell (glow, moon ring, its half of the veil) stays as it is in this job, so live stages keep a tell;
  it moves to the painted frames when they are wired, and the glow retires then (owed, in W5A's REPORT).
- 2:33 PM: REL-49 phase 1 (REPORTED): registrycheck PASS on M1, M2 and M3, 4-7 among the 16 hand-made sheets. RULED (words are the
  lead's): 4-7's Stage Cleared clue was the old level's ("the bottom of the long drop"); now 'A Green Belly' / "Moss stains all down
  your front. The mountain came with you to the very edge." Every other 4-7 word stands. What's New 0.10.17 "Down the wet moss", three
  lines, accepted. It may set the version and freeze when phases 1 and 2 are green; soilseam.cjs is in no check (stays on the queue).
- 2:40 PM: LANE LOOK, every branch fetched and opened by the lead. REL-49 release-0.10.17 f7452080c: the clue line and 0.10.17 in
  package.json CHECKED in the diff. ENG-W5A t-eng-w5base ce8cb290e: job 1's rule read in w5Kit.ts (SOFT / stepSoft: stop 0.4 s on soft
  sits him, 4 wiggles free him, Easy stands him up at 2 s, nobody held past 10 s, never a heart; SIT and the lace cost gone) CHECKED
  as code, its tests REPORTED only by commit subject; 0.4 s to sit is a feel number the lead judges when it plays. ART-W5SLEEPY
  t-art-w5sleepy 1cecd732e: spec and scripts read (edits from his own frames, 7 poses x 3 takes, no token in any file CHECKED); no
  pictures yet. ENG-MIDPLAY-B e2c089dcf, ENG-MIDCAST-B b3de6ac8c (started 2:30 PM at 7-8), ENG-LOADFAST d75989fc7: no new push since
  2:25, 2:30 and 2:18 PM; all three are in runs. Nothing sent back. LOADFAST gets asked for a push if 3:09 PM shows none.
- 2:41 PM: REL-49 (CHECKED by it, REPORTED to the lead): castBots 4-7 seeds 1-40, both inputs, every tier 40/40, none under 2:00
  (quickest 144.4 s), run for run equal to DIRECT-47B's logs; clue and version pushed f7452080c; no player-visible "long drop" left.
- 2:48 PM: REL-49 RED and stopped, touching nothing: zones.test 7, '4-7: its layout declares no zone' (logs 262444f5f). The same red on
  the level line's own head edbc43824: the level line ran only the files naming 4-7, and zones.test walks every level unnamed.
  Else green so far: 96 of 97 files, live 4-1..4-6 and 4-8 seeds 1-12 all 12/12 (times differ on some; 4-8 13 runs, being bisected).
- 2:50 PM: the lead read zones.test.ts, windRecipes, lay.ts:1136 and level47.ts's two sprays rows (CHECKED). RULED: (1) the test is
  inexact, not the level empty: a spray lift IS World 4's wind (lay.ts says so), so zones.test counts spray lifts in the built stage as
  wind for hand-made levels; REL-49 does that now, test file only, with a planted fault. (2) the COUNT (3 asked, 2 laid) is a real
  rule and is Matt's to bend: asked. COUNTERMEASURE owed on the level card: a level's builder runs every test that walks all levels.
- 2:51 PM: REL-49 phase 2 (REPORTED, logs 37099dcc7): lock against 0.10.16's own record 101 of 102 stages unchanged, only 4-7 moved;
  live 4-1..4-6 and 4-8 all 12/12; the run differences bisected to the bot file, but for 3 child Easy runs on 4-3 (+4.5 to +7.8 s)
  that are World 4's wait help. Open before the freeze: the wind count (Matt), 4-7's page traces, the whole unit suite.
- 2:53 PM: ENG-W5A checkpoint 2 (72b89ae19). The lead opened two stills (sat sideways, mid-wiggle upright): the rule works; the soft
  ground LOOKS like ordinary ground and "sat" is a standing blink in a cocoon. Both are art, not engine: nothing from the line goes
  toward main until painted soft ground and the sleepy frames are wired. Tests REPORTED: w5Soft 10/10, softRow 12/12, planted bot
  faults red. WORDS RULED (the lead's): s51start "The loveliest place on the road."; s51end "Nearly through the garden."; s52end
  "Nearly out of the garden."; s54admire no card; s54end "Nearly across."; the silk-sheet and Seamstress tips and guide lines cut;
  Silk Shaker "Wiggle free of the silk 5 / 40 / 150 times". The Seamstress knits and never casts; sheets are scenery.
- 2:54 PM: ART-W5PROPS started 2:54 PM (seven lanes: two are bot runs, two are paint). HF plan: sleepy cap $9 + props cap $8 of ~$52.66.
- 2:57 PM: ART-W5PROPS start line; it found ccr-30301e37-pzupmq's tip had MOVED to b3c36c1e6 (the brief's hash was also typed one
  character long by the lead: his miss, a typed hash). The lead looked: the last lead's session is live and Matt is in it.
  ENG-W5A's job 2 plan (a 'stump' kind in patience.ts, run by W5Play; World 4 untouched) accepted with three conditions.
- 2:58 PM: TWO LEADS found and told to the last lead and to Matt. See the section at the top.
- 2:59 PM: REL-49's zones.test part 1 (0b87cf8f7, REPORTED; the lead reads the diff at the next look): spray lifts counted, the one
  red left is the count "0 zones and 2 pieces laid, 3 asked". A hidden crash on the next two lines (an absent zone list) gets a guard.
- 3:04 PM: ONE LEAD again: Matt chose this session (3:03 PM, CHECKED in the other session's record). New work may start again.
- 3:05 PM: the 12-20 lead closed out (REPORTED): its four lanes archived unpushed, no trigger of its own enabled, no HF job running,
  no balance newer than ~$52.66. ART-W5PROPS's first sandbox started 3:03 PM (27 takes, limit 35 min, at most ~$1.60).
- 3:06 PM: ENG-MIDPLAY-B item 2 (1d6d7fb39, REPORTED): its head equals the base on all 7 moved stages, seed for seed; 8-2 keeps the
  heart-fall move; 1-5's "+1 punch" was the danger watch, not the kick. ENG-MIDCAST-B: 8 stages from the far end, all identical.
- 3:09 PM: REL-49 SECOND RED, nothing touched: way.4-7 shown twice on both adult page traces of the union (starts at x29,509, cut 4.1 s
  in by the climb tip, whole again at x34,526); once on 4dc420844. A/B on a quiet machine: the code, not load. Bisecting.
- 3:11 PM: LANE LOOK, every branch fetched. REL-49 48aa7b319: the zones.test diff READ by the lead (0b87cf8f7 + 86afcd6a7: a second map
  sprays -> wind, counted from the built stage, the count number unchanged, the procedural branch untouched): to spec, CHECKED.
  ENG-LOADFAST 66fe067b4: airAgrees read; sound IF a flood reads nothing from the move set but its reach: asked for the list of every
  input with file:line and a plant for any left out. ENG-W5A cee723cf3: words ruled are in (5e0cb1038), job 2 first cut pushed
  ('stump' in patience.ts, 12 lines; the runner in W5Play), tests not yet reported. ENG-MIDCAST-B 949f65069: its table read.
  ART-W5SLEEPY: no push since 2:29 PM; its sheet is due ~3:40 PM. ART-W5PROPS 036ba56b7: spec and spend header in.
- 3:11 PM: ENG-MIDCAST-B 10 stages identical (c2ec5354c, REPORTED). 3:18 PM: the scoreboard written from a helper's read of the
  platform's session costs (REPORTED; the lead did not re-add the 116 rows).
- 3:23 PM: REL-49's bisect (c5ddc7285, REPORTED): way.4-7 once on 4dc420844, on M2, on M2 + WAITHELP, on + W4MID; twice only with
  DRAW59 added, which changes drawing alone. RULED 3:21 PM: accepted as named for 0.10.17 (the 4:23 half-read shape); no repeats; the
  root is an engine job after the release. Whole unit suite started, three shards.
- 3:27 PM: ENG-W5A checkpoint 3 read; stills opened by the lead (stump is fernStump behind a fern: D1 bare stump added to ART-W5PROPS;
  the sparkle is the painted boss-fx spark: kept). Job 2 as PatienceKind 'stump', no Dot fly-to help; dead code deleted on the lead's word.
- 3:41 to 4:17 PM: the lead's session BLOCKED on its own Hugging Face status call (an unanswered Allow). The 3:40 look did not happen.
- 4:17 PM: back. Read REL-49 (3:43 PM), ENG-W5A (3:47 PM), ENG-MIDCAST-B (4:17 PM). Both paint lanes found stuck at the same prompt.
  Sent: ART-W5PROPS to call no Hugging Face tool and push what it had; REL-49 its freeze order.
- 4:19 PM: ART-W5PROPS step 1 pushed d874ee574 (27 takes, a phone-size sheet; ~$1.60 logged at the full limit).
- 4:22 PM: LANE LOOK (sessions and branches). ART-W5PROPS's sheet, the 4x sheet and six takes OPENED by the lead. Style right. KEPT: trolley
  s23 and s37, the wheel, pot s23, rug s37/s23, cup s11. SENT BACK: A1 cushion (too round), A2 (a chaise with arms; he must walk onto
  it), B2 (seat barely moved), and A3 the moss bed, which the lane had PASSED: all three takes are sleeping animals (an eye, paws).
  Step 2 = A1, A2, A3, B2 again + D1 bare stump x3, one sandbox, one create call. Sheet sent to Matt with the lead's read.
- 4:28 PM: ENG-MIDPLAY-B stopped on 8-3 (lives moved on four Normal tiers, passes unchanged). The lead read engine.ts heartFall and
  heroPoint.ts:11 (heroMid = p.x; the base read him 22 px ahead) and 8-3-verdict.txt: ACCEPTED as the 8-2 ruling covers it.
- 4:37 PM: item 4 (the danger watch's reach) read and RULED: option 3 as ENG-WATCH; see Next.
- 4:38 PM: ENG-MIDCAST-B FINAL. 4:44 PM: ENG-LOADFAST ACCEPTED and stopped; the lead's bar (c) method was at fault (5 reps, new always
  last); the line did not move. 4:48 PM: 8-5 RULED (one run PASS to FAIL, four FAIL to PASS, passes up on three tiers). 4:49 PM:
  ENG-MIDPLAY-B FINAL.
- THE LEAD'S OWN MISSES today, for the record: a typed time twice (4:27 PM to ART-W5PROPS at 4:22; "4:49" to Matt at 4:44); a wrong
  path given to MIDPLAY-B as "file not on the branch". Countermeasure: the time comes from the hook line or `date` in the same step.
- 4:51 PM: LANE LOOK. Both paint lanes BLOCKED at the Hugging Face prompt (Matt told 4:22 PM, no answer yet). Three lanes done. Nothing
  rough to send back. Matt's open items: the taps, and the wind count A or B.
- 4:56 PM: DIRECT-49B started (the last World 4 level). Lanes running: REL-49, ENG-W5A, DIRECT-49B; two paint lanes wait on Matt's tap.
- 4:58 PM: ENG-W5A accepted and stopped; ENG-W5B started. Running: REL-49, DIRECT-49B, ENG-W5B. Waiting on Matt's tap: two paint lanes.
