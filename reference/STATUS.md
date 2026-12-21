# Status (one page; rewritten, never appended). Lead: session_01FhBbYN8wYBCXvN3ZxMVwY8 (new lead from Mon 12-21 2:02 PM ET). Mon 12-21, updated 5:57 PM ET.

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
- Builders on Opus 5.5 (engine high, xhigh for the hardest; levels high; release xhigh); Fable 5.2 an advisor only.
- World 4 (12-11): the lead's mix `reference/design/v2/w4-mix.md`; Matt's page https://claude.ai/artifact/PmoQwr4ok6Znrrs6BwE8WV.

## Live
- 0.10.16 (4-8 Her Cliff, Floor by Floor): main c5c433d56 (PR #93, merged 8:22 PM 12-20), APK v0.10.16-61, site live (the old lead CHECKED).
- World 3: 9 of 9 live. World 4: 7 of 9 live (4-1..4-6, 4-8). 4-7 is built and accepted, in today's release. 4-9 waits on ENG-LOADFAST.
- Matt's test link EnK5 (https://claude.ai/artifact/EnK5hmtGubQeKhKEdgignb) = 0.10.16 FREEZE 2 311950c38. CHECKED 12-21: main c5c433d56
  differs from 311950c38 only in reference/qa-reports/REL-48 files, so the link already IS the live game; no rebuild needed.

## One lead
Matt chose this session at 3:03 PM 12-21 (read in the other session's record). The 12-20 lead (session_01FhBbYNaMzqjyr4Y3Ldjhke) is closed.

## What reaches Matt today
- 0.10.17 (4-7 "Off the Edge") is STOPPED: NOT tonight unless all of this lands; told to Matt 5:04 PM. REL-49's whole suite on 86afcd6a7
  (6,353 tests: 6,349 pass, 3 fail + the wind count's line, 1 todo; REPORTED) found THREE reds, all green on 0.10.16 and red on the
  union, each bisected by REL-49 (logs/phase1/reds/ at 7e4195c41), each now in its own fix lane (below):
  1. petals.test test 3: 4-7 has three stretches over 2,080 px with no petal (2,640 from 46,750; 2,600 from 23,300; 2,500 from 26,300).
     4-7's own data, first red on its level head edbc43824. -> DIRECT-47C.
  2. groundStack.test test 6: a hard seam at six banks of the out-and-back toy, first red in ENG-SOILSEAM. -> ENG-STACKSEAM.
     FALLBACK the lead holds: 0.10.17 without SOILSEAM (4-7's moss joins and lip then look as before that lane).
  3. tools/inspect/padRide.test #27 (CI's 'rolled' job): ENG-W4MID moved the two breath readers (engine.ts:2196, :7366) from x + 22
     to his true middle (CHECKED by the lead against main :2157, :7285). -> ENG-BREATH, which also audits every reader W4MID moved.
  ROOT CAUSE (the lead's): lanes ran only the tests naming their own work, and later lanes called a red "inherited" because their base
  had it. COUNTERMEASURE, in every brief from 5:24 PM: INHERITED = red on main c5c433d56, run alone, same name; red on the base but
  green on main is an OPEN FAULT named to the lead. The level card already says to run the whole suite once; 4-7's line did not.
  At 4:22 and 4:51 PM the lead passed "nothing else red" to Matt from a run one third done: corrected to him at 5:04 PM.
- THEN: REL-49 joins the three heads as the lead names them, runs the whole suite and the full set again (nothing run on 86afcd6a7
  counts), the lead plays the page to the shrine, the test link EnK5 is rebuilt, Matt says "push". Most likely tomorrow morning.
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

## Lanes at 5:57 PM (sessions listed, branches fetched, new work opened by the lead)
RUNNING: 0.10.17's three fixes (all on release-0.10.17 a3606cc4f, started 5:25 PM)
- ENG-STACKSEAM session_01FhBbYMFDY39jJZrWawt563, t-eng-stackseam f96469cb6 (fix 5175a9ac4): ROOT FOUND 5:36 PM: the test's fake
  canvas did not restore globalAlpha, so SOILSEAM's lip-shade strips made every later draw record ~0 and the reader saw "no strong
  strip". NO SEAM: the lead opened crops4x-upright.png, pair-x15360-upright.jpg and seam-diff.txt: base = main at all six banks.
  Fix = the recorder only (carries the whole drawing state); 16/16; plant 1 (a real seam) red at the same six banks; plant 2b (alpha
  alone leaked) passes every unit test, caught only by soilseam.cjs: a test that closes it asked for (own commit, 15 min or tell).
  towerGround.test's same recorder: own commit. THE FALLBACK (0.10.17 without SOILSEAM) IS NOT NEEDED. Bar (drawcheck, lock) running.
  FOUND: about a dozen other hand-made recorders with the same flaw (veilVignette judges alpha on a wrong restore): one job after
  the release, ONE shared recording context (ENG-RECORDER). A hard dark block in the underside art at x15360 / x17408, on main too.
- ENG-BREATH session_01FhBbYJtWXyfR86R6Y2uErp, t-eng-breath 444f3023a (fix 6f02fb938): the toy stops him at x+22, W4MID's engine
  noted arrival at x: he never "arrived". RULED A: breathFrom = the live read, the toy untouched (its diagnostic showed the true
  middle is self-consistent but rises every row 0.077 s later than live on a 0.1 s lead: a design question for ENG-WATCH, not a
  release change). padRide 27/27, heroMidRead 5/5 with plant. AUDIT: it named findTarget as deciding play, then CORRECTED itself
  (decisions read only null-ness, which does not depend on the read): a pinning test instead of a revert. Only 2-2 has breathing
  rows live. Running: castBots 2-2 and 4-5 (the trip box, never compared with live) main against head; the lock. Budget 6:30 PM.
- DIRECT-47C session_01FhBbYNjtEreTkWpjneKKJs, t-direct-47c c157f3070: SEVEN gaps over 2,080, not three (REL-49 printed the top 3).
  GO given on nine petals A to I; it moved F, G, I along their lines after the page trace showed he never walks catch E / F or the
  pipe flat. 66 petals, longest gap 1,900. petals.test 3/3, directLevel47 12/12, reach47, registrycheck, castBots fake and touch
  360/360 identical to REL-49's, none under 2:00 (REPORTED). Running: the 100 walker files, the lock, drawcheck, nine stills for me.
RUNNING: the rest
- REL-49 session_01FhBbYP1u9SYNJU9UZCN6c5, release-0.10.17 be5e8b8c8 (code 86afcd6a7): waits for the heads. Doing ruling B now
  (zones.test: a hand-made level lays at least one of its world's thing; three plants). SOILSEAM-out checked clean, not needed.
- DIRECT-49B session_01FhBbYJbZZzqRPTDweUebJb, t-direct-49b bc6757c9b: flags 6 -> 23 with Easy hearts (0ab614021); the lead READ the
  strengthened test (six ring starts exact, own ring, solid shelf, no gust lane, no frond stand, gaps < 2300, last < 2000, Easy
  heart within 260) and #794's test-only change. RULED 5:36 PM: levels.test "water below the spawn" against the spire kit's "no
  water": a spire stage must PROVE no fall leaves the world (solid foot edge to edge, every ring over a ring), three plants; the
  coveragecheck move:door entry accepted. Its whole suite and castBots are running. Budget 7:30 PM, hard stop 8:30 PM.
- ENG-W5B session_01FhBbYK5z7V9cQzuMrPVhtq, t-eng-w5base 914c17ac0 (code e6199445a): jobs 1 to 5 BUILT by 5:48 PM (w5Trolley 15/15,
  trolleyRow 21/21, arriveRow 24/24, propsRow 17/17, shyRow 14/14, rowsRow 19/19; REPORTED). The lead opened eight stills and SENT
  BACK: the grey gust arrow on the glide-in; the orchid drawn over him and its grey half frame; the Wiggle card outliving the sit
  (a real fault, fixed). Seat flush on the bark accepted. JOB 6: a bot skill for a bloom over water. RULED: 5-1's first bloom is
  over a TEACHING pool (no life, both settings); the maker refuses one without it. The lead plays toy 5-83 before the numbers stand.
- ART-W5PROPS session_01FhBbYNub9UK2W53zeaPKWo: Matt tapped about 5:41 PM; step 2 painting (26 takes, 25 min limit, ~$1.15).
- ART-W5SLEEPY session_01FhBbYMq4khLcW9NqwbG4WC, t-art-w5sleepy 815e60ea4: Matt tapped; Hugging Face answered 403. Its create asked
  a rw bucket mount and 60 min; PROPS asked neither. ONE retry at 6:15 PM: no bucket, 35 min (~$1.60); needs Matt's tap again.
  NEW RULE for paint lanes: never terminate, never status; the tight limit is the stop.
DONE AND STOPPED TODAY
- ENG-LOADFAST t-eng-loadfast b4fa0963f ACCEPTED 4:44 PM. OWED IN 4-9's RELEASE: `STAGES="1-1" tools/barc2.sh 20` rotated and the
  CI shard like for like. The check-7 arcs count: NOT RUN.
- ENG-MIDPLAY-B t-eng-midplay-b c80f5c563 (code 16d9d4f9d) and ENG-MIDCAST-B t-eng-midcast-b 4b3c39eb7: FINAL, accepted.
- ENG-W5A t-eng-w5base c1bf8c4de ACCEPTED 4:54 PM. OWED before World 5 goes toward main: painted soft ground, sleepy frames, stump.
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

