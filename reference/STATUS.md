# Status (one page; rewritten, never appended). Lead: session_01FhBbYN8wYBCXvN3ZxMVwY8. Rewritten Wed 12-23, 12:38 AM ET.

Rules: `reference/RULES.md`. CHECKED = the lead saw it himself; REPORTED = a helper said so. Every time here comes from `date`.
The lead's branch is `claude/practical-hopper-ddpvwh` (this session can push only there). Helpers read RULES.md, the cards and the methods from
`ccr-30301e37-pzupmq` (5c0951528). Tuesday in full: `reference/archive/status/2026-12-22-to-1205am.md`. Earlier days in the same folder.

## START HERE
**MATT'S STOP (10:54 PM 12-22): "Of we don't run out at 2am. Lets stop and i will start it back up tomorrow".** Every helper pushed and stopped by 1:45 AM, the lead by 2:00 AM. NOTHING STARTS until he says so.
**HIS BAR (5:56 PM, on the live 4-9):** "4-9 is just thrown together. This is just AI alop. Dont know where to climb... dont ever half ass a level like this again". No level goes out until the lead
has gone through it at phone size, start to finish, both shapes, AND Matt has seen pictures of it. PR only on his word "push".

1. **LIVE**: 0.10.19 (5-1 to 5-4), main 88d80496dd59e30cd42f8ec00318cedcddba80fa, APK v0.10.19-64.
2. **0.10.20 (the cures of 4-9 and 5-1 to 5-4): candidate 4f2bc17107e68a3a81bffe6f2932220d0468a828** on release-0.10.20 (later commits there touch reference/ only).
   - Full run https://github.com/mshaffe1111/Sloths-Adventure-/actions/runs/51244576384 SUCCESS, 31 of 31 jobs, 7,549 tests, 0 fail (CHECKED 12:01 AM).
   - PLAYED by the lead on the candidate itself, recorded plays on the built page, phone size, both shapes, every sheet opened (CHECKED 12:32 AM): 4-9 194.1 s 0 hearts; 5-1 176.1 s 0; 5-2 135.3 s 1;
     5-3 144.8 s 2; 5-4 207.4 s 2; no life lost, 0 px drift.
   - The older test player in it gives up in 5-1 near x 2,340 and in 5-4 near x 2,415 (7 of 20 home). J7's `tools/inspect/firsttimer.ts` on the same game: 20 of 20 (CHECKED). The player's fault; it comes in with B.
   - REL-52's own list, all green so far (REPORTED); LEFT: repeats on the locked packages (it had installed newer ones than CI), 5-3's walk, clipcheck (green in CI). buildcheck cannot run on hand-made levels: said in the PR, with a timer's numbers.
   - WHEN THOSE ARE IN: tell Matt it is ready. On his "push": PR, not a draft, PR-BODY.md on the release branch. After his merge: the deploy ran, the APK is on Releases.
   - IN THE PR AS OPEN: 5-4 upright 1.42x of 4-3 (bar 1.2x; same as live); the stop at the change of light in 5-1 (about 250 ms) and 5-2 (167 ms), on live too; 5-4's pictures about 400 MB (rule 300, live 430); floorsee RED on 4-9 at 18 places,
     the tool's own fault (stills opened); farSky.test.ts lets a gap pass.
   - FRAME TIMES, REL-51 on the candidate (REPORTED): 5-1 0.79x of live upright, 0.82x sideways; 5-2 0.80x / 0.85x; both 0.94 to 1.08x of 4-3. 4-9 upright 1.19x of 4-3, sideways faster than live. No phone was timed.
   - A FRAME FIGURE COUNTS ONLY from pairwalk.mjs of e3d276853 (each side in its own browser), with the gaps BETWEEN frames read too. All others of 12-22 are struck.
