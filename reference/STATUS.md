# Status (one page; rewritten, never appended). Lead: session_01FhBbYN8wYBCXvN3ZxMVwY8. Tue 12-22, rewritten 1:31 PM ET.

Rules: `reference/RULES.md`. CHECKED = the lead saw it himself; REPORTED = a helper said so. Every time here comes from `date`.
The lead's branch is `claude/practical-hopper-ddpvwh` (this session can push only there). Helpers read RULES.md, the cards and the methods from
`ccr-30301e37-pzupmq` (5c0951528). Monday in full: `reference/archive/status/2026-12-21-to-1041pm.md`. Earlier days in the same folder.

## Live
- **0.10.17 MERGED by Matt 10:30 PM 12-21** (his word 10:26 PM: "Let's do a push."): PR #94, main db5991b365c2410e8af774c5fe2ec930d96f5807, its files exactly the release
  branch's. Publish run 50963615280, APK run 50963615159. LIVE, CHECKED 11:15 PM: Publish 32 of 32 jobs
  green, gh-pages 1c69ea61e ("Publish db5991b") holds 0.10.17, its pages deployment succeeded, APK v0.10.17-62 on Releases (the site itself cannot
  be opened from here).
- World 3: 9 of 9. World 4: 8 of 9 (4-9 left). Matt's test link EnK5 (version 1797963790-ae11, 1:23 PM 12-22) = 5-1, 5-2, 5-3, 5-4, 4-9 and the swim (#fixture=swim). CHECKED: the lead played all four to the door both ways on that build (0 to 2 hearts) and the swim. NOT YET ON IT: the pit cure for 5-4 (below), 5-3's melting feet and two far rows, 5-1's narrow banks, Dot's true fall lines. UPDATE IT when 5-4's cure is in.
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
| REL-50 | session_01FhBbYP7uJg1vyVtaQQLg1w | release-0.10.18 | 0.10.18 ALL GREEN, CHECKED by the lead 1:09 PM: run 51118811566, 31 of 31 on 42186957efb178af582ff53ee19060d5d9e5502e; PR text final f4bc629f072ebe660e05905e3b75195d906d6feb | HOLDS for Matt's "push" (PR not a draft, he merges, deploy about an hour, APK); then 0.10.19 = release A |
| ENG-W5JOIN | session_01FhBbYKMaiB9cyUX73xcqaf | t-eng-w5join | J5 closed 1:22: 083761f88297e21e881b0ed4ae588d2c95f28772 (code 075c25bc8); full bar running to 2:15-2:45, nothing red so far | J5.1 = ENG-W5T's pit cure + STEPFOOT 2e7913a03; then J6 for release B |
| ENG-WATCH3 | session_01FhBbYMczy9bnBvsmWyFvPW | t-eng-watch3 | nine-level table by touch 402ec6bf7385ace2de36d6bbd731b49d5fd03f74: with the leaf in hand a kid loses 0 on 5-1, 5-2, 5-3 | counts 5-2's and 5-3's new crux as each hash comes; 5-8 near x 13220 |
| ENG-AIRREACH | session_01FhBbYLx3vQTN7viH6xSwKW | t-eng-walkunder | dcf91d15f in J5; 1-1 all 161 seeds green; 105 slow test files still running | rests |
| ENG-STEPFOOT | session_01FhBbYNLr9hCrjvymVezNSJ | t-eng-stepfoot | 2e7913a0391b23269dbea81bcc2fef15028f9823 narrow banks, stills ACCEPTED, for release A; lock running | the ground painted one square a frame (J6; three legs with missing squares), 5-7's arch top |
| ENG-W5T | session_01FhBbYNPXPHK3rPFZSTBsJV | t-eng-w5t | ONLY JOB: 5-4's soft pits set him down inside the bank and he falls out of the world (72 bad pops) | cure about 2:00 PM; HOLDS RELEASE A; then 5-7's early tips |
| ENG-BOTS2 | session_01FhBbYKV1CuNMchJiHNsqq3 | t-eng-bots2 | 705bd642adff355457d7d5523b49c07e09f01bba in J5 (the double jump alone) | 5-3's numbers, 5-9's moon step and pourers, the leaf's rule (J6) |
| DIRECT-51 | session_01FhBbYP7hQrAsmpD8szFqy7 | t-direct-51 | 045fd926a5eaf87c4e015e3dbfd40d08b79d6b75 in line A; frame time 1.47x 4-3 upright, no dearer than the live 5-1 | castBots 1-12 again, mist and rocking cup |
| DIRECT-52 | session_01FhBbYN4FWTLpiLn5srACpH | t-direct-52 | beccb4e22 in line A | one crux in the last third the leaf doesn't solve, by 2:15, else ships as it is |
| DIRECT-53 | session_01FhBbYKGgHYbqvDyXJvH5fn | t-direct-53 | d04d39819a87bcdb6b23fdc89350cfce76ac3445 PLAYED BY THE LEAD both ways, Normal and Easy, with the horizon back (0 hearts) | two far rows by 1:45; one crux in the last third by 2:15 |
| DIRECT-54 | session_01FhBbYJubHEwQmbSbHYGBfi | t-direct-54 | 94369c8b0066aafb80de24b7d14902e25151dcc7 ACCEPTED; kid 2, adult 1 (REPORTED) | rests; bots again after the pit cure |
| DIRECT-55 | session_01FhBbYMTA8EL4Qp4ya7AH7K | t-direct-55 | b6eb2536816d32c3bd0f01f2a3a65a9b4211947a PLAYED BY THE LEAD both ways (178.8 s, 2 hearts) and ACCEPTED; kid 2, crux at 87% | bar; its rule e14b8ac94 (a fall must end) in release B |
| DIRECT-56 | session_01FhBbYKFw9T7FoCtTwYtyMt | t-direct-56 | 82ca18d9516e6b7c26a65a4b00cefde50854e2aa ACCEPTED; expert 40 of 40 with the tug rule | bar, rests |
| DIRECT-57 | session_01FhBbYNQ57hHgAAczi5PGfS | t-direct-57 | 1c38a0ec28d0984e22a3761a6a70bf39c9fb065d: a miss at the crux now 4.7 s, 8.3 s with the glide (was 24); shape frozen | lays the light by height, bar; the lead plays it on J6 |
| DIRECT-58 | session_01FhBbYM5cpzCauXkxtV3aSX | t-direct-58 | 0b760900d6a6586a0d561f932698ab6cb48e9ab1; the quiet level | J5, page play, stills, bar |
| DIRECT-59 | session_01FhBbYNLyLZzW9642tPiDG8 | t-direct-59 | 33023901af6fdc43a206334c91e136990bcf3592 registered as 5-9 "Table for One"; rooms "answer" and "view1" stop every bot | merges J5, stills of thirteen rooms, then the lead plays it |
| ENG-W5C | session_01FhBbYMuui25EWk8Xcp8Sk4 | t-eng-w5c | A 7ceb978444b8ae412f42c588ee32ba17fc186bcb (whole but for the pit cure), B 8bddd885448dc72a83dfe3a13e05a21c33c1d33e (the pouch plays once, CHECKED by pictures) | A's one hash to REL-50 after J5.1, about 2:30 |
| ENG-W5D | session_01FhBbYN5E3qL8hAgHtpMXJk | t-eng-w5d | 7b7e22dfeb17f04fd96a3d97e6e92d56623b9bbe: 5-3's horizon back, feet melt over the wide drop; ACCEPTED | drawcheck, toys, then rests; a hair line on the slide? |
| ENG-W5E | session_01FhBbYNm2hMdC3ukXFvWg9s | t-eng-w5e | 80040e1a9a7dafb6f1289bc5259a3e3f0112274b true fall lines in A; d659808481ad0a3dc72b6b6a053f61fe1e1de8c7 the word queue (J6) | "This way, Pokey!" said on the right way in 5-4's tower, by 1:50 for A, else J6 |
| ENG-W5F | session_01FhBbYL4qBEkZAfhZa6XEbA | t-eng-w5f | close-ups in the picture scenes cut heads off sideways | cure and a sheet of every scene by 2:15 (release B) |
| ENG-W5G | session_01FhBbYP811Lh4G4bqTmcyv3 | t-eng-w5g | 4cf3cf275dc98e0d6808273e0bd34d32b0095092, the tug rule, ACCEPTED (J6) | rests |
| ENG-W5H | session_01FhBbYKxMkVzVN28KASmaD3 | t-eng-w5h | 676cbf9f67f9e7046e49b40a2983749986d354e3 in J5; every toy seeds 1-12 clean but one bot fault | rests |
| ENG-LIGHT | session_01FhBbYNWETZhoKvYo8WhYSz | t-eng-light | 88161ebe932da02360b4ce6ba19b1c4327145740 the light by height, stills ACCEPTED (J6) | lock, seeds, drawcheck, one walk by hand |
| ENG-SWIM | session_01FhBbYMFLjiZeWYR8ogiUQt | t-eng-swim | 61565a8c9 DONE; a card sits in the water sideways (OWED before a World 6 level) | rests |
| ENG-LAIRDRAW | session_01FhBbYN2yci2JT6oPfummaC | t-eng-lairdraw | memory-only bf46a49f1 in J5; animals' sheets e41333b3d (J6) | FIRST: why World 5 costs 1.3 to 1.5x 4-3 a frame, cause by 2:00; ten-lair sheet after |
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
