# Status (one page; rewritten, never appended). Lead: session_01FhBbYN8wYBCXvN3ZxMVwY8 (new lead from Mon 12-21 2:02 PM ET). Mon 12-21, updated 8:33 PM ET.

Rules: `reference/RULES.md`. CHECKED = the lead saw it himself; REPORTED = a helper said so. Every time here comes from `date`.
The lead's branch is now `claude/practical-hopper-ddpvwh` (this session can push only there). The last lead's branch
`ccr-30301e37-pzupmq` stays as it was at 9:47 PM 12-20; helpers still read RULES.md, the cards and the methods from it.
Today's full page and lane log to 8:33 PM: `reference/archive/status/2026-12-21-to-833pm.md` (to 5:25 PM: `2026-12-21-to-evening.md`).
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

## Lanes at 8:33 PM (sessions listed, none blocked)
- ENG-SPIREFOOT session_01FhBbYMSTTVcW5aD5rKzJ3f, t-eng-spirefoot 77bac77b2 (code 553a168b8): DONE, STOPPED 8:54 PM. Four pictures accepted. REPORTED: lock
  102/102, 76 touched files 472 pass with 2 fail (the bot's two, fixed on t-eng-bots2), drawcheck 4-9 PASS, strict frames PASS both shapes.
  NOT FINISHED by it: src/game/gen2/game.test.ts (stopped at 9 min).
- ENG-W5B session_01FhBbYK5z7V9cQzuMrPVhtq, t-eng-w5base ef96c96e9 (code db9332a54): every 5-1 piece ACCEPTED (trolley and its hold PLAYED by the lead,
  the props' stills shot by the lead). Whole bar running once on db9332a54. Stop 9:45 PM. Then 5-1's pieces are frozen.
- ENG-BOTS2 session_01FhBbYKV1CuNMchJiHNsqq3, t-eng-bots2 4547ea988: four fixes to the pretend player, READ and accepted as code; 4-9 kid + adult
  160/160, 0 rescues (REPORTED); the other sweeps running (it ran out of disk once and is redoing the damaged ones). THEN ENG-VAULT, same
  session, t-eng-vault: at a climb's top with ONE ledge he goes to that ledge whatever side was held; a fresh push away still counts (151 of 197
  climbs in Worlds 1-4; live today too). Stop 10:15 PM; its all-level sweep tomorrow.
- STOPPED TODAY: REL-49 20e14f0a8; DIRECT-49B 3cf9f4726 (code 9b8f32205); ART-W5SLEEPY bb58c8024 (step 1 not accepted; step 1B's script ready,
  TOMORROW one create with Matt's tap, ~$1.60; bar: line luminance 70 or more, band 0-1 px); DIRECT-47C b663239c1; ENG-BREATH 97d7de752;
  ENG-STACKSEAM 60127c256; ART-W5PROPS 075224679 (~$2.75 of $8); ENG-LOADFAST b4fa0963f; ENG-MIDPLAY-B c80f5c563; ENG-MIDCAST-B 4b3c39eb7;
  ENG-W5A c1bf8c4de.
- 4-9 BEFORE ITS RELEASE: join SPIREFOOT + BOTS2 (+ VAULT if green) on t-direct-49b; the whole suite once on that head; the 9 walkers outside the
  suite; registrycheck --stage 4-9; LOADFAST's owed runs (barc2 on 1-1 rotated, the CI shard like for like; check-7 arcs NOT RUN); the lead's
  play to her door. RULED: ring 2's crumbling stones stay (110 px, the game's narrowest hops across; a miss costs no life).
QUEUE THEY LEFT: ENG-RECORDER (one shared recording context; veilVignette first); a lidded pool's soil darker than the bank (toy 2-97);
soilseam.cjs in no check, 1-1 reads 0.51 over 0.5; the breath read's true middle (ENG-WATCH, design); a behaviour check for Dot's
first-time lines; the bots: hopping back off a goal ledge (4-5), headless and page disagreeing at 4-9's frond-3 stone. NEXT PAINT BATCH:
the flat cushion, painted soft ground, the hedge mouth, a pink orchid half frame, Dot's wing-to-pouch frame, a wheel with clear gaps.
- Lane look: every 30 minutes while a lane runs.

## Next, in order
1. 0.10.17 on Matt's "push". 2. 4-9 joined and released (list above): World 4 is then 9 of 9. Then 5-1's level brief: pieces from ENG-W5B's
   REPORT, words final in reference/design/v2/w5-words-51.md, World 5's zone set (SOFT) ruled by the lead in the brief.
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

## Owed on the cards (they go to main with a release, on Matt's word)
- INHERITED = red on live main, run alone, same name; anything else is an OPEN FAULT. - castBots across branches hold the BOT fixed. - A painted
piece he stands on is measured, painted top against solid top. - An engine change is compared with the LIVE game on every stage with the thing it
touches; that run is never the part cut. - A frame result is its ratio, the bar and PASS or RED, taken with a readback closing each timed render
(without one 4-3's late drawing was missed and 4-9 read 1.49x; the true base was 0.80x). - Push before you name a file.

## Lane log (since 8:33 PM; earlier in the archive file named at the top)
- 8:33 PM: LANE LOOK. Three lanes running, none blocked. This page cut back to one page.
- 8:40 PM: ENG-BOTS2's sweeps in (REPORTED): 4-9 fake and touch 360 of 360 each, rescues 17 and 13 -> 0; 4-1, 4-3..4-8, 3-9 identical; 4-2 19 rows in time only.
  THE VAULT, refined: a side is bare only if no other climb stands within his catch reach there (3-7 x 544, 1-10 x 780); 1-5's 18 climbs and the
  secrets are being checked one by one. Its commits go on t-eng-bots2, after the bot's report (its session may push only there), not on t-eng-vault.
- 8:40 PM: 4-9's crown join (job 4, 553a168b8) ACCEPTED by the lead: no sky through it at 8 turns, stripes gone. Strict sideways 0.48x of 4-3, PASS
  (REPORTED). Paint list: the crown's lowest stone has no outline along its foot at two turns. ENG-SPIREFOOT is on its final lock and tests.
- 8:55 PM: ENG-SPIREFOOT closed. THE LEAD'S OWN RUN started: 553a168b8 + 4547ea988 joined in a scratch copy (no conflicts, tsc 0), the whole suite as
  GitHub runs it, six shards one after another, to find any red tonight. Not the release's run: that is taken once on the head that ships.
- 9:04 PM: LANE LOOK. Two lanes running, none blocked. ENG-BOTS2 (40d30b4c5): the vault is in, 0db5cf22f + its petal test 40d30b4c5, READ by the lead (engine.ts,
  vineTop.ts, touchGestures.ts: general, no level named; catch reach flown on the engine's own air step); two older test files red, the lane is
  checking them against main. RULED 8:43 PM: a side held AWAY from the ledge does not steer until let go or pressed anew, on the ledge too.
  ENG-W5B (080f7ba08, code db9332a54): stills and bar logs pushed, REPORT due 9:45 PM. The lead's joined run: 569 tests, 0 new reds so far.
- 9:07 PM: ENG-W5B's bar ACCEPTED (52aad8b79, code db9332a54; logs opened by the lead). Its one red (zones, 4-7) is fixed in 0.10.17 already. OWED when
  5-1's base is joined on 0.10.17's line: the touched files it could not reach (listed in its REPORT). ENG-VAULT: 22 of 22 own tests, 12 RED with the
  old rule; the bot's two reds are inherited (validate, world1: on the known list); a door test asked for. Bites mostly when he comes back from under
  a ledge (4-9), less on the way in (4-1, 4-3).
- 9:09 PM: ENG-VAULT (t-eng-bots2 54fd4d4a4): before and after strips ACCEPTED by the lead, 24 of 24 own tests, door and respawn end the hold. CORRECTED BY
  THE LANE: the common way in (walking back from under the ledge) is possible at 56 of 150 one-sided climbs on Normal, nearly all in Worlds 1 to 3
  (1-5 23 of 23, 1-4 13 of 19, 3-1 7 of 11, 2-6 5 of 5, 3-7 3 of 7), 4-9 only 1 of 7; not seen on a real child. The bots' sweep now starts there.
- 9:16 PM: ENG-W5B FINAL, STOPPED (8b4c8a2d0, code db9332a54). REPORT read by the lead: its "For the level builder" covers all nine pieces. 5-1's PIECES ARE
  FROZEN. INCOMPLETE: its touched run, 169 of 571 files finished, 0 failed; the 402 unreached are named in logs/touched-unreached-db9332a54.txt and
  run when 5-1's base is joined. Before World 5 goes toward main: Pokey's painted sleepy frames (step 1B). Next for the lead: 5-1's level brief.
- 9:17 PM: 5-1's level brief WRITTEN, not sent: reference/handoffs/briefs-1221/direct-51.txt. Its base joins with 0 conflicts (release-0.10.17 +
  t-eng-w5base, read-only trial). Watch: the live 5-1 first teaches chair, still, spider and double, and 5-2 to 5-5 lean on that; the lane
  answers it at checkpoint (a). The 4-9 lines meet the w5 line later: 2 conflicts (CATALOG-MASTER.csv, lay.ts).
- 9:18 PM: ENG-BOTS2 REOPENED by its own correction: a THIRD red, tools/inspect/tierBots.test.ts (11 of 200 committed 1-1 runs replay differently on
  4547ea988). Inherited or its own is OPEN; it runs main, base and head now, ahead of the vault's sweep. No re-recording without the lead's ruling.
- 9:25 PM: tierBots REPORTED: not the bot's; green on main, red on the base 9b8f32205. Cause by bisect: 1726d31af (ENG-SPIRE3, the level check refuses a
  leap with no air), in with 4-9's line. 1-1 itself identical (3 layouts hashed); the bots' planned route differs. An OPEN FAULT of 4-9's line until
  every dropped link on 1-1 is flown: none possible = re-record the 11 only; any possible = the check is too strict, to the engine line.
- RULED: the vault is not blocked by 3-7 kid Easy 2. NEW JOB for 12-22 (live today, REPORTED): a jump pressed 0 or 1 frame past an edge beside a
  climb's top is eaten by the climb (3-7 x 10,024). Vault sweeps so far: 1-5, 3-9, 4-2 108 of 108 each; 3-7 104 of 108 before and after.
- 9:35 PM: THE LEVEL CHECK IS TOO STRICT (REPORTED, ENG-BOTS2; lists and scripts in reference/qa-reports/ENG-BOTS2/logs/tierBots-1-1/ on t-eng-bots2): of 330 links
  1726d31af drops on 1-1 (layouts 1-40), 202 are buried steps (right), 125 not done in ~82,000 flights, 3 real (Easy doubles over 277-287 px, 5 to
  10 percent of timings). Line: levelCheck.ts:647-660 airReach / airPath.ts Flood.spans, 36-54 px short. It errs safe (refuses, never lets a bad
  jump in). FIRST ENGINE JOB 12-22, BEFORE 4-9: the bound flown on the engine's own step, no pad; then re-record tierBots' moved runs only.
  SECOND: the eaten jump (3-7 x 10,024). 4-9's release also owes a lock against live MAIN (whether the strict check moved any live layout).
- 9:50 PM: THE VAULT: lock 102/102 REPORTED (906d0c080); 68 of 162 test files, 0 red; 1-4 107 of 108 before and after, World 4 no new rescue. 3-1, CHECKED BY
  THE LEAD: every bot reaches its shrine only WITH RESCUES (x 695, 483, 477), the same on every live merge tried from 0.10.6 to 0.10.13 and on
  0.10.17; not new, open since 12-04. OPEN JOB: trace 3-1's rescues (the bot's or the level's), after 4-9. The eaten jump: 146 of 197 climbs have
  their very top within a grab of a ledge end (by place; how often it bites is not measured).
- w3Tower.test.ts is over 40 min on the joined 4-9 copy; the same file on 0.10.17's head is being timed beside it (did 4-9's level check slow it?).
- 10:00 PM: THE LEAD'S JOINED RUN (553a168b8 + 4547ea988), so far: first batch (165 files) 1,202 pass, 0 fail, 1 todo; then 280 of the other 823 files, 0
  red. SPEED: 4-9's line does NOT slow the tests: easyMode.test.ts on this machine 246 s on 0.10.17, 257 s joined (1.04x, one run each).
  w3Tower.test.ts is slow everywhere (its longest test 546 s on GitHub, 966 s here). LOADFAST's own two timing runs are still owed.
- 10:09 PM: ENG-BOTS2 AND ENG-VAULT CLOSED FOR TONIGHT, ACCEPTED (t-eng-bots2 289d05816; bot 4547ea988, vault a8eb035e5). REPORTED: lock 102/102; 161 of 162
  files green, the one red inherited (validate); 20 levels swept, totals the same as the base, 0 strands, 143 rows moved of which 1 worse and ruled
  on, the rest listed not traced. NOT COVERED: Worlds 5 to 10 never checked for bare sides. NO HELPER IS RUNNING. The lead's joined run goes on.
- 10:27 PM: MATT 10:26 PM: "Let's do a push." PR #94 OPENED, release-0.10.17 (20e14f0a8) to main, not a draft; HE merges it. After the merge: the three runs on the
  merge commit, the live title 0.10.17, the APK on Releases, the handoff doc.
- 10:30 PM: MATT MERGED PR #94 (10:30 PM), merge db5991b365c2410e8af774c5fe2ec930d96f5807; its files are the release branch's exactly (empty diff), so his test link needs no
  rebuild. Running: Publish 50963615280, APK 50963615159. New work starts from this main.
