# Status (one page; rewritten, never appended). Lead: session_01FhBbYNaMzqjyr4Y3Ldjhke. Sun 12-20, updated 1:46 PM ET.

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

## Where every line stands (end of Sat 12-19, every lane STOPPED by 9:20 PM; lane-look scheduled tasks deleted)
- REL-48, 0.10.16 = 4-8 Her Cliff, Floor by Floor + ENG-DOTQ + ENG-BOTS1 jobs 1-5 + ENG-CARDLIFE jobs 1, 3 + ENG-47DRAW jobs 1, 4:
  FREEZE afe3ef320, CI 50563798450 31/31 (CHECKED), the full local set green (REPORTED), report head 7f1839c39. Session
  session_01FhBbYKvCmKYgQhbm8kEEFt. Next steps: its REPORT top and FREEZE.md.
- DIRECT-47B (4-7 Off the Edge), t-direct-47 284935fbd, CODE HEAD edbc43824 (BOTS1 job 7 in): castBots 4-7 1-40 both, fake and touch,
  every tier 40/40, 0 rescues; lock 101/102 only 4-7. NOT DONE: darkBots alone on edbc43824 (~30 min). session_01FhBbYL92wXHHJ4HqJ4mj9H.
- W5 RATERS: rounds 1-3 DONE, vote counted (below, lane log 8:45 PM). Round 4 (directions + one sketch per stage, 390x844) on my go.
  R1 session_01FhBbYMUUFm3Ez9KcjqZgHi (t-w5-rater-1 41b37be3d), R2 session_01FhBbYKpsHsMm1gcvPZyLcV (727eb5d12),
  R3 session_01FhBbYJr8urSbm2RQRkY76j (434430f1b). Brief briefs-1219/w5-raters.txt (now with [skip ci]).
  VOTE: 5-1 Wonder Boy 8 (3/3) | 5-2 Kirby SSU 68 (3/3) | 5-3 Super Meat Boy 77 (3/3) | 5-4 Jungle Hunt 2 (2/3) | 5-5 Hollow Knight 88,
  pouch after (2/3) | 5-6 Earthworm Jim 41 (3/3) | 5-7 Symphony of the Night 51 (2/3) | 5-8 SMB Wonder 100 (3/3) | 5-9 Ghosts 'n
  Goblins 6 (3/3). Caveat: R3 saw R1's round 3 before voting (said so); Matt sees both sides of 5-4/5-5/5-7 with the sketches.
- ENG-FALLFRAME t-eng-fallframe c601bbb2f, code 5298df281: job 1 (net tiles at device scale) DONE; job 2 (b) 'low' bodies HELD: the
  uncut A/B is largest 2/3 at 4-5's falls (bar 1). Next: the faded bodies drawn from the whole picture under a clip. Nothing of it in a
  release until the A/B is at 1. session_01FhBbYLXDwCv8TKTmcHYU8H.
- ENG-SPIRE2 FINAL t-eng-spire2 6de38171b, code 54d798ad7 (accepted). ENG-BOTS1 FINAL 3b7f4665b (job 7 718e5fec8 + 1a52cfe88).
  ENG-CARDLIFE FINAL a79c486fb (jobs 1+3 39c14ac83 in 0.10.16; job 4 code 5a1648f77 for DIRECT-49B).
- ENG-SPIRE3: brief written (briefs-1219/eng-spire3.txt), NOT started.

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
