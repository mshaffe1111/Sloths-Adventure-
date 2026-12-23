# Status (one page; rewritten, never appended). Lead: session_01FhBbYN8wYBCXvN3ZxMVwY8. Tue 12-22, rewritten 7:58 PM ET, last line added 10:08 PM.

Rules: `reference/RULES.md`. CHECKED = the lead saw it himself; REPORTED = a helper said so. Every time here comes from `date`.
The lead's branch is `claude/practical-hopper-ddpvwh` (this session can push only there). Helpers read RULES.md, the cards and the methods from
`ccr-30301e37-pzupmq` (5c0951528). Monday in full: `reference/archive/status/2026-12-21-to-1041pm.md`. Earlier days in the same folder.

## START HERE (written 7:58 PM ET, Tue 12-22)
Matt 5:39 PM: "Why did we stop .. have 10 percent left". 5:56 PM, on the live 4-9, with three stills: "4-9 is just thrown together. This is just AI alop. Dont know where to climb...
Bridges that atltent drawn right. Even the final stage door looks bad. Unexceptionable dont ever half ass a level like this again". 5:57 PM: "going forward, I expect higher quality. So I hope when I
play the 1.1 through 1.4, they are much better than this, or we're going to have some big issues." (read as 5-1 to 5-4). The lead had passed 4-9 and all four: the faults were in the lead's own stills.
**NEW BAR (lead, 6:00 PM): no level goes out until the lead has judged full-size stills of the whole play, one every 3 seconds, both shapes, AND Matt has seen pictures of it.**
1. **LIVE**: 0.10.18 (4-9) since 4:17 PM. **0.10.19 (5-1 to 5-4) MERGED by Matt 5:41 PM**, PR #96, main 88d80496dd59e30cd42f8ec00318cedcddba80fa; APK v0.10.19-64 on Releases; Publish run 51189090251 green,
   gh-pages d331f0a3b5 = 88d8049, live on the web since 6:43 PM (CHECKED). Matt was asked several times whether to stop it and did not answer, so it went out as merged, without the cures below.
