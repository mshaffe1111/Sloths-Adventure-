# Status (one page; rewritten, never appended). Lead: session_01FhBbYN8wYBCXvN3ZxMVwY8 (new lead from Mon 12-21 2:02 PM ET). Mon 12-21, updated 6:29 PM ET.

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

## Lanes at 6:29 PM (sessions listed, branches fetched, new work opened by the lead)
0.10.17: release-0.10.17 f082addfe. IN: J1 22cac686d = t-eng-stackseam 56f9b77eb (groundStack 17/17, towerGround 3/3 after the
merge); ruling B 8e87dbe60 (zones.test 21/21, five plants; HAND_KINDS: World 3 dark or spores, World 4 wind; World 5 still the old
'web': the lead rules World 5's set, SOFT, before 5-1 meets it). NAMED 6:29 PM: t-eng-breath ba9799671. TO COME: t-direct-47c.
NO FREEZE until the lead has ruled on the 4-5 question below. Then the whole suite and the full set on the joined head.
- THE 4-5 QUESTION (found 6:10 PM by ENG-BREATH, traced 6:17 PM): castBots 4-5 seeds 1-40, main c5c433d56 against the release
  line: 3 of 360 rows moved, Easy, time only, all PASS (child easy 37 151.8 -> 158.8 s; middle easy 4, 34 under a second). By
  controls: NOT the breath fix, NOT W4MID, NOT the trip box; it comes in with M1, the 4-7 line. A LIVE stage's play moved by the
  release line and no lane saw it. First suspect (unchecked): ENG-FALLFRAME, whose final bar DROPPED castBots 4-1..4-6 on 12-20.
  ENG-BREATH is bisecting the 4-7 line (budget 7:15 PM, hard stop 7:40 PM), changes nothing; the lead rules with the cause.
- ENG-BREATH session_01FhBbYJtWXyfR86R6Y2uErp, t-eng-breath 931cb60d6 (code ba9799671): the fix READ by the lead (breathFrom in
  heroPoint.ts, both engine readers, 7 pinning tests). padRide 27/27; castBots 2-2 main = head 360/360 (only 2-2 has breathing
  rows live). RULED A (live read; the true middle is a design question for ENG-WATCH, its diagnostic in the REPORT's Found).
  findTarget: it named it as deciding play, then corrected itself (decisions read found-or-not only); pinned by a test.
- ENG-STACKSEAM: FINAL 6:10 PM, stopped. t-eng-stackseam 60127c256 (code 56f9b77eb): test recorders only; lock 102/102; five
  plants red. QUEUE from it: ENG-RECORDER (one shared recording context; veilVignette first); a lidded pool's soil draws darker
  than the bank beside it (toy 2-97 only; 2-7's shape); soilseam.cjs is in no check and reads RED 1 (1-1 zoom 1, 0.51 over 0.5).
- DIRECT-47C session_01FhBbYNjtEreTkWpjneKKJs, t-direct-47c 3adb04f04: SEVEN gaps (not three), nine petals, 66 in all, longest
  gap 1,900. The lead OPENED all 28 stills: eight accepted; F (the last climb) sent back: sideways it first showed under the
  progress bar. At y 5,910 it sat on his hands; now y 5,850. Re-running petals, reach47, FT_MISSED, castBots fake, F's stills.
  castBots fake and touch on c157f3070 were 360/360 identical to REL-49's, none under 2:00 (REPORTED).
THE REST
- DIRECT-49B session_01FhBbYJbZZzqRPTDweUebJb, t-direct-49b 4a03475a3: rulings laid (levels.test's spire proof 14/14, three
  plants; move:door; dotTips.test:263's slice, second choice). castBots 4-9 fake and touch: 360 runs each, 0 strands, all to the
  shrine, fastest 171.3 s; kid NORMAL 28/40 without a rescue (the frond-3 stone in ring 1, run B's end in ring 2, ring 5 glides).
  The lead does NOT take the 12-19 "bot item" ruling unseen: page stills of the stone hop and a run-B miss, and what a miss costs,
  asked for. drawcheck 4-9 PASS both shapes. Suite, page plays, stills, frame pass running. Budget 7:30 PM, hard stop 8:30 PM.
  Two typed times sent back and owned.
- ENG-W5B session_01FhBbYK5z7V9cQzuMrPVhtq, t-eng-w5base 914c17ac0 pushed (code head 31376b8ab local): jobs 1-6 built (job 6: the
  bloom-over-water bot skill; the maker refuses a bloom over water with neither a teaching pool nor a flag 700 px before it).
  RULED: 5-1's first bloom is over a TEACHING pool. JOB 7 running: wire the painted props (the trolley 91x72, its seat a SOFT STEP
  42.2 wide 35.6 up that he must hop onto, the frame flips so the seat leads). Bar once on job 7's head, lock included; overrun
  to the hard stop 9:03 PM accepted. The lead has a play copy ready (scratch worktree, packages installed) for toy 5-83.
- ART-W5PROPS: FINAL 6:08 PM, stopped. t-art-w5props 075224679: src/assets/props/w5-props2.webp, 12 pieces (bolster x2, moss
  bed x2, rug x2, trolley folded + offered, pot, cup, stump x2), ~$2.75 of $8. Matt was sent the step-2 sheet (5:58 PM) and the
  cut sheet on 5-1's ground (6:05 PM). NEXT PAINT BATCH owes: the flat cushion (A1), painted soft ground, the hedge mouth, a pink
  orchid half frame, Dot's wing-to-pouch frame, a wheel with clear gaps if wanted.
- ART-W5SLEEPY session_01FhBbYMq4khLcW9NqwbG4WC, t-art-w5sleepy eeff7eec3: AT ITS CREATE PROMPT since 6:15 PM (the retry: no
  bucket, 35 min, ~$1.60). NEEDS MATT'S TAP. Never terminate, never status: the limit is the stop.
DONE EARLIER TODAY (stopped): ENG-LOADFAST b4fa0963f (OWED in 4-9's release: barc2 rotated on 1-1, the CI shard like for like;
check-7 arcs NOT RUN); ENG-MIDPLAY-B c80f5c563 and ENG-MIDCAST-B 4b3c39eb7; ENG-W5A c1bf8c4de.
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

