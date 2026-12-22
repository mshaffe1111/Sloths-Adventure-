# Status (one page; rewritten, never appended). Lead: session_01FhBbYN8wYBCXvN3ZxMVwY8. Tue 12-22, rewritten 2:00 PM ET.

Rules: `reference/RULES.md`. CHECKED = the lead saw it himself; REPORTED = a helper said so. Every time here comes from `date`.
The lead's branch is `claude/practical-hopper-ddpvwh` (this session can push only there). Helpers read RULES.md, the cards and the methods from
`ccr-30301e37-pzupmq` (5c0951528). Monday in full: `reference/archive/status/2026-12-21-to-1041pm.md`. Earlier days in the same folder.

## Live
- **0.10.17 MERGED by Matt 10:30 PM 12-21** (his word 10:26 PM: "Let's do a push."): PR #94, main db5991b365c2410e8af774c5fe2ec930d96f5807, its files exactly the release
  branch's. Publish run 50963615280, APK run 50963615159. LIVE, CHECKED 11:15 PM: Publish 32 of 32 jobs
  green, gh-pages 1c69ea61e ("Publish db5991b") holds 0.10.17, its pages deployment succeeded, APK v0.10.17-62 on Releases (the site itself cannot
  be opened from here).
- World 3: 9 of 9. World 4: 8 of 9 (4-9 left). Matt's test link EnK5 (version 1797965599-b2c3, 1:53 PM 12-22) = 5-1 to 5-4 with THE PIT CURE, 5-3's sky, 5-1's narrow banks, 4-9 and the swim (#fixture=swim). CHECKED: the lead played all four to the door both ways on that build (0 to 1 heart), the swim and the start-up check; read back file by file. NOT YET ON IT: 5-2's and 5-3's hard endings, Dot's two cures, the light in two layers.
- **0.10.18 (4-9): MATT SAID PUSH 1:43 PM 12-22** ("Yes. Pull the request so we can merge it."). PR #95 open 1:44 PM, not a draft, mergeable, clean, 0 checks of its own; head f4bc629f072ebe660e05905e3b75195d906d6feb. WAITS FOR HIS MERGE, with "Create a merge commit" (squash or rebase would carry skip-CI onto main and nothing would publish). The lead is subscribed to it. After the merge: Publish (about an hour), pages, APK on Releases, live title 0.10.18.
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
- HARDER AS IT GOES (Matt 12-22 10:54 AM: "we should be building in more difficulty as we go now. Because a lot of the previous level 3 and 4s have been a lot of just straight
  running."; 10:57 AM: "let's not go back in time and fix again. Let's move forward and not make the same mistakes and start factoring in difficulty levels."). The numbers per level:
  `reference/handoffs/briefs-1222/HARDER.txt`. Worlds 3 and 4 are NOT reworked. He also expects releases today; usage 73% at 10:50 AM (65% at 9:15).
- CALLS OF THIS SIZE ARE THE LEAD'S (Matt 12-21 5:48 PM: "Hey, I'll let you decide things like this."): decide, tell him in one line.

## Today, Tue 12-22 (Matt 9:15 AM: "I expect a lot of work done and all of that used. I want big big progress and multiple levels completed"; 9:17 AM: today is
## a real test of how the lead leads the team and how creative the levels are. This sets aside NORMAL PACE for today: 26 lanes at once.)
Shared page: `reference/handoffs/briefs-1222/COMMON.txt`; one brief a lane beside it. Briefs' commit b701f4950. All started 9:22 AM, Opus 5.6.
| Lane | Session | Branch | State | Then |
|---|---|---|---|---|
| REL-50 | session_01FhBbYP7uJg1vyVtaQQLg1w | release-0.10.18 | PR #95 open for Matt; 0.10.18 waits for his merge | after it: the three publish runs; then 0.10.19 = release A from ENG-W5C's hash: named checks on that head, then CI. No head with a known red |
| ENG-W5JOIN | session_01FhBbYKMaiB9cyUX73xcqaf | t-eng-w5join | J5.2 b18108b2b5add355186e19d3e224a6bdc0055de3 (code cc717e2bc3c87cec75afec90a594cdf05bf03f7c) = J5 + pit cure + narrow banks + Dot's two cures; J5's bar 33 of 33 jobs, one red inherited (validate.test); one toy fault named (5-97 kid seed 9, ENG-W5T, J6) | J5.2's run ends about 3:00; J6 CLOSES 3:00 PM, first base about 2:20, bar to about 4:30 |
| ENG-WATCH3 | session_01FhBbYMczy9bnBvsmWyFvPW | t-eng-watch3 | 5396d0acd7bc05a7f57b1fbbb20073260256c762: 5-2 kid 2 adult 1 crux 92%; 5-3 kid 2 adult 1 crux 93%; 5-9 2/2; 5-7 1.5/0; 5-5 1/0; 5-8 0/0 (quiet by design) | 5-1 and 5-4 on line A, with and without the leaf |
| ENG-AIRREACH | session_01FhBbYLx3vQTN7viH6xSwKW | t-eng-walkunder | 5-9's level check: Normal red is ONE leap 7 px too wide (level narrows it to 315); five walk-under slots inside rooms are the check's own mistake | slot rule reads a room's miss, two plants, lock, by 2:50 (J6) |
| ENG-STEPFOOT | session_01FhBbYNLr9hCrjvymVezNSJ | t-eng-stepfoot | 2e7913a0391b23269dbea81bcc2fef15028f9823 in A, lock clean 102 of 102 | ground pacing: squares ahead first, painting while the zoom eases (4-3, 6-1 rolls); rerun of ten levels, J6 |
| ENG-W5T | session_01FhBbYNPXPHK3rPFZSTBsJV | t-eng-w5t | PIT CURE e60ca70f0e7d65ea784b9d8b75ae27a2e36a925c in J5.1: 0 bad of 592 soft sits, 0 of 2520 seats, 24 of 24 bots; also cured 5-1 (18) and 5-2 (6) | 5-7's early tips; the seat sweep over 5-5 to 5-9 and one shared landing check; 5-97 (J6) |
| ENG-BOTS2 | session_01FhBbYKV1CuNMchJiHNsqq3 | t-eng-bots2 | 705bd642adff355457d7d5523b49c07e09f01bba in J5; c1c2086ae moon step | in order: the leaf's rule; a watched flower is not stuck (5-8); no-leaf bots hop a lip (5-7); 5-9's way handed to every bot |
| DIRECT-51 | session_01FhBbYP7hQrAsmpD8szFqy7 | t-direct-51 | 045fd926a5eaf87c4e015e3dbfd40d08b79d6b75 in line A | rests |
| DIRECT-52 | session_01FhBbYN4FWTLpiLn5srACpH | t-direct-52 | d62ff0775c5c95c2467d68839f03b1afba14c9fa in A: the climb after two chairs, UP over the drop; stills opened, ACCEPTED | rests; the lead plays it on line A now |
| DIRECT-53 | session_01FhBbYKGgHYbqvDyXJvH5fn | t-direct-53 | afb0486884d2211474b224cac5f15daab28ec6ca in A: four cookies down, three steps up over nothing; ACCEPTED on its count | one narrator line to halfway, final by 2:15; the lead plays it now |
| DIRECT-54 | session_01FhBbYJubHEwQmbSbHYGBfi | t-direct-54 | 94369c8b0066aafb80de24b7d14902e25151dcc7 ACCEPTED; without the leaf its crux reads at 41% (WATCH3) | counts once more after the leaf's rule (release B) |
| DIRECT-55 | session_01FhBbYMTA8EL4Qp4ya7AH7K | t-direct-55 | b6eb2536816d32c3bd0f01f2a3a65a9b4211947a ACCEPTED; count 1/0, crux 23.7 s from its flag | FIRST the floor proof for fallEnds on 5-4 Easy (holds A); then a flag near the crux, Easy's 8.7 s run, one lost slow child, by 2:45 |
| DIRECT-56 | session_01FhBbYKFw9T7FoCtTwYtyMt | t-direct-56 | J5 and W5G merged; two jokes had gone silent on J5's place rule, laid by place now | merges the light cure, frame time again, one hash |
| DIRECT-57 | session_01FhBbYNQ57hHgAAczi5PGfS | t-direct-57 | b8de44f4f0ca9c6a9aaae673cb7e469de73951fa with the light and moonlit crowns (stills ACCEPTED); far too kind | the 120 px break back; one harder bite in the last third (kid 3 to 4, adult 1 to 2), by 2:50; the lead plays it on J6 |
| DIRECT-58 | session_01FhBbYM5cpzCauXkxtV3aSX | t-direct-58 | 0b760900d6a6586a0d561f932698ab6cb48e9ab1; x 13220 is a bot fault, not the level | J5, page play, stills, bar |
| DIRECT-59 | session_01FhBbYNLyLZzW9642tPiDG8 | t-direct-59 | 7bd0eb78993a1719739cb79bbbf102e8c359cba6: thirteen rooms, 34 stills opened by the lead; kid 2.7, adult 1.8, Easy 1.3 | the lead plays its two tapes now; leap to 315, a heavier spot past room 7, by 3:00 (J6) |
| ENG-W5C | session_01FhBbYMuui25EWk8Xcp8Sk4 | t-eng-w5c | A f2c5bd3326ccb95700072469ccfc636ad4eca96b (J5.2, both cruxes, the light in two layers); two reds left, both 5-4: the reach test (ENG-W5E), fallEnds on Easy (DIRECT-55) | A waits for both, the silent-lines sweep (2:20) and the green scraps in w5dusk1 (does not hold it); B c7bbb1b1f9fc532495f2bca283af192e0bc148ce |
| ENG-W5D | session_01FhBbYN5E3qL8hAgHtpMXJk | t-eng-w5d | 7b7e22dfeb17f04fd96a3d97e6e92d56623b9bbe in A; c32405f32228e4242cc933c62e26f4caf9fbd35a the slide's seam, J6 | rests; its paint is owed |
| ENG-W5E | session_01FhBbYNm2hMdC3ukXFvWg9s | t-eng-w5e | f576e62e114fbf88f7a07d1d11d5d8d67200539b in J5.2: false "This way, Pokey!" 42 to 1 in 5-4, the trolley's lesson 12 of 12 | every line of 5-1 to 5-4 that is never said, by 2:20 (A); 5-4's leaf pads for the reach test; then a test for silent lines |
| ENG-W5F | session_01FhBbYL4qBEkZAfhZa6XEbA | t-eng-w5f | close-ups in the picture scenes cut heads off sideways | cure and a sheet of every scene by 2:15 (release B) |
| ENG-W5G | session_01FhBbYP811Lh4G4bqTmcyv3 | t-eng-w5g | 4cf3cf275dc98e0d6808273e0bd34d32b0095092, the tug rule, ACCEPTED (J6) | rests |
| ENG-W5H | session_01FhBbYKxMkVzVN28KASmaD3 | t-eng-w5h | 676cbf9f67f9e7046e49b40a2983749986d354e3 in J5; every toy seeds 1-12 clean but one bot fault | rests |
| ENG-LIGHT | session_01FhBbYNWETZhoKvYo8WhYSz | t-eng-light | 138954def70025f7f95523cc0c837cc5105e69e7 for J6; moonlit crowns and the hollow opened, ACCEPTED | rests; its lock, seeds and drawcheck run in J6's bar (its session was refused them) |
| ENG-SWIM | session_01FhBbYMFLjiZeWYR8ogiUQt | t-eng-swim | 61565a8c9 DONE; a card sits in the water sideways (OWED before a World 6 level) | rests |
| ENG-LAIRDRAW | session_01FhBbYN2yci2JT6oPfummaC | t-eng-lairdraw | 4334504db4f5ebb19b99adc80b83e4bee5d16ce2 in A: the light in two layers, not six; 5-4 and 5-1 at 1.12 to 1.21x of 4-3 (was 1.62 to 1.65) | the ten-boss sheet by 2:45; the lead says yes or no for J6 |
| ART-W5C | session_01FhBbYMvA6MKTGtSy2XAWj8 | t-art-w5c | both creates ready cfe2703297ceb2c31d43dfebc9274c89a76bb2ba, at most $8.94 | WAITS FOR MATT'S "ready" |
TWO RELEASES for World 5 (the lead, 12-22): A = 5-1 to 5-4 (0.10.19, today, the old 5-5 to 5-9 stay); B = 5-5 to 5-9 with J6. World 5's counts are by TOUCH and with the double jump known.
SCOUT-W6 DONE: Matt's page https://claude.ai/artifact/E3Ha64rC2nVs6M8xRPLJBY waits for his picks.
THE LEAD: a look at every lane every 30 minutes; the 5-6 plan due; plays each build before Matt sees it (tools/testlink/botTape.ts + tapeplay.mjs on the built page).
KEPT, NOT BUILT NOW: ENG-LAIRDRAW's reading of bosses 1 to 4 (t-eng-lairdraw, BOSSES-1-TO-4.md): for World 5's guardian.
THE LEAD'S TWISTS (12-22, his to change): 5-2's chairs freeze when Pokey faces them; 5-4's leaf pads open as a tune; 5-5's teapots breathe; 5-6's butler
pours a beat late along his bump in the cloth; 5-8's light walks the valley as a wave.

## Branches that hold work (all stopped)
t-eng-spirefoot 77bac77b2 | t-eng-bots2 289d05816 | t-eng-w5base 8b4c8a2d0 | t-direct-49b 3cf9f4726 | t-eng-loadfast b4fa0963f | t-art-w5sleepy bb58c8024 |
t-art-w5props 075224679 | t-eng-midplay-b c80f5c563 | t-eng-midcast-b 4b3c39eb7 | release-0.10.17 20e14f0a8 (merged).

## Waiting on Matt
- MERGE PR #95 (0.10.18) with "Create a merge commit".
- "ready" for the first painting tap (at most $8.94 for both), and his World 6 picks. Neither stops the levels.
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

## Log (earlier today: reference/archive/status/2026-12-22-to-920am.md)
- 12:12 AM: the lead's joined 4-9 run: 819 of 823 files green, 3 red (ENG-49REDS has them), 1 unfinished (reference/qa-reports/LEAD-JOIN-49/).
- 9:23 AM: 14 lanes started and ENG-BOTS2 resumed.

## 9:38 AM
- Level pages 5-2 to 5-9 written (75afae01f), ROOM-RESTART.txt for the piece lanes (75bdecf55). Every piece plan approved 9:31 to 9:35.
- DIRECT-51 has its GO; the live 5-2 is renamed "Quiet, Please" until its new level lands.
- ART-W5C: both creates ready at t-art-w5c 2440e09c0; waits for Matt at the prompt (two taps, about 10 minutes apart, up to about $8.30 of $9).
- REL-50: M1 pushed; waits for ENG-BOTS2's green, ENG-49REDS, ENG-AIRREACH; the full set runs on GitHub (candidate.yml) on the freeze push.
- Open: World 5's backdrops, whether any mood needs a painted one (ENG-LIGHT says); the vine-knot words nobody can hear today.