2. **THE CURES, for 0.10.20** (cut on main 88d80496d; nothing joined yet; "ACCEPTED" = the lead opened the stills):
   - **11:08 PM. HARD STOP: all lanes pushed and stopped by 1:45 AM, nothing starts again until Matt says so** (Matt 10:54 PM: "Of we don't run out at 2am. Lets stop and i will start it back up tomorrow").
     0.10.20's HEAD 07696ff4e86de3efa0c36e09039b9a7809a665ae: + 5-2's armchair b43dfa2ae (lead played 5-2 on it, both shapes, CHECKED) + World 5's flag glow without the dark hole (stills opened, ACCEPTED). Being picked: ENG-W5E e2f01183a27e82c5639c5b1e9c963613d6713ea3 (5-4 about 4 ms a frame less, 0 px differ, REPORTED). HOLDS THE FREEZE: 5-2's ground at x 14137 to 14389 (floorsee red, new since live, ENG-W5D); 4-9 upright (ENG-SPIREFOOT, may be left open). Tests 412 of 461 ended, 410 green; gen2/game.test.ts and gen2/darkBots.test.ts over 8 minutes, to run alone. The lead decides at 12:30 AM what goes in.
     RELEASE B on J7 50bc1c35a302302ac1b4ca1afa02194c9959b901 (t-eng-w5join; lock: 5-5 to 5-9 move, plus Dot at the 2nd put-back in 5-1 to 5-4 and 5-2's note gone for a heart and two petals, both accepted). J7.1 joins at 1:00 AM what the levels have pushed.
     THE FIVE LEVELS ARE NOT GOOD ENOUGH, lists opened by the lead: 5-5 994251e23 (orchid and steam do not read, trunk in the air, crux leapt blind, door on a log); 5-6 6db438a8c (the flower can be skipped, table without legs, bough held by nothing; TWO pours now); 5-7 e248c4f8c (floating logs, nothing grows from the tree: one storey first, the lead says yes, then the rest; ENG-LIGHT cures the forest floor behind him at every height); 5-8 62cd70a39 (never hard, waits to 16 s, door on the edge: THE WAVE, Normal's own number 20%); 5-9 3730e15b8 (the climb hidden, card over a door, cut earth, doors: next lit, done shut and marked, not yet dark).
     REL-51: the long frames are big sheets unpacked in the frame that draws them (flicker-anim, w5-props, props-atlas), under memory pressure; t-eng-longframes, not for 0.10.20.
   - **10:55 PM. MATT (10:52 PM): "Lets get all tokens used only at 94"** (resets 2:00 AM). WOKEN on briefs-1222/LOOK-AGAIN-5x.txt: DIRECT-55, 56, 57, 58, 59 (each plays its level on the built page, worst five faults with stills, cures, plays again); ENG-W5JOIN makes J7 (0.10.20's head + 5-5 to 5-9, aim 11:35); REL-51 on the long single frames of 5-1 and 5-2 (not for 0.10.20). 0.10.20 comes first if the allowance runs short.
     5-2's armchair: the crouch squashed its wooden frame and left Pokey floating; ENG-W5D makes the frame stiff, being proven. Holds the freeze.
   - **10:27 PM. HEAD NOW b55860112d5d4a2d44584588e85be481201fef40** (M2 + the mossy pillars 893164eb2 + two descriptions + What's New's last line "5-1 and 5-2 run smoother."). The lead played 4-9 on 893164eb2, both shapes: door, 0 hearts, pillars ACCEPTED (CHECKED); pictures of all five levels sent to Matt.
     TRUE FRAME TIMES (REL-52, quality and size held on every frame; tools/perf/pairwalk.mjs is THE walk for every lane; REPORTED), middle, live > new, and new against 4-3: 5-1 up 23.5 > 22.6 (1.27x), side 25.6 > 24.9 (1.17x); 5-2 up 22.1 > 20.9 (1.15x), side 24.3 > 24.0 (1.11x); 5-3 up 21.4 > 22.0 (1.22x), side 22.6 > 23.9 (1.11x); 5-4 up 24.5 > 25.2 (1.52x), side 25.3 > 27.5 (1.29x); 4-9 up 15.3 > 24.9 (1.46x), side 14.2 > 17.7 (0.80x). Over 33 ms, 4-9 up: live 1.1%, new 10.5%, 4-3 3.1%.
     TWO 45-MINUTE TRIES, no change to the picture: ENG-W5E on 5-4, ENG-SPIREFOOT on 4-9 upright. If not safe in time: written in the PR as open. Matt has been told the numbers.
     HOLDS THE FREEZE: those two, 5-2's floorsee red (ENG-W5D), REL-52's 85 ms repeat, its 461 test files and checks on the head. ENG-LIGHT rests (397a2ff4b, no game code).
   - **10:08 PM. THE LEAD PLAYED M2 (81731f7e2) ON THE PAGE, all five levels, both shapes, every sheet opened (CHECKED)**: 4-9 194 s 0 hearts; 5-1 172 s 0; 5-2 161 s 2; 5-3 146 s 2; 5-4 207 s (kid 3) and 183 s (adult 3) 2; doors reached, 0 lives lost. 5-1 to 5-4 pass.
     SENT BACK, one picture: 4-9's pale grey pillars (src/assets/w4-49/buttress.webp) look pasted on; ENG-SPIREFOOT redraws them mossy, same parts, no code; REL-52 then cherry-picks and runs what a picture can move.
     5-4's "pass false" = one rescue by the OLD test player at the first vine tree (x 2,417). CHECKED by hand: from the upper half of the vine every jump right lands on the bank; the cured player (t-eng-w5join tools/inspect) passes 4 of 4. The two falls near the end (x 16,000 to 16,500) are two ledges needing a double jump, a flag at their foot, a heart each: the crux, fair.
   - **ALL OF TONIGHT'S FRAME TIMES ARE STRUCK (10:05 PM, ENG-LIGHT and ENG-W5D, REPORTED)**: the game lowers its own picture quality when slow and the runs did not hold it, so 0.975, 0.979, 1.195, 1.147, 1.79, 1.35, 22.7 vs 29.0 ms, 5-3's 0.94 and 0.92 prove nothing (4-9's turning figures: asked). REL-52 alone times now: live / M2 / 4-3 in turns, quality held, sizes kept. "World 5 runs smoother." stays in What's New only if that shows it.
   - LOCK on M2 (REL-52, CHECKED by it): 99 of 102 unchanged; 4-9, 5-4, and 5-3 (only `ownCrumbs` on 20 cookies, a drawing mark; accepted by the lead). roadmapcheck waits for CI's full clone. OPEN, holds the release: floorsee red on 5-2, upright, x 20910 to 20934 y 896 (ENG-W5D finds out whose).
   - **9:36 PM. 4-9 DONE: TAKE aac81adbc6ee79581d049d29a62e3939037aa78f** (looks CHECKED again; REPORTED: frames over 50 ms upright 4.0 / 7.4% beside 4-3's 4.8 / 8.0%, sideways 1.5% beside 10.1%; 877 tests, 35 plants, drawcheck, generality; left to the join: paintcheck, clipcheck, build). The "HELD" below is over.
   - **Matt 9:38 PM: "At 93 can prob use another agent"** (93% of the week used; it resets 2:00 AM ET). So the join starts now, not after the last lane: REL-52, brief reference/handoffs/briefs-1222/rel-52.txt, branch release-0.10.20. REL-52 = session_01FhBbYNkzDVWVCfHCwa76yD. **M1 = a08ebd98e6fa8b30d130cfa2034a57e76a027e50** (9:44 PM: f0c7c1936 + aac81adbc + 5881719cb + 2e2493dc2; tsc clean, REPORTED); the lead is playing it, both shapes. M2 = M1 + ENG-STEPFOOT's soft rock **5109c5df7a6bb2037b5a0097d86d08414afe9501** (band ACCEPTED 9:48 PM, CHECKED; other worlds 0 px differ, 82 files, drawcheck, lock 0 of 102: REPORTED). **M2 = 81731f7e22eff4da755b974d665c3509d80e12ef** (tsc clean, words in; REPORTED): the lead plays it from 9:49 PM, REL-52 runs B, C, D on it. Freeze only after the lead has played it; PR only on his "push".
   - **5-2's whole walk ACCEPTED (CHECKED, 2e2493dc2). 5-4: NOBODY TAKES b8743eed1**: it stands on 42186957e, older than live main, and would undo release files (paintcheck.known.json +180, whatsNew, package.json, curate). **TAKE f0c7c1936af189a595b405e5384be6ddd3c9670f** = main + ENG-LIGHT to 6e4744773 + 5-4 (CHECKED against main: 39 files, none of the release's; by hash, never the tip). Its checks run now. On b8743eed1's code, REPORTED: 1,247 tests, lock 16 layouts only 5-4's platforms, drawcheck 6.62 of 7.5, paintcheck, build all pass.
   - JOIN MAP (merge-tree, CHECKED): aac81adbc merges clean with 382bafe3b and with 956ac7184; 6e4744773 clean with 382bafe3b; f0c7c1936 clean with 382bafe3b and 956ac7184, engine.ts alone clashes with aac81adbc (ENG-W5E writes how it resolves).
   - 4-9, ENG-SPIREFOOT (session_01FhBbYMSTTVcW5aD5rKzJ3f, t-eng-spirefoot 9c0cb181a8): WHOLE LEVEL ACCEPTED 7:58 PM on full plays and the last walk, both shapes (CHECKED). Logs read by the lead: bots 12 of 12 in every row, 0 hits (it is gentle; World 4 is not reworked for difficulty); drawcheck PASS; frame p95 0.93x upright, 0.76x sideways of 4-3 in pass 2.
     Hash f5a69727247d08ccac86b5f1ee4392b55c53aec6 (game code 9c0cb181a). Platforms: 7 ring starts are 70 px longer to the left at a ladder's top, 11 ends run on inside walls he cannot reach; no gap, jump, ladder or timer changed (REPORTED field by field). Tests 877 pass (REPORTED).
     OPEN, THE ONE THING HOLDING IT: while the tower turns, 35% of frames upright and 13% sideways are over 50 ms on the test computer, against 1% and 0.1% on the live 4-9. The standard walk hid it (first stretch only). Lead's ruling 8:21 PM: not back to eight courses, not as it stands; lay the wall once straight on the frame, one shade over wall and pieces. Goal: 4-3's own share, measured at nine places too. 75 minutes. Nobody has timed it on a phone.
     It holds none of ENG-LIGHT's commits (REPORTED).
   - 5-3, ENG-W5D (session_01FhBbYN5E3qL8hAgHtpMXJk, t-eng-w5d 382bafe3b30dd493258b47adbbcce620edd721a6): LOOK ACCEPTED whole level both shapes, and the golden crumbs 8:08 PM (CHECKED, change read line by line). REPORTED on that hash: frames 0.94x upright, 0.92x sideways of 4-3; clipcheck, build, chunkcheck, generality pass; its tests 55 of 55; drawcheck and floorsee passed on the hash before the crumbs.
     TAKE 49bf048dd6be0c8522bc41787dd15c0c00062cae, 12 files named in its message of 8:44 PM (REPORT.md). paintcheck pass. CORRECTED 9:06 PM: its whole suite did NOT finish (a restart killed it; 3,553 passed in the part that ran, none of the w5 files in it; those passed apart, 55/55). Left to the join. OPEN: the crumbling, engine, w5 and art tests on 382bafe3b. AT THE JOIN: protoArt.ts imports src/game/hungSilk.ts and drops its own copy; look at the dark pit past the tall cake with ENG-LIGHT's mist.
   - 5-1, 5-2, ENG-LIGHT (session_01FhBbYNWETZhoKvYo8WhYSz, 6e4744773f1284844605b3229520b3671c75abbe, by hash): its sky, pits, mist, trunks, evening ACCEPTED 8:30 PM on whole plays, both levels, both shapes (CHECKED). It cured its own 170 ms hitch. REPORTED: 5-1 upright 1.22x typical before that cure (main 1.20x). OPEN: frame time on this hash, tests, build. Join order in its report of 8:28 PM: pick 0e88d2f71 3819e0fb4 b056a8154 94d011410 7dea69630 efa83d061 909f66950 21147c638 7edb4b9d1 6e4744773 (7563e320e is ENG-W5E's).
   - FOUND BY THE LEAD in those plays, BOTH LIVE NOW, both hold the release:
     (1) every wide bank's end is a flat rock panel with a straight inner side that cuts boulders in half (5-1, 5-2, 5-4): ENG-STEPFOOT after its timing; sheet to the lead first.
     (2) 5-2's dining room was stand-ins (planks, a cushion cut from the trolley): ENG-W5D's carved chairs, tables, cushion ACCEPTED 8:46 PM on the sheets (CHECKED), t-eng-w5d d762f6bf8c4e1a82ae431869e0a810373dae9ad9, $0. OPEN: two cushions over drops get silk threads; proof; whole plays of 5-2.
   - Pace, ENG-STEPFOOT (session_01FhBbYNLr9hCrjvymVezNSJ): TAKE 5881719cb0a7f4ebf9a8906677d94d52b683d898 = main + 11 pace commits, none of ENG-LIGHT's. ACCEPTED 8:22 PM on its stills (CHECKED); REPORTED on it: tsc, 81 test files, lock 0 of 102 differ, drawcheck pass; frames over 85 ms on 5-1 and 5-2: 43 on main, 3 now.
     5-1 upright with ENG-LIGHT's 7edb4b9d1 in it: 1.11x typical, 1.19x slowest twentieth, three passes, PASS with almost no room (REPORTED; main 1.12x / 1.21x). Title card no longer than before. It also found, by moving him over the whole level, 13 stops of 180 to 250 ms in ENG-LIGHT's roots; ENG-LIGHT had found and cured the same in 6e4744773; PROVEN GONE 8:43 PM (REPORTED): whole level, both levels, both shapes, 0 frames over 85 ms where main has 7, 8, 1, 2; longest 61 ms. THE BANKS' FLAT PANELS: cure ACCEPTED 9:06 PM on its two sheets (CHECKED; 5-1, 5-2, 5-4), candidate 956ac7184a919ecbb4a3734516f09d8a703368b2 on 5881719cb, NOT TO BE TAKEN YET: the brown band's upright end at low steps (30 min), then the pixel proof of the other worlds (it changes how shaded ends are kept everywhere), timing, drawcheck, lock. Its final hash replaces 5881719cb.
   **ANSWERED BY MATT 8:39 PM: "Sure."** to: may the level check (lock) and the drawing check (drawcheck) run on the 5-1, 5-2 and 5-4 work, including the 5-4 run that already happened. Only those two; not the `rm -rf` line. Told ENG-LIGHT (on 6e4744773) and ENG-W5E (on b8743eed1; its earlier run counts for its own hash). ENG-LIGHT may not take a yes passed on by another session, so THE LEAD RAN BOTH on 6e4744773 (CHECKED, 8:49 to 8:58 PM): lock 101 of 102 stages unchanged, only 5-4's platforms (7563e320e, ENG-W5E's own accepted pier); drawcheck 5-1 and 5-2 PASS both shapes (6.20 of 7.5 at worst). ENG-W5E's earlier run on 897304184 passed both (REPORTED); it runs them again on b8743eed1. 5-2 IS OVER THE FRAME BAR ON MAIN ITSELF (REPORTED by ENG-W5D: upright 1.79x, sideways 1.35x over 40 places; slow near x 6900 12900 14300 19000 23100; the chairs cost nothing). ENG-LIGHT's 6e4744773 is NO SLOWER THAN MAIN (REPORTED 9:26 PM, side by side, frame against frame: 5-2 upright 0.975, 5-1 upright 0.979, about 3,000 frames each; whole passes minutes apart disagree by half, so compare builds this way). MERGED (ENG-W5D 9:47 PM, REPORTED, side by side): upright 1.195x, sideways 1.147x of 4-3; 22.7 ms against live's 29.0 upright: FASTER THAN LIVE; taken as it is. If it must go lower: x 16000 to 17500 first. If refused again: stop, bring it to him.
   He said 8:38 PM he will play the levels himself; told him the live game is still 0.10.19 without tonight's fixes.
   When all are accepted: one join on main, full set once, the lead plays it at phone size, pictures to Matt, then a PR on his word.
3. **RELEASE B (5-5 to 5-9) RESTS**: c57b937d0c2b6cf66a1d7c5c64aa292aefb5b8fa (t-eng-w5join), all nine new levels on 0.10.19, NOT PROVEN (no lock, toys, drawcheck, page). 5-9's drawing breach cured. Waiting to join: DIRECT-55 06acf7911de03af7e3d3d66ec7e15041847ea83d;
   ENG-LAIRDRAW e73124f92e969a2ac867d4e959b82315a185a767 (5-8 walked at 1.03x and 0.84x, REPORTED); ENG-LIGHT d6fe8c234c (5-7's frame). In work, not to join: DIRECT-57 2bedc2c5df803dbea33e28ea0bb2e987de402f11 (crux at 82%), DIRECT-59 b8dcd8d79360c10ae9966c2d3fa1e566979b416d (135 to 245 s a play; the 68 s was the
   test's estimate, which must learn rooms). Easy: 5-5's five flags and 5-9's ten have no heart. Boss lair 1-10 draws 561 pictures a frame, limit 400: ask live main. World 5's old pieces: no stage lays them; their code goes with their tests (to decide in B).
4. **TESTS JUDGE OLD LEVELS** (ENG-AIRREACH): 34 test files build stages without a page and get the old 2-8, 5-1 to 5-5, 6-8, 7-4, 8-4. A test builds what players play. ENG-W5F's floorsee.mjs 294e6863d5f874c3bd66fbe6b445ba76687577f2 goes into the full set.
The lane table below is 3:38 PM's; only the five lanes in 2 are working.

## Live
- **0.10.17 MERGED by Matt 10:30 PM 12-21** (his word 10:26 PM: "Let's do a push."): PR #94, main db5991b365c2410e8af774c5fe2ec930d96f5807, its files exactly the release
  branch's. Publish run 50963615280, APK run 50963615159. LIVE, CHECKED 11:15 PM: Publish 32 of 32 jobs
  green, gh-pages 1c69ea61e ("Publish db5991b") holds 0.10.17, its pages deployment succeeded, APK v0.10.17-62 on Releases (the site itself cannot
  be opened from here).
- World 3: 9 of 9. World 4: 9 of 9. Matt's test link EnK5 (version 1797965599-b2c3, 1:53 PM 12-22) = 5-1 to 5-4 with THE PIT CURE, 5-3's sky, 5-1's narrow banks, 4-9 and the swim (#fixture=swim). CHECKED: the lead played all four to the door both ways on that build (0 to 1 heart), the swim and the start-up check; read back file by file. NOT YET ON IT: 5-2's and 5-3's hard endings, Dot's cures, the light in two layers, the green cleaning, the strip, shadow and bank cures.
- **0.10.18 (4-9, World 4 complete) MERGED by Matt 3:08 PM 12-22** (his word 1:43 PM: "Yes. Pull the request so we can merge it."; "Merge done" 3:09 PM): PR #95, main a22f556fa873f1709c343a6b73ff4a2903a67a15, a true merge, its files exactly f4bc629f0's (CHECKED). APK v0.10.18-63 on Releases (CHECKED 3:15 PM). Publish run 51157815066 still running at 3:30, nothing red; then the pages deployment and the live title. INHERITED now means red on a22f556fa.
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
  `reference/handoffs/briefs-1222/HARDER.txt`; new 2:44 PM: THE LONGEST TIME AT ONE PLACE without getting on: kid 25 s, grown-up 15 s, else red. Worlds 3 and 4 are NOT reworked. He also expects releases today; usage 73% at 10:50 AM (65% at 9:15).
- CALLS OF THIS SIZE ARE THE LEAD'S (Matt 12-21 5:48 PM: "Hey, I'll let you decide things like this."): decide, tell him in one line.

## Today, Tue 12-22 (Matt 9:15 AM: "I expect a lot of work done and all of that used. I want big big progress and multiple levels completed"; 9:17 AM: today is
## a real test of how the lead leads the team and how creative the levels are. This sets aside NORMAL PACE for today: 26 lanes at once.)
Shared page: `reference/handoffs/briefs-1222/COMMON.txt`; one brief a lane beside it. Briefs' commit b701f4950. All started 9:22 AM, Opus 5.6.
| Lane | Session | Branch | State | Then |
|---|---|---|---|---|
| REL-50 | session_01FhBbYP7uJg1vyVtaQQLg1w | release-0.10.19 | release-0.10.19 0acbb53591f137f9f33c6ec7adba0157da1bfa9d sits on live main; 738 of 738 bot runs outside World 5 the same as 0.10.18; lock 96 of 102 as ruled (REPORTED) | final head from ENG-W5C: whole suite but 18 World 3 files here, CI once with all; then the lead plays, then Matt's "push" |
| ENG-W5JOIN | session_01FhBbYKMaiB9cyUX73xcqaf | t-eng-w5join | J6 edf699622: lock and toys done; J6.1 being joined (5-5's dare, the curls, lines, the lighter light, 5-7's way back) | J6.1 closes 3:45; the pace, 5-7's top and 5-8's frame come after it |
| ENG-WATCH3 | session_01FhBbYMczy9bnBvsmWyFvPW | t-eng-watch3 | J6 counted: 5-6 best made; 5-9 right; 5-5 kid 1 adult 0; 5-7 crux at 57% RED; 5-8 the quiet one. 5-1's first gap FAIR (0 of 24) | one yes or no on 5-4's little pit; then J6.1 |
| ENG-AIRREACH | session_01FhBbYLx3vQTN7viH6xSwKW | t-eng-airreach | WOKEN: does stage 2-8 come out different on the real page (7 flags) than in the tests (15)? | a table of all 102 stages, 3:50 |
| ENG-STEPFOOT | session_01FhBbYNLr9hCrjvymVezNSJ | t-eng-stepfoot | pillars stay in A (its own 3:15 alarm taken back: two different levels compared). The pace 7c8c8ed312c71acc2b0e4fa4b016d35ef2f39629: upright more than halved on 5-1 and 1-6 | lock, drawcheck, then 5-1 sideways before and after three times, 4:15; release B |
| ENG-W5T | session_01FhBbYNPXPHK3rPFZSTBsJV | t-eng-w5t | bf47a6e1a in J6 | 5-9's cards belong to their room (J6.1) |
| ENG-BOTS2 | session_01FhBbYKV1CuNMchJiHNsqq3 | t-eng-bots2 | two patches in J6 | bots.test reds on J6; the bots walking back |
| DIRECT-51 | session_01FhBbYP7hQrAsmpD8szFqy7 | t-direct-51 | 5-1 in A PLAYED by the lead on dba9e26f5 both ways: adult 151.9 s, kid 151.3 s, 0 hearts | rests |
| DIRECT-52 | session_01FhBbYN4FWTLpiLn5srACpH | t-direct-52 | 5-2 in A PLAYED by the lead on dba9e26f5 both ways: kid 160.7 s 1 heart, adult 137.2 s 2 | for B: a heart on the brave way, "You'd be a chair. Forever." 600 px on |
| DIRECT-53 | session_01FhBbYKGgHYbqvDyXJvH5fn | t-direct-53 | 5-3 with the new icing under the frame bar (sideways 0.99, upright 1.16 and 1.01) (REPORTED) | rests |
| DIRECT-54 | session_01FhBbYJubHEwQmbSbHYGBfi | t-direct-54 | bee193ca9661f57d1f7e15dc42f3ecd1d4691bc7 THE WHOLE SONG, ACCEPTED on stills; ENG-WATCH3: Normal kid 2, adult 0.5, 60 of 60, Easy 48 of 48, nobody lifted | petals from x 14,635 for A; for B the ways back at x 12,783 and x 4,743, the little pit's vine |
| DIRECT-55 | session_01FhBbYMTA8EL4Qp4ya7AH7K | t-direct-55 | THE LAST DARE built, 2930ac673c8f4117a8bfb05abbca09cabad12cbd; the count did not rise (kid 1, adult 0) | one turn harder on Normal, stills to the lead, by 4:15; then four page plays |
| DIRECT-56 | session_01FhBbYKFw9T7FoCtTwYtyMt | t-direct-56 | df8ff231531e02611dc7413cea605f564e72c8a8 final; PLAYED by the lead: 170.8 s 0 hearts, kid 220.6 s 4; ACCEPTED | rests |
| DIRECT-57 | session_01FhBbYNQ57hHgAAczi5PGfS | t-direct-57 | a6a60c8f63f16fc12b48096461544df7413732ee: way back 43 s to 5.85 median, 7.2 worst, ACCEPTED for J6.1. PLAYED on J6 by the lead: kid 202.4 s, adult 159.2 s, 0 hearts | by 4:30: the last two leaps the hardest place (kid 3, adult 1), storey 5's bough |
| DIRECT-58 | session_01FhBbYM5cpzCauXkxtV3aSX | t-direct-58 | d5e2ae7cb08c51600eb95a1d1584630933e87e01: the great-flower walk proven by 24 crossings in levels.test | one full bar on J6.1, then rests |
| DIRECT-59 | session_01FhBbYNLyLZzW9642tPiDG8 | t-direct-59 | 7808671b6 ACCEPTED; no find in 5-9 by design (the snail lives in 5-3) | the old 5-9's tests onto living levels; room list to ENG-W5T, room 13's picture to ENG-LAIRDRAW |
| ENG-W5C | session_01FhBbYMuui25EWk8Xcp8Sk4 | t-eng-w5c | A 24c1cf69caa4807d68c22e8c6c8d6fdfb388055e: icing, the crux, story lines in; the lead ruled (a), the crux and the little pit stay | 06c87c136bbc15523ec6b3a41a5ce5d64534a110 (bell and icing lines) and 5-4's petals from x 14,635, five checks, FINAL; then B |
| ENG-W5D | session_01FhBbYN5E3qL8hAgHtpMXJk | t-eng-w5d | 5-3's icing over the corners, b7677a4770c78ee350452ee5a242a0f023a546d8 opened by the lead at full size, ACCEPTED: in A | teaches the real-reach search 5-5 to 5-9's pieces, both settings, 4:30: a gate for B |
| ENG-W5E | session_01FhBbYNm2hMdC3ukXFvWg9s | t-eng-w5e | 06c87c136bbc15523ec6b3a41a5ce5d64534a110 for A: 5-3's icing line 8 of 8, 5-4's bell 6 of 8 (0 before) | J6.1: the bell 8 of 8, cookies, a first lesson in the air, a bar that counts what he can read, hurt lines only for what hurt him |
| ENG-W5F | session_01FhBbYL4qBEkZAfhZa6XEbA | t-eng-w5f | steam ribbons 368c3c6ca3ab86d792ec1035dfd6edcec3e5ef44 opened by the lead, ACCEPTED; the bot's line 60ca7f8181271990a44e874130959fd61f4434f6 | rests |
| ENG-W5G | session_01FhBbYP811Lh4G4bqTmcyv3 | t-eng-w5g | WOKEN: 5-7's great tree, first cure changes no pixel | 5-7's frame under 1.2, to J6.1 |
| ENG-W5H | session_01FhBbYKxMkVzVN28KASmaD3 | t-eng-w5h | 05a89b7750f55c069cac350875d2879e3cca0258: the posts by moonlight, opened, ACCEPTED (J6) | rests |
| ENG-LIGHT | session_01FhBbYNWETZhoKvYo8WhYSz | t-eng-light | 19936a6e32f79f3739b37fdbd5dbcdb76575b94e: 5-7 holds about 157 MB less (REPORTED), in J6.1 | 5-7's and 5-8's light and backdrop frame time, 4:15 |
| ENG-SWIM | session_01FhBbYMFLjiZeWYR8ogiUQt | t-eng-swim | 61565a8c9 DONE; a card sits in the water sideways (OWED before a World 6 level) | rests |
| ENG-LAIRDRAW | session_01FhBbYN2yci2JT6oPfummaC | t-eng-lairdraw | frame time on J6 beside 4-3, bar 1.2: MISS 5-7 (1.63 upright, 1.62 sideways) and 5-8 (1.28, 1.75); 5-5, 5-6, 5-9 pass (REPORTED) | 5-8's moon flowers, 4:15 |
| ART-W5C | session_01FhBbYMvA6MKTGtSy2XAWj8 | t-art-w5c | the green cleaning 22bdcf1384b56a52ec1f0d9c96d586a06351d7c1 in A; both creates ready, at most $8.94 | WAITS FOR MATT'S "ready" |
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