3. **RELEASE B (5-5 to 5-9): J7 50bc1c35a302302ac1b4ca1afa02194c9959b901**, on it t-eng-w5join, handed over as J7.1 before 1:30 AM. Looks accepted on stills (CHECKED); NOT YET PLAYED by the lead on one build:
   | Level | Hash | State | Left |
   |---|---|---|---|
   | 5-5 | 0ea1d80d5d6ae2a698f607b4a626287b0eff82f6 | DONE | mist line x 10,700; crux landing out of view upright |
   | 5-6 | 3b4a189c61b4babd548dc9d70f25ad3944628c07 or later | dry cup reads dry; 0.73x of 4-3; 719 of 720 bots | Dot's line before the first amber tea ("Steaming tea burns! Wait under the table."); look at the cup |
   | 5-7 | ee1fd22d4079d3af412ed5b471d473f0a9703ea5 | ALL 11 STOREYS A REAL TREE, look ACCEPTED | TOO SLOW 1.95x upright, 1.73x sideways of 4-3; TOO EASY (kid and adult lose 0 tries): one place made harder, likely the last three leaps; black shapes at the start; drawcheck; seeds 13 to 40 |
   | 5-8 | 18d7640b5b90f622290ac399218ca4a070e6e846 | posts are trees, logs hang on silk (REPORTED); 0.92x sideways, 1.09x upright; drawcheck pass | the lead opens the stills; it changes every World 5 moon step |
   | 5-9 | 8eefa1f70794f953b000c890ce524b4a2555a84f | way out of room 6, the turn, the climb, the stump ACCEPTED | butlers still on loose logs and legless tables until 5-6's pieces join; opening 3.5 s empty; "Touch the door!" behind the bar in rooms 12 and 13; lock, castBots, pairwalk |
   Shared: speech cards off live danger df3418c8e and door words 46afd8456 (ENG-W5D); heights and night sky 36a81ecbe (ENG-LIGHT); the change of light c3918fa2f (REL-51: 200 to 300 ms, now about 100).
   REDS KNOWN: 12 tests of pieces no level lays (go with their code), stageQuality's time test on 5-9 (the model must learn rooms: no exception by name), realPlay.test 8 on 4-8's 300 px pit (number too strict),
   fallPrice.test on 5-5 (ruled: 5-5 = 'rest' named by hand, every other World 5 level exactly 'heart').
4. **FIRST NEXT WORK DAY, in this order**: (a) 0.10.20 if not yet out; (b) J7.1's reds; (c) 5-7: frame time (REL-51) and one harder place (DIRECT-57); (d) the lead plays 5-5 to 5-9 and 2-8 (its flags moved; promised to Matt) on one build,
   both shapes, then pictures to Matt; (e) full proof of B; (f) floorsee cured for 4-9 and put into CI; farSky.test.ts allows a gap only where a table stands; (g) seven old-level test files rewritten, unused pieces deleted;
   (h) 5-4's picture memory and its upright frame; the test link holds 440 files, the most its tool allows; (i) the finish camera puts the door's orchid behind the progress bar one second after the touch (every world);
   1-10's lair draws 561 pictures, limit 400: ask live main; 8-4 is dark from its first step (World 8's rebuild).

## Lanes (all on Opus 5.6)
DIRECT-55 session_01FhBbYMTA8EL4Qp4ya7AH7K DONE | DIRECT-56 session_01FhBbYKFw9T7FoCtTwYtyMt | DIRECT-57 session_01FhBbYNQ57hHgAAczi5PGfS | DIRECT-58 session_01FhBbYM5cpzCauXkxtV3aSX |
DIRECT-59 session_01FhBbYNLyLZzW9642tPiDG8 DONE | ENG-LIGHT session_01FhBbYNWETZhoKvYo8WhYSz | ENG-W5D session_01FhBbYN5E3qL8hAgHtpMXJk | ENG-W5JOIN session_01FhBbYKMaiB9cyUX73xcqaf |
REL-51 session_01FhBbYP7uJg1vyVtaQQLg1w DONE | REL-52 session_01FhBbYNkzDVWVCfHCwa76yD | resting: ENG-W5E session_01FhBbYNm2hMdC3ukXFvWg9s, ENG-SPIREFOOT session_01FhBbYMSTTVcW5aD5rKzJ3f, ENG-LAIRDRAW session_01FhBbYN2yci2JT6oPfummaC, ENG-STEPFOOT session_01FhBbYNLr9hCrjvymVezNSJ, ART-W5C session_01FhBbYMvA6MKTGtSy2XAWj8.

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
  `reference/handoffs/briefs-1222/HARDER.txt`; new 2:44 PM: THE LONGEST TIME AT ONE PLACE without getting on: kid 25 s, grown-up 15 s, else red. Worlds 3 and 4 are NOT reworked. He also expects releases today; usage 73% at 10:50 AM (65% at 9:15).
- CALLS OF THIS SIZE ARE THE LEAD'S (Matt 12-21 5:48 PM: "Hey, I'll let you decide things like this."): decide, tell him in one line.

## Waiting on Matt
- His "push" for 0.10.20 when it is called ready.
- "ready" for the first painting tap (at most $8.94 for both), his World 6 picks (https://claude.ai/artifact/E3Ha64rC2nVs6M8xRPLJBY), how World 5's difficulty and the swim feel, whether later World 5 falls should cost a life.
- PARKED: main still carries the pre-12-03 CLAUDE.md, laws hook and lead notes; the current ones ride in with a release, docs only, on his word.
- Test link EnK5hmtGubQeKhKEdgignb is still 1:53 PM 12-22's build.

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
