# Status (one page; rewritten, never appended). Lead: session_01FhBbYNaMzqjyr4Y3Ldjhke. Sun 12-20, updated 3:04 PM ET.

Rules: `reference/RULES.md`. CHECKED = the lead saw it himself; REPORTED = a helper said so. Every time here comes from `date`.
Sat 12-19 in full (0.10.15 shipped, 0.10.16 frozen, the W5 vote, every lane's entry): `reference/archive/status/2026-12-19.md`.
Thu 12-17 in full (freeze 4 of 0.10.14, 4-8's five engine jobs and DIRECT-48's merge, every lane's entry and ruling):
`reference/archive/status/2026-12-17.md`. Tue 12-15: `reference/archive/status/2026-12-15.md`. Fri 12-18: nothing ran (closed).

## Matt's rulings (standing)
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
- 0.10.15 (4-5 Together + 4-6 Mid-Dive): PR #92 MERGED by Matt 8:30 PM 12-19 (main da950469e, a merge commit, tree = 15964ab45).
  APK v0.10.15-60 on Releases (CHECKED; the first APK run 50565201513 failed on a Maven Central 429, its failed job re-run, attempt 2
  success): https://github.com/mshaffe1111/Sloths-Adventure-/releases. SITE LIVE (CHECKED 10:12 PM via the API; the live host is blocked
  from here): publish 50565201381 success 10:09 PM; gh-pages 210fe2c90 'Publish da95046'; pages build 50574021849 success (twin
  cancelled, as before); the published main script assets/index-DDco-Chj.js holds '0.10.15' and What's New 'Nets, knots and her wind'.
- World 3: 9 of 9 live. World 4: 6 of 9 live (4-1 0.10.12, 4-2 0.10.13, 4-3 + 4-4 0.10.14, 4-5 + 4-6 0.10.15).
- Matt's test link EnK5 (https://claude.ai/artifact/EnK5hmtGubQeKhKEdgignb) = 0.10.15 FREEZE 2 fdf87b203 (= what is now live).

## Lanes (Sun 12-20; the lead opens each every 30 minutes: lane looks trig_01G2cs9Eo4eUEtpE1JdH8csx :19, trig_01XoPJGQ3DoFQSUFXpZbPUud :49)
- ENG-SLITCUE session_01FhBbYLYXJtgJ9YhS9fChRT (engine, high): STARTED 1:48 PM. briefs-1219/eng-slitcue.txt: 4-5's tear has no
  on-screen cue (Matt, live). Base release-0.10.16, branch t-eng-slitcue. Budget 2 h, hard stop 2 h 45 (~4:35 PM). Ships WITH 0.10.16.
- ENG-SPIRE3 session_01FhBbYMA8wJbk4n4XDWiQuy (engine, high): STARTED 1:49 PM. briefs-1219/eng-spire3.txt (4-9: the level check's
  wall test for block 82; the look-down stutter; vine tops on creaking boughs, stills only). Base t-eng-spire2 6de38171b. Hard stop ~4:35.
- W5 RATERS round 4 GO 1:48 PM (directions + a 390x844 sketch per stage; the vote in the message; new rule: every wait place shown
  on screen and Dot says where; R2 adds its case for 5-4/5-5/5-7): R1 session_01FhBbYMUUFm3Ez9KcjqZgHi, R2 session_01FhBbYKpsHsMm1gcvPZyLcV,
  R3 session_01FhBbYJr8urSbm2RQRkY76j. Budget 1 h, hard stop 3:20 PM. Then the lead's mix and the sketches to Matt.
- DIRECT-47B session_01FhBbYL92wXHHJ4HqJ4mj9H: darkBots alone on edbc43824 (1:49 PM), hard stop 2:40 PM.
- ENG-FALLFRAME session_01FhBbYLXDwCv8TKTmcHYU8H: the faded bodies under a clip (A/B back to 1), then its bar. Hard stop ~4:05 PM.
- REL-48 session_01FhBbYKvCmKYgQhbm8kEEFt (release-0.10.16 7f1839c39, FREEZE afe3ef320, CI 31/31): IDLE until SLITCUE is accepted;
  then main's merge + SLITCUE, re-freeze, the full set once, my play, EnK5, the PR on Matt's word.
- Waiting: DIRECT-49B (after SPIRE3), the engine queue (Next 6).
- W5 VOTE: 5-1 Wonder Boy 8 (3/3) | 5-2 Kirby SSU 68 (3/3) | 5-3 Super Meat Boy 77 (3/3) | 5-4 Jungle Hunt 2 (2/3) | 5-5 Hollow Knight 88
  (2/3) | 5-6 Earthworm Jim 41 (3/3) | 5-7 Symphony of the Night 51 (2/3) | 5-8 SMB Wonder 100 (3/3) | 5-9 Ghosts 'n Goblins 6 (3/3).

## Next, in order (Sun 12-20)
0. FIRST: ENG-SLITCUE (briefs-1219/eng-slitcue.txt): 4-5's tear has no on-screen cue (Matt, live, 10:39 PM). Matt 11 PM: the fix ships WITH
   0.10.16 (REL-48 re-freezes with it, then the full set once). Start it before anything else; REL-48's merge of main waits for it.
1. DONE 10:12 PM: 0.10.15's site is live (above); Matt told.
2. 0.10.16: REL-48 (same session) merges da950469e into release-0.10.16 (tree unchanged, proven), pushes with no skip word; its
   Candidate run is the shipping CI; the test page from that head; MY PLAY of 4-8 to the exit; republish EnK5; the PR (not draft)
   with PR-BODY.md when Matt says push.
3. W5 round 4 GO to the three raters with the vote; then the lead's mix (reference/design/v2/w5-mix.md, the w4-mix.md shape) and the
   sketches to Matt, one question at a time.
4. ENG-SPIRE3 (4-9: the level check's wall test for block 82; the look-down stutter; vine tops on creaking boughs, stills first).
5. DIRECT-47B's darkBots alone on edbc43824; then 4-7 into the next release with FALLFRAME's work once its A/B is at 1.
6. Engine queue: the clear card's time (1:54 shown for a 2:26 run sideways, engine.ts:4268; and after rescues); the climb-down lesson
   firing where no way down (4-6 stump, 4-7 last floor; vinePair.ts wayDownTrunk); the goal lesson up at the shrine and in the sail;
   a card's comeback (way.4-7); 4-7's start profile (550/517 ms at x 203); ENG-DRAW59; touch-input castBots; then DIRECT-49B.
CARRIED: child N s26 bot late start; 4-2 updraft-top HUD overlap; netting frames art repack; 4-2 tapped wind-line drop; Dot over
"Touch the door!" (4-8); only the last hint due in a frame is said; old 4-9 mist band hard ends; the knot stall near x7400.

## Scoreboard (levels live / hours per level / dollars per level)
- World 3: 9 of 9 live. World 4: 4-1 (0.10.12), 4-2 (0.10.13) live 12-15.
- Session costs seen this morning at archive (whole sessions, REPORTED by the platform): REL-42 $45.93, ENG-ROUTE $48.77, DIRECT-41 $58.16,
  ENG-W4 $34.76, DIRECT-39 $104.90, ENG-45A $53.08 so far. Hours and dollars per level for 4-1/4-2: to be written up with 4-3/4-4.

## Lane log (today)
- 1:46 PM: START (Matt 1:45 PM: "All right, let's start up for today."). Drill done: RULES.md and STATUS.md read; no notifications queued; no lane running; no lane-look tasks. Yesterday's STATUS saved to reference/archive/status/2026-12-19.md. Order: ENG-SLITCUE first (Matt's ruling: with 0.10.16), W5 round 4, ENG-SPIRE3, DIRECT-47B darkBots, ENG-FALLFRAME's clip draw.
- 1:49 PM: STARTED ENG-SLITCUE (1:48) and ENG-SPIRE3 (1:49); W5 round 4 GO (1:48); DIRECT-47B darkBots and ENG-FALLFRAME's clip draw resumed (1:49); lane-look tasks re-made (:19, :49).
- 1:56 PM: ENG-SLITCUE routing ACCEPTED (one 'help' row out through h.say; on every help setting with stories on; with stories off the hold mark alone must show the place, a still asked; 2 s then no sooner than 12 s, none once n8 unrolls). W5 R3 round 4 DONE 1:54 (t-w5-rater-3 78c7e713e): directions all nine, nine sketches LOOKED AT by the lead. One mark for every wait: a dew ring on bare bark. Rough spots for the mix: 5-5's trail mark (circle + up arrow) reads as the male sign, redraw; 5-9's webs part at a walk (body through silk) bends 'no silk touched', rule it; 5-7 lacks the dangling feet (named).
- 1:58 PM: W5 R2 round 4 DONE 1:55 (t-w5-rater-2 65a37b0af): directions all nine + its three lost cases; nine sketches LOOKED AT by the lead (carvings drawn; its 5-5 mark, 'M.' in a circle + an arrow, reads right: use it over R3's). For the mix: today's w5Kit.ts rules contradict the round 3 agreements (SIT counts stillness anywhere, the silk swing vine, cakes eaten, the tray punched); w5Kit is also read by gen2 World 5 and predators/world2,3,5-8, so the kit rebuild is an engine job that proves every world that reads it. Dot is drawn blue in R2's sketches, red in R3's: match the game before Matt sees them.
- 2:03 PM: W5 R1 round 4 DONE 1:59 (t-w5-rater-1 d9eaf1c80): all nine, nine sketches LOOKED AT (on the game's controls; the set for Matt). All three raters done; idle. The lead's MIX written: reference/design/v2/w5-mix.md (12 rulings: no silk touched, sweet air only, REST MARK + WRONG-WAIT HELP (the mark on every setting, words by setting), Pokey never eats, w5Kit's four old rules retire and every reader is proved, light, carvings, doily the only silk that costs (R3's parting webs OUT), Normal 41-50, shared pieces first). Matt's page 'World 5 sketches' (artifact 64bce568-1408-47be-997f-7229e724106a, https://claude.ai/artifact/DSVcz2u4rHK4YcYCZarfhB): R1's nine + R2's three lost cases + the lead's view (keep the vote). Next: Matt's one question.
- 2:08 PM: ENG-FALLFRAME A/B checkpoint (204938479): drawing whole copies did not close the A/B (2/3, single device-px columns at fixed x: renderer rounding where a draw is cut); 'low' with NO column cut gives the A/B 0/0. RULED (A): 'low', no cut; revert 9e93c94aa, fallsCrop GREEN, final bar. 4-42 drawImageScreens 7.46 of 7.5: 3 runs reported, any run at or over 7.5 is a fail (the limit untouched); the 0.04 margin goes on the engine queue (won back in 4-42's draws). Bodies 11.9/40.9 base vs 7.6/29.2 (A) upright, REPORTED.
- 2:18 PM: LANE LOOK. ENG-SLITCUE checkpoint 1 (code 7ae59b41e, evidence 6a1bc424a): toys 4/9 RED on base, 14/14 GREEN; the line on the card at 2.17-2.23 s (Normal/Easy, both shapes); n8 free 4.0-4.1 s Normal, 2.7 s Easy. The lead LOOKED AT 8 stills (base vs head): Dot at the tear, the mark under the hold place, the camera eased over. ACCEPTED. Ruled: the stale 'Not there!' card comes down when n8 frees (engine.ts hook ~3 lines, toy RED/GREEN, b-place stills re-taken); the line is ONCE a stage (Matt 10-29, REPEAT.plain 1: the engine's 12 s repeat taken out); the camera eases back when he moves; the stories-off still still owed. FALLFRAME: (A) done on t-eng-fallframe 903a777ac, final bar running. SPIRE3: no push yet; its log shows a landing widened in the level check: asked for before/after, a toy that it is no wider than the game's own landing, and every stage's dump unchanged but 4-9's 82, else take it out. DIRECT-47B: darkBots alone running (no new commit; hard stop 2:40). No Candidate run today (CHECKED: Actions list).
- 2:38 PM: DIRECT-47B FINAL (t-direct-47 dffe280bb, code edbc43824): darkBots alone 42/42 EXIT 0, every ok and counts line IDENTICAL to ENG-BOTS1 job6 (CHECKED by the lead: diff of the two logs). 4-7's level bar is met; it ships only after its four engine faults (the climb-down lesson at one-way vines, the goal lesson at the shrine, the clear card's time 2:17/1:54 for 146 s, way.4-7's comeback). STARTED ENG-47FIX session_01FhBbYJssbfgKHkSxYhq24v (engine, high; briefs-1220/eng-47fix.txt; base edbc43824; t-eng-47fix; hard stop ~5:25 PM). ARCHIVED (done): DIRECT-47B ($21.81 session cost), W5 R1 ($12.20), W5 R3 ($8.78); R2 kept until Matt answers.
- 2:41 PM: ENG-SLITCUE reported DONE at 7ae59b41e (report 984baf347; lock 102/102, castBots 4-5 1-40 both 40/40 identical to base, drawcheck 4-5 PASS, 576/576 touched tests, tsc, clean cherry-pick: REPORTED) but it crossed the lead's 2:22 rulings: SENT BACK to do them (the card down when n8 frees via engine.ts, once a stage with the 12 s repeat removed, the camera ease-back trace, the stories-off still) and re-run what they touch. Its job 3 table: 4-5's net knots (2640, 14340, 15364, 16388), timed knots (10520, 11720) and the tangle (12960) have the same fault (a cell off, nothing said); 4-9's ground knots and 4-3's fronds next. RULED: not in 0.10.16; NEXT ENGINE JOB ENG-WAITHELP (one wrong-wait help for every World 4 wait piece in that table).
- 2:49 PM: ENG-FALLFRAME FINAL (t-eng-fallframe c95760355, code 903a777ac): ruling (A) test-first; drawcheck FULL 50/50 PASS, uncut A/B 194 spots over-1 0; 4-42 7.46/7.22 three runs, unmoving; lock 102/102; castBots 4-5 1-12 identical (REPORTED). The lead LOOKED AT the 4-5 fall-foot stills (base vs head): the same look. ACCEPTED; rides 0.10.17 with 4-7. ARCHIVED ($20.05). ENG-47FIX checkpoint 1: job 3 is NOT an engine fault: the card counts its time up over 1.45 s and DIRECT-47B's stills were mid-count; the lead LOOKED AT the final card: TIME 2:26 (CHECKED). Job 1's rule accepted to try (way down only where the foot's floor reaches further along travel), with a column for places that lose the lesson but still reach something. ENG-PERF47 brief written (4-7's 450-567 ms first-second gap vs 120 ms; 4-42's 7.46 margin to 7.2 or less).
- 2:50 PM: LANE LOOK. STARTED ENG-PERF47 session_01FhBbYMEvBUHgFSHcvuBs8u (engine, high; briefs-1220/eng-perf47.txt; base = t-direct-47 edbc43824 merged with 903a777ac; t-eng-perf47; hard stop ~5:35 PM). SLITCUE: 3a6b44868 (2:43) does the once-a-stage and the card-down rulings; the re-run pending. 47FIX: b0c017588 (job 3 evidence; the lead looked at the final card). SPIRE3: NOTHING PUSHED in an hour: told to push now and report each job's state.
- 2:51 PM: ENG-SPIRE3 job 1 checkpoint (t-eng-spire3 c49c86aea, code e9b4ddccb): airPath.ts flood per take-off where a wall stands near; toy RED/GREEN; 4-9 lc82 unreachable. lcdump: 125 builds' reached ids change, errors 0; other stages lose sealed pockets (5-6, 9-1..9-8, 10-x: a dip under a flush plank credited by drops THROUGH the plank; 3-1 Easy a ledge under a continuous floor, uncertain). Lock 101/102: 9-3 L1 find #117 moves out of a sealed pocket (x 10656 -> 2278). RULED (a) LAND IF TRUE: real-engine toy that each pocket kind is sealed; 3-1 Easy settled in the real engine (if reachable, the check is made to include it); the LAND_HALF before/after; the dump timed alone; 9-3's find stills old/new and id unchanged; maxGapUsed named. Lands with 4-9's release.
- 2:56 PM: ENG-PERF47 job 1 (b63370f05): 4-7's 400-567 ms 'start gap' is the test bot's own FirstTimerRun build (route check 320 ms), not the game: no bot, largest 50 ms in the first 5 s (REPORTED, its CPU profile pushed). RULED: fix the harness by moving the bot's build out of play (never by skipping frames in PB_GAPS); chase the 83 ms game gap at x 1497 (moss ride) if it repeats in 2 of 3 no-bot runs. ENG-SPIRE3: the landing ACCEPTED (AIR_LAND = the engine's own onFloor numbers, Normal's; toy 3); job 2(a) rock band max 120/97/128 -> 30/24/32 ms (REPORTED); 2(b) zoom-in spike only under gpuprof's readback: 20 min cap, a plain-run frame log decides.
- 2:59 PM: ENG-SLITCUE FINAL (t-eng-slitcue 8ea030537, code 3a6b44868): the four 2:22 rulings done; toys 16/16, line at 2.13-2.23 s, lock 102/102, castBots 4-5 identical to base, drawcheck PASS, 578/578, clean cherry-pick (REPORTED). The lead LOOKED AT the new stills: hold place has no card and n8 down; stories off shows the mark and Dot, no card. ACCEPTED; ARCHIVED ($15.35). REL-48 GO 3:03 PM: merge main da950469e, lift 78d5e4a57/7ae59b41e/3a6b44868, re-freeze (Candidate runs on the freeze), the full set + 4-5 checks, the test page built; hard stop ~6:20 PM. ENG-WAITHELP brief written (net and timed knots, the tangle, ground knots, fronds; buds and mist left).
- 3:01 PM: ENG-WAITHELP STARTED (session_01FhBbYLTKXWtp5ce88HKrd7, base t-eng-slitcue 3a6b44868, branch t-eng-waithelp; hard stop ~5:45 PM). Five lanes: REL-48, ENG-47FIX, ENG-PERF47, ENG-SPIRE3, ENG-WAITHELP. World 5: waiting on Matt's one question.
- 3:02 PM: REL-48 checkpoint (REPORTED): merge 3838f5a26 of main da950469e; its tree equals 7f1839c39's. SLITCUE lifted clean (ad0936804; src equals 3a6b44868). FREEZE 2 311950c38; Candidate 50673011713. The lead added a What's New line, "In Together, a mark shows me where to hang still by the tear.", and set the date to 12-20. So FREEZE 3 is next and the full set runs on FREEZE 3. Run 50673011713 is left to finish as a spare read.
- 3:04 PM: ENG-WAITHELP start line came in (base 3a6b44868; branch pushed). ENG-SPIRE3 head bd8ff0667. 2(a) rock band: max 120/97/128 down to 30/24/32 ms (REPORTED). The lead LOOKED AT the widest-look stills: no seam, the same look. The upright pair is two different moments, so a same-moment pair was asked for. ACCEPTED pending drawcheck FULL; the +10% p50 is accepted if drawcheck passes. 2(b): the sideways zoom-back spike of 96-119 ms shows on base and head in a plain run, so it is a real fault for 4-9. 30 more min to bisect it layer by layer; otherwise it becomes its own lane with 4-9. Job 3 creak table ACCEPTED. The lead LOOKED AT both sheets: Dot teaches the creak as a safe drop to the roots (165 px), so it does not count as fragile.
