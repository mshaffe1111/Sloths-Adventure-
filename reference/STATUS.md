# Status (one page; rewritten, never appended). Lead: session_01FhBbYNaMzqjyr4Y3Ldjhke. Mon 12-21, updated 3:04 PM ET.

Rules: `reference/RULES.md`. CHECKED = the lead saw it himself; REPORTED = a helper said so. Every time here comes from `date`.
Sun 12-20 in full (0.10.16 shipped, World 5 picked and planned, every lane's entry): `reference/archive/status/2026-12-20.md`.
Sat 12-19 in full (0.10.15 shipped, 0.10.16 frozen, the W5 vote, every lane's entry): `reference/archive/status/2026-12-19.md`.
Thu 12-17 in full (freeze 4 of 0.10.14, 4-8's five engine jobs and DIRECT-48's merge, every lane's entry and ruling):
`reference/archive/status/2026-12-17.md`. Tue 12-15: `reference/archive/status/2026-12-15.md`. Fri 12-18: nothing ran (closed).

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
- 0.10.16 (4-8 Her Cliff, Floor by Floor): PR #93 MERGED by Matt 8:22 PM 12-20 (main c5c433d56). APK v0.10.16-61 on Releases (CHECKED).
  SITE LIVE (CHECKED 9:46 PM via the API): publish 50707050720 attempt 1 failed on a runner apt 403, the lead re-ran the failed jobs,
  attempt 2 success; gh-pages ec84c5f49 'Publish c5c433d'; pages build 50716210619 success (twin cancelled); live script
  assets/index-B1fApPWb.js holds '0.10.16'. Matt saw 0.10.16 on his phone (Mon 12-21 2:47 PM). EnK5 not yet rebuilt from main (Next, step 1).
- 0.10.15 (4-5 Together + 4-6 Mid-Dive): PR #92 MERGED by Matt 8:30 PM 12-19 (main da950469e, a merge commit, tree = 15964ab45).
  APK v0.10.15-60 on Releases (CHECKED; the first APK run 50565201513 failed on a Maven Central 429, its failed job re-run, attempt 2
  success): https://github.com/mshaffe1111/Sloths-Adventure-/releases. SITE LIVE (CHECKED 10:12 PM via the API; the live host is blocked
  from here): publish 50565201381 success 10:09 PM; gh-pages 210fe2c90 'Publish da95046'; pages build 50574021849 success (twin
  cancelled, as before); the published main script assets/index-DDco-Chj.js holds '0.10.15' and What's New 'Nets, knots and her wind'.
- World 3: 9 of 9 live. World 4: 7 of 9 live (4-1 0.10.12, 4-2 0.10.13, 4-3 + 4-4 0.10.14, 4-5 + 4-6 0.10.15, 4-8 0.10.16).
- Matt's test link EnK5 (https://claude.ai/artifact/EnK5hmtGubQeKhKEdgignb) = 0.10.16 FREEZE 2 311950c38 (republished ~4:03 PM,
  version 1797800582-5f59; the lead played 4-8 upright to the shrine 139.2 s, 0 hits, and 4-5's tear line at 2.2 s, both CHECKED).

## Lanes (Mon 12-21; Matt 2:48 PM: "Start now")
SUPERSEDED 3:04 PM: NONE OF THESE RAN under this session. Matt ruled the lead is session_01FhBbYN8wYBCXvN3ZxMVwY8 ("Session start");
its live STATUS is origin/claude/practical-hopper-ddpvwh:reference/STATUS.md. The list below is this session's unused plan.
Briefs: reference/handoffs/briefs-1221/. About five working lanes (NORMAL PACE).
- ENG-DANGERB (engine, high): Dot's danger watch back to base's read (ruling B), castBots 5-9/6-5/8-6/8-9 = base, then 22 stages. Base
  t-eng-midplay 91fe812a6.
- ENG-LOADFAST (engine, high): 1-1 Easy load 1.28x vs the 1.25 line on AIRFAST2's head; checkpoint 1 = measure and cost 3 ways, wait for GO.
- REL-49 (release, xhigh): 0.10.17 = 4-7 + FALLFRAME, PERF47, SOILSEAM (line A ef891f607), 47FIX 4dc420844, DRAW59 line f984986d1
  (WAITHELP, W4MID). MIDPLAY joins only after DANGERB. No PR until Matt says "push".
- ENG-W5SOFT (engine, xhigh): World 5's rule as a new piece (soft ground, the droop on his face, the seat held until he wiggles; Easy
  stands after 2 s). The old 5-x stages stay live and unchanged until each is replaced.
- ENG-W5PROPS (engine, high): 5-1's stand-to-find, set table + card, polite trolley, firefly.
- WAITING: ENG-CAST45 (the other 23 stages on DANGERB's head, after its step 1); ENG-LAIRDRAW (DRAW59's list); DIRECT-49B after LOADFAST.
- Accepted for 0.10.17 (in REL-49): 4-7 edbc43824 + FALLFRAME 903a777ac, 47FIX 4dc420844, PERF47 b9b8e3103, WAITHELP ef5b7fc68, W4MID
  2ea813937, SOILSEAM 7bc5507ad, DRAW59 f984986d1. For 4-9's release: SPIRE3 1234a6a7a, AIRFAST 92710970b/d67b2f5e0, ZOOMFLUSH 147af56ec,
  AIRFAST2 d9cf32de4 (final faeddbb30); OPEN: LOADFAST, darkBots.test, the CI shard.

## Next, in order (Mon 12-21)
1. The lead: rebuild Matt's test link EnK5 from main c5c433d56 (0.10.16 live) and play it first.
2. Start the five lanes above; lane looks at :19 and :49.
3. Art for World 5's first pieces (the lead, Hugging Face) once W5SOFT and W5PROPS list what they need.
4. The words for 5-1 (Dot, the first tree, the place card, the finds' hints) before 5-1's level brief.
5. 0.10.17's What's New and 4-7's words when REL-49 sends them; then Matt's "push".
6. Engine queue, unchanged: touch-input castBots; 4-9's story plate decode on the main thread; the climb-down lesson; 4-5's first net knot
   upright (Dot half off-screen); 4-7 upright exit words under Dot; soil seams w5/w6/w7/w10; soilseam.cjs RED 1; the danger watch's
   reach (a design job after DANGERB).
CARRIED: 8-9 Normal and 4-9 unbeaten by every bot tier (0/40 on base); 10-2 child N 0/40 on base; child N s26 bot late start; 4-2 updraft-top
HUD overlap; netting frames art repack; 4-2 tapped wind-line drop; Dot over "Touch the door!" (4-8); only the last hint due in a frame is
said; old 4-9 mist band hard ends; the knot stall near x7400.

## Scoreboard (levels live / hours per level / dollars per level)
- World 3: 9 of 9 live. World 4: 4-1 (0.10.12), 4-2 (0.10.13) live 12-15.
- Session costs seen this morning at archive (whole sessions, REPORTED by the platform): REL-42 $45.93, ENG-ROUTE $48.77, DIRECT-41 $58.16,
  ENG-W4 $34.76, DIRECT-39 $104.90, ENG-45A $53.08 so far. Hours and dollars per level for 4-1/4-2: to be written up with 4-3/4-4.

## Lane log (today)
- 2:47 PM: MATT confirmed 0.10.16 on his phone (the live check the lead could not make from here).
- 2:48 PM: START (Matt: "Start now"). Drill done: RULES.md and STATUS.md read; no lane running; no lane-look tasks. Yesterday's STATUS saved to reference/archive/status/2026-12-20.md.
- 2:56 PM: Briefs written for DANGERB, LOADFAST, REL-49, W5SOFT, W5PROPS (briefs-1221/). Merge trials for 0.10.17 run by the lead (REL-49's FACTS).
- 2:58 PM: created DANGERB, LOADFAST, W5SOFT, W5PROPS (REL-49 refused by the model gate: no role tag). Then a peer lead, session_01FhBbYN8wYBCXvN3ZxMVwY8 ("Session start", Matt's "Lets start" at 2:02 PM, lead since 2:10), reported it already runs seven lanes on the same jobs (REL-49 release-0.10.17, MIDPLAY-B, MIDCAST-B, LOADFAST t-eng-loadfast, W5A t-eng-w5base, ART-W5SLEEPY, ART-W5PROPS). CHECKED with list_sessions and ls-remote.
- 2:59 PM: this session's four lanes INTERRUPTED before any push (ls-remote: no t-eng-dangerb, t-eng-w5soft, t-eng-w5props; t-eng-loadfast still the peer's 66fe067b4).
- 3:03 PM: MATT RULED (AskUserQuestion here): "Session start leads". The peer told. This session stops.
- 3:04 PM: the four archived (no push, about 98k tokens each spent reading). No scheduled task of this session is enabled. This session holds no lane.
