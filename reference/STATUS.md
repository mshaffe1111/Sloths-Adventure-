# Status (one page; rewritten, never appended). Lead: session_01FhBbYN8wYBCXvN3ZxMVwY8. Tue 12-22, rewritten 11:28 AM ET.

Rules: `reference/RULES.md`. CHECKED = the lead saw it himself; REPORTED = a helper said so. Every time here comes from `date`.
The lead's branch is `claude/practical-hopper-ddpvwh` (this session can push only there). Helpers read RULES.md, the cards and the methods from
`ccr-30301e37-pzupmq` (5c0951528). Monday in full: `reference/archive/status/2026-12-21-to-1041pm.md`. Earlier days in the same folder.

## Live
- **0.10.17 MERGED by Matt 10:30 PM 12-21** (his word 10:26 PM: "Let's do a push."): PR #94, main db5991b365c2410e8af774c5fe2ec930d96f5807, its files exactly the release
  branch's. Publish run 50963615280, APK run 50963615159. LIVE, CHECKED 11:15 PM: Publish 32 of 32 jobs
  green, gh-pages 1c69ea61e ("Publish db5991b") holds 0.10.17, its pages deployment succeeded, APK v0.10.17-62 on Releases (the site itself cannot
  be opened from here).
- World 3: 9 of 9. World 4: 8 of 9 (4-9 left). Matt's test link EnK5 (11:00 AM 12-22) = 0.10.18's 409e875ba (4-9) + the swim cd8682b8f, #fixture=swim (CHECKED: the lead played 4-9 to her door on that build upright, 200.5 s, 0 hearts; the release head alone both ways; and the swim).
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
| REL-50 | session_01FhBbYP7uJg1vyVtaQQLg1w | release-0.10.18 | FROZEN d980947425313604d8d095ad8a5208c1b762943c, PLAYED BY THE LEAD both ways on the built page (adult Normal upright 200.5 s, kid Easy sideways 192.9 s, 0 hearts); full set running; PR text drafted 735544bb8 | all green ~12:05 PM, then Matt's "push" |
| ENG-W5JOIN | session_01FhBbYKMaiB9cyUX73xcqaf | t-eng-w5join | J3 be2394940642d4145ddc046413bc69a1db321b66 (not pushed), bar running; one known red (w5Pads 10, cured by W5E 873946f19 in the next) | J3 ~12:30, then J4 |
| ENG-WATCH3 | session_01FhBbYMczy9bnBvsmWyFvPW | t-eng-watch3 | levelcost.ts out 0ce6bb227, rooms counted 6e225f4b0 | table of nine levels 12:45 |
| ENG-AIRREACH | session_01FhBbYLx3vQTN7viH6xSwKW | t-eng-airreach | walk-under check: real live fault found at 3-9 x 19250 (OPEN, later release); scope World 5 on | hash, then rest |
| ENG-STEPFOOT | session_01FhBbYNLr9hCrjvymVezNSJ | t-eng-stepfoot | 44e8265f7 final (black slabs) | rest |
| ENG-W5T | session_01FhBbYNPXPHK3rPFZSTBsJV | t-eng-w5t | 71d5dc0db a fall costs a heart / a life / back to the last rest | Butler's voice, timed line, rocking cup, roll sound |
| ENG-BOTS2 | session_01FhBbYKV1CuNMchJiHNsqq3 | t-eng-bots2 | 4f146e915 bough + rescue; human eye built, pieces alone forgive nearly all | eye's hash 12:15, jump let go too early, rest |
| DIRECT-51 | session_01FhBbYP7hQrAsmpD8szFqy7 | t-direct-51 | dc8799d0b HARDER in, last pond the crux | preview ~12:15 |
| DIRECT-52 | session_01FhBbYN4FWTLpiLn5srACpH | t-direct-52 | 8f53a7792 kid 2, adult 0, Easy 0, crux at 79%; child 11 too many, expert 6 being traced | J3, stills, lead plays |
| DIRECT-53 | session_01FhBbYKGgHYbqvDyXJvH5fn | t-direct-53 | ba4eec400 26 real drops, kid 3, adult 1.5, Easy 0; still 59 s straight | J3, under 15% straight, stills |
| DIRECT-54 | session_01FhBbYJubHEwQmbSbHYGBfi | t-direct-54 | b72484575 kid 3.5, adult 1, Easy 0, 8% straight; last polish; LEAD PLAYING IT NOW | first for Matt's link |
| DIRECT-55 | session_01FhBbYMTA8EL4Qp4ya7AH7K | t-direct-55 | 74204ffd2 adult 2, kid 1.5 (too easy), crux 82%; third leap onto a crumbling bough allowed | re-count with fall: rest |
| DIRECT-56 | session_01FhBbYKFw9T7FoCtTwYtyMt | t-direct-56 | 37b47a16c hot tea + rail pour laid; ribbon's line a must; opening re-laid | tea look, bar |
| DIRECT-57 | session_01FhBbYNQ57hHgAAczi5PGfS | t-direct-57 | e82beaae7; great tree accepted, hard storeys | stills 1, 4, 7 by 11:50 |
| DIRECT-58 | session_01FhBbYM5cpzCauXkxtV3aSX | t-direct-58 | b96136a1b opening and ending tightened | J3, then the lead plays it |
| DIRECT-59 | session_01FhBbYNLyLZzW9642tPiDG8 | t-direct-59 | ccf8841d6 all rooms written, bots cured, room 10 against him | J3 |
| ENG-W5C | session_01FhBbYMuui25EWk8Xcp8Sk4 | t-eng-w5c | 2ce0003f1 carry, lip, room reset | seeds, stills, bar |
| ENG-W5D | session_01FhBbYN5E3qL8hAgHtpMXJk | t-eng-w5d | 3ad3d6aaf cookie run over a drop; drawcheck, 648 toy runs, lock green (REPORTED) | 422 files ~11:55, then rest |
| ENG-W5E | session_01FhBbYNm2hMdC3ukXFvWg9s | t-eng-w5e | 873946f19 rooms rule, web in gold (seen) | bar tail, then rest |
| ENG-W5F | session_01FhBbYL4qBEkZAfhZa6XEbA | t-eng-w5f | 93992048d shared door | bar, then rest |
| ENG-W5G | session_01FhBbYP811Lh4G4bqTmcyv3 | t-eng-w5g | f549dd397 hot tea + butler over the rail; SENT BACK: tea amber not red, leaf over his head | look, bar, more ways up for 5-7 to 1:27 |
| ENG-W5H | session_01FhBbYKxMkVzVN28KASmaD3 | t-eng-w5h | 384cf5b1a bots in 5-9's rooms, 26 of 27 | bar tail, then rest |
| ENG-LIGHT | session_01FhBbYNWETZhoKvYo8WhYSz | t-eng-light | 7b1fc0ca6 pond seen, good; lock/seeds/drawcheck NOT RUN on it (its session refused the run), J4's bar covers | candles' far strip, then rest |
| ENG-SWIM | session_01FhBbYMFLjiZeWYR8ogiUQt | t-eng-swim | 7e945a0ce, bar once, then rest | Matt feels it |
| ENG-LAIRDRAW | session_01FhBbYN2yci2JT6oPfummaC | t-eng-lairdraw | cures for World 5's picture memory (5-4 605 MB vs 4-8 495) | numbers ~12:15 |
| ART-W5C | session_01FhBbYMvA6MKTGtSy2XAWj8 | t-art-w5c | both creates ready cfe2703297ceb2c31d43dfebc9274c89a76bb2ba, at most $8.94 | WAITS FOR MATT'S "ready" |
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
