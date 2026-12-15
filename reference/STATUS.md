# Status (one page; rewritten, never appended). Lead: session_01FhBbYNaMzqjyr4Y3Ldjhke. Mon 12-14, updated 10:16 PM ET.

Rules: `reference/RULES.md`. CHECKED = the lead saw it himself; REPORTED = a helper said so. Every time here comes from `date`.
Yesterday in full (3-9's Dot cards and camera, ENG-CAM39 jobs 1-10, ENG-BAT job 7, Matt's 10:30 PM stop): `reference/archive/status/2026-12-13.md`.

## Matt's rulings (standing)
- NO TUNNEL VISION (Matt 11-18; restated 12-11 10:06-10:08 PM): design choices come from FRESH helpers who decide for themselves. The lead
  gives them the story and the rules, NEVER a game, a pair to choose from or his own picks. Three helpers argue, then write the directions;
  Matt and the lead take only the best parts. Matt 10:15 PM: "make sure they use the list" (PLATFORMER-100-MATT.md).
- MORE THAN ONE LEVEL AT A TIME (Matt 12-14 2:33 PM: "Lets start working on more than just 1 at a time."; it replaces 12-04's one at a
  time). Each level still goes pieces (engine line) -> the level (direct, data only) -> its release, and each level's pieces are frozen
  while it is built; levels built side by side share ONE base (World 4: t-eng-w4base). Four lanes at most.
- WORDS: Matt 12-11 10:28 AM: "Going forward you can make these decisions." The LEAD decides each level's new Dot and Pokey lines (12-word
  cap per card; from the board's or raters' pitches; in character) and names them to Matt in a line when the level ships. Only "push" is his.
- Builders on Opus 5.5 (engine high, xhigh for the hardest; levels high; release xhigh); Fable 5.2 an ADVISOR only.
- ART IS THE LEAD'S CALL (Matt 12-12 11:42 PM: "regarding art and feathers and things like that, that's your job to decide. So if
  things are waiting for me, you can go in there and make the decisions."). Nothing waits on Matt but "push" and the app's tool pop-ups.
- Painted art only (HF first); a code-drawn stand-in for a major look never ships. HF balance ~$21.42 ESTIMATED (keep ~$10 in reserve).
- 3-9 (Matt 12-04 2:11 PM): the board's mix, beat 9 = THE FRIENDS' CHIMNEY, the cub's thorn collar KEPT. Page:
  `git show origin/t-board-39:reference/design/v2/3-9.md` section 6.
- World 4 (12-11): the raters' games, 4-2 Wonder Boy III = Matt's pick 10:37 PM; the lead's mix `reference/design/v2/w4-mix.md`
  (49ed852d6); Matt's page https://claude.ai/artifact/PmoQwr4ok6Znrrs6BwE8WV. World 4 starts after 3-9.
- 12-12 3:08 PM, Matt: "Lets begin and get through a few levels."

## Live
- 0.10.10 LIVE (3-6, 3-7, 3-8) since 12-11 evening: main db2b3351a (PR #86 merged by Matt 9:57 PM), APK v0.10.10-54 on Releases.
  CHECKED: publish 48922322099 SUCCESS, pages 48926978369 SUCCESS, gh-pages cf29f26f9 loads a 0.10.10 bundle. World 3 live: 8 of 9.
- Matt's test link EnK5 holds the same code as live (CHECKED by diff 12-11).

## Today, Mon 12-14: what reaches Matt, and by when
- Matt 1:34 PM: "Go ahead and begin. Tell me what I'm going to be able to see completed today. It's been a couple days where nothing's
  been pushed." (0.10.10 went live 12-11 evening; nothing since.)
- 3-9 "Everyone Who Hurried" (World 3's last level) ready for Matt's "push" TODAY. Matt was told a 6:30-8:30 PM window, most likely its
  later half (first said 5:30-7:30 PM at 1:38 PM; moved 2:13 PM). REL's first full run on 7e4cb3b59 (CI 49367300156) ended red with
  ten reds, one list. All ten are fixed on two branches; the last (#6, the ring count) went green at 3:48 PM (REPORTED).
  1. ENG-CAM39: final accept logs on t-eng-route39 (34f8b6955 + logs only) -> the lead's accept.ts (--base 7d034fe98).
  2. DIRECT-39 final 303b8e1ed: accepted BY HAND on the release CI's whole unit suite (deploy.yml's 6 test shards on e0b7ba89a,
     which holds its level files byte-for-byte), once every shard is green. At 303b8e1ed alone the suite holds route39-only fixes, so it
     can't end `# fail 0`.
  3. REL-1213 FROZEN 4:16 PM: release-0.10.11 e0b7ba89a (M4 974b23dfb = DIRECT-39's final, M5 = route39 to 5f75e81d8), CI candidate
     run 49394878716 (CHECKED: queued, head_sha e0b7ba89a). Its local re-run list is running now (~1 h 30). The PR head must
     equal e0b7ba89a outside reference/ (REL's report commits on top are [skip ci]); the lead checks that diff before the PR.
  4. REL green -> the lead plays the release head, rebuilds Matt's test link, sends pictures -> Matt's "push" -> the PR (not a draft);
     the deploy and the APK on Releases are checked.

- Beside it: ENG-FALL to mergeable (the darkBots plant re-pointed) for 4-1's release; the feather PAINTED 4:17 PM (hf42/cut/feather.webp;
  wiring it is an engine job before 4-2's level); DIRECT-41 (4-1's level) once DIRECT-39 closes.
- Done before today (accepted, CHECKED): 3-9's pieces ENG-39A/B/C, ENG-CI, ENG-BAT jobs 1-4 + 4b, ENG-LIP; 4-1's pieces + art;
  4-2's pieces (the feather a stand-in); the accept tool. 12-12's helpers cost $373.68 + HF ~$2.76 est.

## Lanes (at most 4 active; the lead opens each every 30 minutes: its branch, logs and pictures, not its summary)
- ENG-CAM39 session_01FhBbYJkAFWPzip7kowdzCK (engine): jobs 11-11e ACCEPTED (accept.ts PASS on 34f8b6955). JOB 12 GO 4:21 PM: the sideways
  camera shows a shelter over him (briefs-1214/eng-cam41.txt), t-eng-cam41 from 764d498af; budget 1 h 15, hard stop 2 h.
- REL-1213 session_01FhBbYKGMhEiSFyTNh8tAy5 (release, xhigh): release-0.10.11, tools at b545925fe; pre-applying both deltas in scratch.
- ENG-W4 session_01FhBbYLYCDMv8FSpUYk35ms (engine): job 1 = the World 4 base t-eng-w4base 764d498af (merges e8a379844 + 764d498af). Touched
  set + drawcheck running (budget 1 h 15 from 2:39 PM ran out at 3:54 PM; hard stop 4:39 PM). Then 1b (the mist's foot), 1c (the skill
  card header), 1d (the lift-room toy), merge (3) route39 with the gusts reader, job 2 the feather. Brief briefs-1214/eng-w4.txt.
- DIRECT-41 session_01FhBbYN56cQhum1mkrxKsbi (level): 4-1 "Out of the Gorge", GO 2:46 PM (2 h clock), laying locally from 4ac040af3.
  t-direct-41 starts from ENG-W4's accepted job 1 hash. Its final sideways overhang stills wait for the camera job, so its clock will run
  past 4:46 PM; that is named, not hidden. Brief briefs-1214/direct41.txt.
- DIRECT-39 session_01FhBbYN71TgqnXyt77syozg: CLOSING (only the unit-suite log for accept.ts; no code). Until it lands it is a fifth
  session running.
- ENG-FALL2: DONE, ENG-FALL ACCEPTED 87b913b61 (rides 4-1; it is in t-eng-w4base).
- Idle, done: ENG-BAT (job 7 accepted 881e5fc87), ENG-LIP (15b77e5b4), ENG-CI, ENG-39A/B/C, ENG-41A, ENG-42A (archive after 3-9 ships).

## Next, in order (detail of each in archive/status/2026-12-11.md "Next")
1. 3-9: pieces -> the lead's art -> DIRECT-39 (the lead decides 3-9's words in its brief) -> its release (ENG-FALL now rides 4-1's) -> Matt's "push".
1b. ENG-BAT jobs 5 + 6 (the kid bot's put-back; the bot's stand at a log's front): checks + acceptance, tomorrow's first job.
2. 4-1: pieces (ENG-41A) -> art -> DIRECT-41 -> release (ENG-FALL rides it). Then 4-2: ENG-42A accepted; the painted feather
   (reference/art/hf42/cut/feather.webp) wired over bossFx 'feather' (an engine job) and skills.ts requiredFromStage '4-2' before DIRECT-42.
3. Carried engine items: (ENG-LIP is now a lane, on 3-9's path);
   validateStage credits the lip hoist (FORGIVE.mantle 26; today it under-credits his reach, so 'needed'
   verdicts are unsound: ENG-39C 12-12); Dot's Easy finish-help yields to a laid line near the exit; HUD overlaps (3-7 upright card over the shrine caption,
   sideways score badge over 'Touch the door!'); 3-8 upright shrine edge (camera clamp); flags drawn under 3-7's river picture; the 3-1
   tower shelf x397 + 10 more 3-1 slots (fallScan); castBots re-plans on a let-down; the bead bot's down-throw; 3-2's thrown-light room;
   the piece toy must lay the level's own geometry and pass validateStage [] (the engine card).
4. Tools: ENG-ROUTE after 3-9's release (tools/inspect/route.ts draws moves the game can't make; abd5a588b's route rules +
   beats.ts's rot hop; validate.test 40-43 green, then into CI; the fun validator's dead readers on gen2 (padding, ENG-CI's list); it moves the meter, bot plans, seed lists, calibration: plan first);
   3-1's list against its keep rule (134 kept seeds in 1-292 unlisted; list size, CI minutes, an owner; ENG-TOOLS 12-12);
   touched.ts misses whole-tree text readers (fonts.test) when a new src file is added (12-12: ENG-39B's bare font got past two runs);
   accept.ts picks the alphabetically first log with the tag + hash (ENG-CI 12-12); accept.ts reads an inherited red against a
   base log (ENG-TOOLS 12-12); the stray branch t-eng-39b-kit (Matt deletes; the lead deletes no branches); seedlist's count line split by refusal reason (it calls every probe refusal 'no way to the exit'); castBots PASS reads dark.unlit; dead-time measure counts World 3's actions; registrycheck fails on a fixed id still known-listed;
   a laid line on a moment is held while he sits on a want seat (engine hint loop; DIRECT-39 12-13); a want's calmed line waits behind
   an unrelated card (a wayside aside) instead of going first (job 4's rule 'goes first behind a line about something else');
   the engine's hint loop says only the LAST of several laid lines due in one frame, silently (engine.ts ~3614; DIRECT-39 12-13: two
   lines on one moment); the 3-9 collar card was missed by the lead's 4:20 PM look (checked the line, not its subject);
   the bots have NO frond/patience skill (ENG-TOOLS 12-12: 4-1 0/40 bot passes on main), with 4-3's pieces (the bud is a patience kind);
   accept.ts's lane folder for t-eng-accept (logs under ENG-TOOLS).
   The engine's wall check has no bottom (a boulder on a ledge is a wall on the floor below): two todo tests on main,
   w4RealReach.test.ts:27 (4-3) and w4Runtime.test.ts:392; fix before 4-3, then the todos become plain tests.
   The page bot (tools/inspect/firsttimer.ts:8310) reads process.env.FT_BROKEN without the typeof-process guard: it crashes on the real
   page when 1-1's opening falls back from a jump 3 times (ENG-CAM39 12-13; patched in its scratch only); the bot's Dot shadow keys laid
   lines by id while the game keys them by words, so its 'said' list misleads (12-13); a card stays up ~3x its read time untapped and
   lessons wait behind it (3-9's bat card ~10 s).
5. Small/old: EVERY WORLD's soil fills do not tile top to bottom (ENG-CAM39 14b 12-14: groundPaint.ts:93 soilCells, 600-unit rows; the fills in src/assets/ground/w<N>.webp; row-join step ~6-13 vs ~1 inside a tile, W1-W5; faint at phone size): an art-file job (make each fill tile vertically), no code feather; the bots walk off 7-7 block 105's right lip 6+ times without a jump (child N 7, ENG-LIP 12-12); the bots' set-down and fall-back loops on
   4-2 middle N 4, 4-5 kid N 2, 6-3 adult N 2, 6-7 adult N 3, 9-5 child N 2 and 8 (on ENG-LIP's head; life respawns and short nudges); walkBand.ts: 3-1 Normal steps up 15, not STEP_WALK's 14, Easy 20; the band rule is 1 px strict on Normal and
   refuses walkable joints on Easy (ENG-TOOLS 12-12); the dev page's 1-1 played after another world's stage builds a stand-in layout (seed 9652), not its listed seed
   (ENG-LIP 12-12; check the release flow: world map -> 1-1 after a 2-x stage); World 8 fungusTrunks after validation; RealPlay room hush; Dot's pointing card perch; sleeping thorn vine scenery; reaction
   lines behind cards; rail lantern snap; deploy.yml test time limits; Candidate CI runs the full set on docs-only lane pushes (paths filter).

## Scoreboard (levels live / hours per level / dollars per level)
- World 3: 8 of 9 live (3-1, 3-2 in 0.10.6; 3-3 in 0.10.7; 3-4, 3-5 in 0.10.9; 3-6, 3-7, 3-8 in 0.10.10).
- 3-7 + 3-8 (12-11): about $340 together, about $170 a level; 10 h 37 side by side (about 5 h 20 a level). 3-6 about $209, 10 h 30.
  3-5 ~$55, 3-4 ~$165, 3-3 ~$375. Target: the level itself one sitting of ~2 h.
- World 4 design (12-11): three raters $22.02; the lead's mix in-session.
- 12-11's one change, tried on 3-9: tools/team/accept.ts refuses the lead's acceptance without the suite log at the hash (ENG-TOOLS job 1).

## Lane log (today)
- 1:38 PM START (Matt 1:34 PM). Drill: notifications 0; RULES + STATUS read; list_sessions read in full 12-13 10:14 PM (nothing running) and
  the tips fetched now (t-eng-cam39-j10 05b0723f1, t-direct-39 2a8be62c1, main db2b3351a); triggers: only Matt's Morning brief + Heartbeat.
  Yesterday's page saved to archive/status/2026-12-13.md. 6d5cf7b7a into t-direct-39: merge-tree CLEAN (the lead). GO sent to ENG-CAM39,
  DIRECT-39, REL-1213 (ready), ENG-FALL2. Matt told: 3-9 on his test link ~3:30-4 PM, ready for "push" ~5:30-7:30 PM.
- 1:41 PM REL-1213 READY at 59ad5f335 (M1 18184d814 + M2 779ff101a, clean), waiting for M3. ENG-FALL2 castBots running (1:38 PM).
  ENG-CAM39 checks on 6d5cf7b7a running (one script: touched 193 files -> tsc + generality -> lock -> drawcheck). The 2 todos NAMED
  (REPORTED, both pre-existing on main, files identical to main): w4RealReach.test.ts:27 (4-3 todo OPEN[id], 5ac28f48e) and
  w4Runtime.test.ts:392 (since a89564f75, PR #64): both "the engine's wall check has no bottom" (a boulder on a ledge is a wall
  below it). Not 3-9's; carried to Next item 3 as a World 4 engine fault (4-3's boulders), to be fixed, not left as todo.
- 1:49 PM M3 = 7d034fe98 (DIRECT-39: --no-ff merge of 6d5cf7b7a on 2a8be62c1, pushed alone; tsc clean, directLevel39 10/10 REPORTED;
  parents CHECKED by the lead) sent to REL-1213 1:45 PM (its 4 h 30 hard stop ~6:15 PM). REL squashed it (87b31440c, tsc 0): the size
  scan found 30 report PNGs over 1 MiB ADDED (ENG-39B pics 3-78/3-79, ENG-39A FOUND-roof-inset x2; 41 MB). RULED A: tree 610356eee
  leaves them out with STILLS-OFF-MAIN.md naming their commits (8c62fb354 on t-eng-39b, 2d8f12b76); identical to 87b31440c outside
  those two folders (REPORTED, proof owed in its report). DIRECT-39 pass 4 running on 7d034fe98. The lead's worktree at 7d034fe98
  checking out (for the play and Matt's link).
- 1:50 PM REL-1213 M3 MERGED: release-0.10.11 = d1c8a9ea3 (tree 610356eee; identity vs 87b31440c outside the two pics folders
  EXIT 0; size scan 0 added over 1 MiB; REPORTED); step 3 + lock --intended 3-9 running. ENG-FALL2 STOP (castBots base db2b3351a vs
  87b913b61, 432 runs each, t-eng-fall 160ff0ef3 logs/1214): 1-1 and 3-1 equal; 4-1 89 -> 94 of 96 to the shrine overall, 4-6 51 -> 51,
  but 6 seeds WORSE (4-1 middle N 8, 11 stranded; 4-6 adult E 1, kid E 8, kid N 12, middle N 3 out of time at 1200 s from ~920-1053 s)
  and others better. RULED: not accepted, not called noise: classify each worse seed SLOT / ELSEWHERE / CLOCK and say what moved in
  4-1 and 4-6 (45 min). The lead's play of 3-9 on 7d034fe98 (pagebot, adult N upright + kid E sideways) running, port 5199.
- 1:54 PM DIRECT-39 PASS 4 FINAL on 7d034fe98 (head 3ef394dd2, reports only; diff src/tools empty): tsc, directLevel39 10/10, drawcheck
  PASS both, castBots 1-12 both every line 12/12, 108/108 shrine, 0 rescues, min 157.3 s, 21 lines per shape as pass 3 (REPORTED). The
  lead LOOKED at the frames (CHECKED): the bat card up with the bat in view; gone ~1 s after the bat leaves (upright gone by 21.0 s,
  sideways after 20.5 s); no jumps; he hangs on the root with no card both shapes; the collar card covers neither cub nor Pokey both.
  DIRECT-39 DONE, idle. REL-1213 step 4 (WHATS_NEW 0.10.11 "Everyone wants something", 3 lines) APPROVED by the lead (its pushback on a
  looks line taken: a player cannot see it).
- 1:56 PM ENG-FALL ACCEPTED at 87b913b61 (by hand; tip a43121445 logs only). The lead READ logs/1214/worse-classify.md: all 6 worse seeds
  pass their changed slot at the base's time (+-0.3 s) or EARLIER (4-1 middle N 11: 52/113 s earlier; 4-6 middle N 3: the BASE fell back
  8 times on that slot), then stall later on identical pieces where the base lost time too: 5 ELSEWHERE, 1 CLOCK, 0 SLOT. Layout diff:
  only slot splits (the short end 64-90 px lowered 10-13 px, 62 pieces). Touched 554/557 (3 inherited from db2b3351a), lock 98/102 (1-1,
  3-1, 4-1, 4-6). Rides 4-1's release. ENG-FALL2 DONE, idle. New item: 4-6's bots run 900-1200 s (near the cap): its pacing, later.
  ENG-CAM39 on 6d5cf7b7a: touched 193 files 1619 tests 1617 pass 0 fail 2 todo (the named two), tsc 0, generality PASS (REPORTED);
  lock + drawcheck running. The lead's play upright: shrine, 0 rescues, 1 hit, 0 page errors, 19 distinct lines; 12 stills LOOKED at.
- 1:58 PM THE LEAD PLAYED 3-9 on 7d034fe98 (his pagebot on vite dev, fresh saves): adult Normal upright and kid Easy sideways, both to the
  shrine, 0 rescues, 1 hit each, 0 page/console errors, every line shown (19 / 20 distinct); LOOKED at all 24 stills + the end card
  (counting up when shot; "Next stage 3-10" = the Prowler, live). CHECKED. Rough spot noted, not a stop: sideways the root lesson
  "Flick up by the post to grab on." comes up as he is already jumping for the root (s10, mid-air) and is gone within ~0.5 s: for a
  bot that jumps at once it flashes; a player who pauses at the post reads it. Next item 3: pick the rope lesson when the root comes
  into view, not at its post. Test link building from 7d034fe98 now.
- 2:00 PM MATT'S TEST LINK REPUBLISHED with 3-9 (https://claude.ai/artifact/EnK5hmtGubQeKhKEdgignb, version 1797274830-dc3e, 429
  files): built from the lead's worktree at 7d034fe98 (build.py: 14 new/changed, 13 removed vs dist-published, which matched the live
  artifact's 428 files by sha256 before the publish: CHECKED); smoke.mjs OK (title, 1-1, 2-5: 0 problems); 3-9 opened on the built dist
  both ways, 0 errors, still LOOKED at; build.py --published run, dist-published copied back to the lead repo. Pictures sent to Matt
  (two sheets: the bat card, the scared cub, the collar, the root, cleared).
- 2:01 PM REL-1213 FROZEN HEAD 7e4cb3b59 (package.json 0.10.11 + whatsNew.ts, the approved entry), candidate run 49367300156 queued.
  Before it (REPORTED): lock 101/102 vs db2b3351a, only 3-9 moves; registrycheck PASS; directLevel39 10/10; seedlist 3-9 --check cannot
  run (hand-made, no list: NOT a pass, the sheet is registrycheck's); tsc 0; whatsNew + playerText 86/86. Local set (drawcheck first)
  running. Its step 8 uses DIRECT-39's taps-on pagebot (approved: the pup is picked up with a tap).
- 2:05 PM ENG-CAM39 JOB 10 ACCEPTED (holds jobs 1-9). ALL its checks green on 6d5cf7b7a (logs t-eng-cam39-j10 f82d614e1): touched 193
  files 1619 tests 0 fail 2 todo (main's), tsc, generality, lock 102/102, drawcheck 3-9 PASS both. The lead RAN accept.ts (wt-accept
  b70dfd33d): `accept: PASS ENG-CAM39 engine head 6d5cf7b7a: touched logs/touched-6d5cf7b7a.txt (193 files, # tests 1619 # pass 1617
  # fail 0); lock logs/lock-6d5cf7b7a.txt (lock: 102/102 stages unchanged)` EXIT 0. ENG-CAM39 DONE, idle. Only REL-1213 runs now.
- 2:13 PM LANE LOOK 1 (the trigger). CANDIDATE RUN 49367300156 job "test (2)" RED, 3 fails (the lead READ the job log, CHECKED):
  (1) groundwork.test.ts:71 goals "3 stages checked" (needs >= 4); (2) rollGuard.test.ts:42 3-9 "97 s for a quick player (needs 120)"
  on all 10 rolls (castBots' fastest real run 157.3 s); (3) thread.test.ts:219 3-9 lays eyes: true (level39.ts:209, the hall mouth's
  eye pair, on purpose) and has no LAYS line. Nobody ran these all-stage tests on the level branch: ENG-CAM39's touched set ran on the
  engine branch (no 3-9 data), DIRECT-39 ran its own files. RULED: (1)+(3) = DIRECT-39 (the direct level's registration, test files
  only; (b) its why before the push; 25 min); (2) = ENG-CAM39 JOB 11 on t-eng-route39 from 7d034fe98: DIAGNOSE first (do the beats
  gate the way?), then a GENERIC route-model fix (gating beats add their own minimum time) or STOP if 3-9 is truly short (a level
  call); no KNOWN, no todo; 1 h 15, hard stop 2 h. REL-1213: finish CI + the local set, collect EVERY red, no re-freeze until the fix
  hashes; its 4 h 30 restarts from the fix hash. If the fixes are test/tool only, its local game results may carry by an identity
  diff (the lead rules). 3-9's "push" estimate -> ~6:30-8:30 PM; Matt told. The ONE change after this level (RULES: how it gets
  better): a level's own checks must include the all-stage sweep tests (rollGuard, groundwork, thread...) on the LEVEL branch.
- 2:15 PM DIRECT-39 FIX b0b5e3613 on t-direct-39 (one commit, test files only; the lead READ the diff, +6 -2): thread.test LAYS
  '3-9': { eyes: true } (the hall mouth's eye pair); groundwork >= 3 with the 3-3 precedent's why (3-9's plan row 'sprint' since
  27b20a1c5, no count; counted hand stages now 2-8, 4-8, 4-9). tsc, thread 18/18, groundwork 5/5, directLevel39 10/10 (REPORTED).
  GATING ANSWER (DIRECT-39, code lines): each of the 5 wants opens a SOLID 330 px wall across the only path (level39.ts:128, 142, 152,
  160, 167, 184; lay.ts:419-424); no exit lock. Sent to ENG-CAM39: the beats gate, so job 11 is the generic route-model fix.
- 2:15 PM ENG-CAM39 JOB 11 STEP 1 (its own check, REPORTED): the 5 walls are SHUT by rule (wants/check.ts:118-133; lay.ts:588 throws),
  lifted only on the calm (wantPlay.ts:236-243); parades, the roller, flags, petals skippable; NOT a level fault. The model's 97.1 s =
  85.3 s walk + 11.8 s findBeats, walking THROUGH the walls (variantRoute adds only giants, rail heads, bead rooms); the missing ~80 s
  is the mum + pup (10.9 vs 30.0), the two leads (8.9 vs 18.2, 6.8 vs 16.9), the cub (4.4 vs 39.4), the root (~8). STEP 2 APPROVED:
  each want whose opens-wall the route crosses adds its kind's minimum (hangNear s, the carry, the lead's span at its pace less the
  route's own, endured rounds + calm walk), generic; a FLOOR never above a real quick run; RED first; every other stage diffed.
- 2:31 PM: Matt 2:29 PM "Where r we with world 4 levels" ANSWERED: no new World 4 level built yet (old ones live); 4-1's and 4-2's pieces
  accepted, 4-1's art and the feather painted; DIRECT-41 starts once 3-9 is in release; 4-1 tomorrow, not tonight; the risks named (no bot
  patience skill, the 4-3 wall check, 4-6's bot times). Job 11 (t-eng-route39 f49a2ddc3) diff READ: wantTime.ts is imported only by
  tools/inspect/eraRoll.ts (git grep), so the game build is unchanged; its touched set running (ENG-CAM39).
- 2:33 PM: 4th CANDIDATE RED, READ by the lead: CI 49367300156 'gates / gates' 151930357366, coveragecheck 'FAIL (a) creature:pangolinMum: no
  entry in reference/design/meter-coverage.json' (ENG-39B 9492d6972 added the creature without it; nobody ran coveragecheck on the level
  branch). JOB 11b to ENG-CAM39: the entry on t-eng-route39 after f49a2ddc3, coveragecheck + knowncheck + table readers + tsc, 20 min.
  REL told: 4 reds, 3 fixes, none in game code; keep collecting, no re-freeze until the lead's hashes. The level line's own checks must
  include the CI gates job (coveragecheck) as well as the all-stage sweeps: the one change after 3-9.
- 2:38 PM: Matt 2:33 PM "Lets start working on more than just 1 at a time." ANSWERED with the plan: 3-9's release runs on; ENG-W4 (new) builds
  World 4's base t-eng-w4base from b0b5e3613 + t-eng-42a 4ac040af3 (holds 4-1's 66498fe03) + t-eng-fall 87b913b61 (the lead's merge-tree:
  6 files, every hunk both sides adding; ENG-FALL's only in R-165.59 reports), then the painted feather (job 2); DIRECT-41 (new) reads
  and plans now, lays on ENG-W4's accepted hash; DIRECT-42 when a lane frees (after ENG-CAM39 closes). Briefs: reference/handoffs/
  briefs-1214/eng-w4.txt, direct41.txt. 4-1's words decided: the 5 'cost.*' panels by id; Dot before the first rock "Grit falling
  means a rock's coming. Under the ledge, quick!"; the name 'Out of the Gorge', its line kept.
- 2:39 PM: STARTED ENG-W4 and DIRECT-41 (4 lanes: REL-1213, ENG-CAM39 closing on 11b, ENG-W4, DIRECT-41). DIRECT-42 takes ENG-CAM39's lane.
  RULES.md v4, CLAUDE.md and the release card now say Matt 12-14 (more than one level at a time, side-by-side levels on one base).
- 2:41 PM: REL REPORTED reds #5 petals.test:71 ('3-9: 6030 px from 7020', limit 2080) and #6 ringKillsCounted.test:20 (pinned to the OLD
  3-9's ring), CI test (5) 151930357206; and local miss #7 castBots 3-9 dark.unlit at the x 19250 rim (expert N s16, middle N s23).
  REL's local set otherwise green (REPORTED): drawcheck 48/48 PASS, castBots 3-9 360/360 shrine 0 rescues 0 under 120 s, 2-1 and 2-7
  108/108, validate+world1 only ENG-CI's named 9, builds + chunkcheck + store build PASS, clipcheck PASS; sayspage 3-9 CANNOT RUN.
  #5 #6 #7 -> DIRECT-39 JOB 5 on t-direct-39 after b0b5e3613 (petals in data; the ring test by property, or back to the lead if no
  stage lays a ring; the landing lit or the drop gone), budget 1 h. ENG-CAM39 11b IN: t-eng-route39 76bb75341 (pangolinMum entry, bot
  FirstTimerRun.ballPlan, channel null; coveragecheck PASS; touched f49a2ddc3 144/144; REPORTED); its accept logs ~3:00 PM.
  #5 and #7 change 3-9's game data: REL's 3-9 runs re-run on the new head; other stages' runs may carry by identity diff. 3-9's push
  window holds at 6:30-8:30 PM, now likely its later half.
- 2:42 PM: ENG-W4 started job 1 at 2:41 PM (plan matches the brief). REL REPORTED #8: page play 1 (adult N upright) to the shrine 173.6 s,
  0 errors, but the lines trace LATE: Pokey "Meeca said be kind to them." spot 14600 said at x15368 (lag 768 > 600); -> DIRECT-39 job 5
  (data; STOP if the card queue is the cause). #9 CI test (3) zones.test:111 '3-9: ... (dark)' actual ['spore','spore']: the reader
  counts only beats' dark for a direct level -> ENG-CAM39 job 11c (reader fix + planted leak case). Totals: 7 CI, 1 trace, 1 castBots.
- 2:44 PM: RULED #6: no live stage lays a ring (DIRECT-39's scan, REPORTED); the ring code KEPT and tested on a fixture from protoStage's ring plan
  (ENG-CAM39 job 11d, planted RED; 'dead ring path' carried: reuse or remove later). RULED #8 (a): the cause is the card queue
  (REPORTED: his line due 129.5 s at his seat, waited 3.1 s behind her card while the cub walked him 580 px); his line moves to
  want:cub:beside (or done), the words unchanged; (b) re-referencing the trace to pass 579 < 600 REFUSED as loosening. Traces both shapes.
- 2:45 PM: LANE LOOK 2. ENG-CAM39 11b 76bb75341 diff OPENED by the lead: one meter-coverage entry only, bot symbol firsttimer.ts:6732
  ballPlan exists (CHECKED). DIRECT-39 b0b5e3613 READ earlier. REL: CI test (4) GREEN 823/823 (REPORTED); page play 2 adult N sideways to
  the shrine 174.4 s, 0 errors, the same #8 line late (972 px sideways); the lead LOOKED at its contact sheet (12 frames + the clear card):
  cards readable, nothing cut off. ENG-W4 and DIRECT-41 just started (nothing to open yet). Lane look 3 armed trig_01ELLSo3ptjzLk5QdQri4SVi
  for 3:15 PM.
- 2:46 PM: DIRECT-41 plan (a) READ by the lead: 9,400 x 4,200; spawn on the soft ledge at V1's foot (no vine spawn: accepted); pitch 1 rocks
  A 1000 (warn 2.4) B 1700 C 2120, overhang 1180-1360 at 300 up drawn with the lip; the creep 1,290 px root over a pit with a catch
  floor + vine back; hops 120 px with catches 100 down, one crumble; the master 4 climbs of 240, rocks on 4 s and 6 s, horn 6600; top
  panels 7850/8350, exit 9100; flags 640/2600/4000/5600/7600; Easy 5 rocks, warn and cycle +1 s, shallower catches, flags by panels.
  GO with conditions: no edge a straight cut in the air; rock A's lesson in one upright screen; the teach line read before A's first warning.
- 2:50 PM: REL REPORTED: CI test (1) green 860/862 (2 inherited todos: R-165.312 roost boa, the boulder wall check), page play 3 kid Easy upright
  to the shrine 170.2 s, 0 errors, same #8 line; #10 CI test (6) stageSheets.test:148 'foe:pangolinMum' (3-9's preload row from
  DIRECT-39 27b20a1c5; she draws from w39Art, not SPRITES) -> DIRECT-39 job 5 (the row out + PROVE w39Art is preloaded, else STOP: engine).
  CI 49367300156 ENDED failure. Totals: CI 8, trace 1, castBots 1. REL told to list its carry candidates.
- 2:53 PM: REL's ONE LIST (10 reds, owners as named) + CARRY CANDIDATES (CARRY-CANDIDATES.md @ 5096bacc1): RULED: drawcheck 48 gate list,
  castBots 2-1/2-7, validate+world1, clipcheck CARRY iff the final diff touches only 3-9's rows + lock 101/102 + no other non-reference
  file (the lead's identity diff); every 3-9 run, the builds, the test link, the page plays re-run; CI whole on the frozen head.
  DIRECT-41 REPORTED: laid locally, layDirect clean both, castBots s1-4 every tier to the shrine, but PLAY time ~1:00 (holds excluded).
  RULED its length bar = STAGE-RULES.md:84 (climbs 20 s short): no run under 100 s on any roll, quick median >= 1:50 of play; grow
  real pitch content only. (Its time stamp read 3:16 PM against the lead's 2:52 PM: told to use date and say if its clock is off.)
- 2:56 PM: REL's merge method APPROVED (delta since M3 by diff|apply --3way, identity check, quick sight, lock --intended 3-9; ruling A
  for every added report picture over 1 MiB: 0 so far). DIRECT-39 #10 STOPPED, REPORTED with proof: nothing preloads w39Art or
  friendsArt (load on first ask / at piece start: the stand-in can show in the first frames), and sheetWarm.ts:63 stageAnims claims a
  sprite sheet for every enemy. Its row is now ['foe:jaguar']. ENGINE JOB 11e to ENG-CAM39 (order 11c, 11e, 11d): stageAnims skips
  creatures w39Art/the want kit draw (by property); a preload key for w39Art and friendsArt read from what a stage lays; fresh-load
  stills (no stand-in) + a planted removal caught; 50 min. 11e touches shared engine files, so the carry narrows: drawcheck 48 re-runs.
  DIRECT-39 #5 #7 #8 done (castBots 1-40 green, 0 dark.unlit: REPORTED); its FINAL bar running.
- 3:14 PM: ENG-CAM39 11c f700e5ee0 diff OPENED by the lead: zones.test reader counts DIRECT_ZONE_ROWS {spores, dark} + a test holding that
  list to lay.ts's own zones.push loops (REPORTED: base 19/20 -> 21/21; planted 'wind' leak caught). Its 76bb75341 accept logs in
  (touched 183/183, lock 102/102 vs its 7d034fe98 record). 11e (preload) running, then 11d. DIRECT-41 REPORTED two PIECE faults in its
  first 4-1 stills: the mist band's foot (gorgePiece.ts:80: bare rock between the band and the fill, the fill's hard grey top) and the
  leaf skill card's 'NEW SKILL!' header over its ribbon -> ENG-W4 jobs 1b and 1c after job 1. DIRECT-41 bases on job 1's hash, merges
  1b/1c before its final stills. Its own fixes: rock A's overhang closer (one upright screen), band tops equal, rock stills re-shot.
- 3:16 PM: LANE LOOK 3. DIRECT-39 job 5 b606334b0 diff OPENED (level39.ts +15 -9: six single petals 8600-18300; his collar reply on
  want:cub:beside floor 15800; a glow pool at 19215 under the lit rim) and its stills LOOKED AT (x19250 landing and ledge both ways:
  lit, Pokey clear; petals 14200/15700: single petals on open ground). REPORTED on its branch: castBots 1-40 both 40/40 every line,
  0 dark.unlit, 0 rescues; traces BAR PASS both shapes (reply lag 269/177); drawcheck 3-9 PASS; lock 101/102 only 3-9. ENG-W4 job 1:
  both merges pushed (e8a379844, 764d498af), the lay.ts merge kept both sides (CHECKED in the merge diff); its bar running. FOUND by the
  lead: ENG-42A's Beat.gusts pushes a 'wind' zone that 11c's new lay.ts-held test will catch at merge (3): ENG-W4 told to teach the
  reader gusts->'wind' in that merge (test only). Lane look 4 armed for 3:46 PM.
- 3:17 PM: DIRECT-39 job 5 FINAL 303b8e1ed (code b606334b0 + 5e5f427b7; src diff = level39.ts, directLevel39.test.ts, stageSheets.ts
  only: REPORTED). REPORTED counts: castBots 3-9 1-40 both 360/360, 0 rescues, 0 dark.unlit, min 157.3 s; lock 101/102; drawcheck 3-9
  PASS; traces PASS both (reply lag 269/177). The lead LOOKED at the collar card and the reply both ways: the reply now comes ~9.7 s
  after Dot's card, the cub off screen, reading as his thought on his way: ACCEPTED; carried engine item: a want's 'walk' waits while a
  card about it is up (then the reply can be instant). accept.ts FAIL: no '# unit 303b8e1ed' log -> DIRECT-39 runs the whole unit suite.
- 3:26 PM: DIRECT-41 REPORTED: castBots s1-10 both 90/90, 0 rescues, adult min 113.4 s, expert median 136 s (grown); overhangs 240 up (300 hid
  under the HUD sideways). Its first unit run: 3 reds holding the OLD 4-1; climbTime.test:38 and directLevel32.test:46 replaced (accepted);
  firstTimerBot.test:125 (the old 4-1's knot pulley lift room) RULED (a): ENG-W4 job 1d re-hosts the case on a lift-room toy (planted),
  no live stage moves. CARRIED engine cleanup: delete the dead old-builder paths once their levels are direct (protoStage plan '4-1' cliff,
  plan '3-9' ring, plan '1-9'), re-hosting their pieces on toys (11d's ring fixture then moves to a toy).
- 3:38 PM: DIRECT-41 REPORTED: upright, rock A's shadow + overhang + Pokey in one screen (its round-3 stills 04-06); SIDEWAYS the overhang
  slab (240 up, over the 214 flown climb) sits partly behind the progress bar (sideways HUD band ~118 world px over 540 shown). RULED (c):
  an ENGINE camera job, sideways framing that shows a laid overhang over him (one fix for every overhang level), planned for ENG-CAM39
  (the 3-9 camera's builder) on its own branch from ENG-W4's job 1 hash once 11e/11d are done; (b) placing the shelter to dodge the HUD
  REFUSED. DIRECT-41 names it rough until then; its final sideways overhang stills after (c).
- 3:45 PM: ENG-W4 job 1 checkpoint REPORTED on 764d498af: merges both kept (cast.json the exact union; calibration regenerated), tsc,
  generality, knowncheck PASS, coveragecheck only pangolinMum; lock 98/102, only 1-1/3-1/4-1/4-6 (3-9 identical); castBots 3-9 1-12 base =
  head; toys 4-81..4-89 PASS, 2 time-only diffs traced to ENG-LIP's lip fix. Touched set + drawcheck running. ENG-CAM39 11e PUSHED
  7e5c04475 (49 min); diff OPENED by the lead: W39_BODIES skipped in stageAnims; keys 'w39' (stagePainted39: W39 bodies, leads, a kit pup)
  and 'friends' (parades, halls, chimneys) read from what a stage lays; STAGE_DRAWS['3-9'] = jaguar, w39, friends. REPORTED: stageSheets
  9/9 (plant 8/9), preload tests 53/53, registrycheck PASS, fresh-page: 0 of 11 w39 pictures missing after the card both shapes. Honest
  limit: the page check could not catch the plant (the title card outlasts the load); stageSheets.test is the guard. REL told: take
  route39's stageSheets row over DIRECT-39's; drawcheck 48 now RE-RUNS (shared preload files changed).
- 3:50 PM: LANE LOOK 4. ENG-CAM39 11e fresh-load stills LOOKED AT: no stand-in in either shape. The dark shape at the lower left of the
  after-card still is the painted cave wall at the world's left edge, not a stand-in. JSON: w39 not yet baked under the title card,
  then 0 missing after the card. 11d GREEN at 34f8b6955: diff OPENED (the ring test builds its stage from protoStage's ring plan under
  RING_FIXTURE, restored after; same assertion; no skip). REPORTED: base 1/2 -> 2/2; plant (knockOut counts id < 9000) 1/2, reverted 2/2.
  Its engine.ts plant was live ~30 s while 11e's touched set ran in the same tree: green stands, red re-runs. REL-1213's import walk
  (CHECKED by its report, not by the lead): castBots, firsttimer, validate and world1 reach sheetWarm/w39Art/friendsArt, and clipcheck
  serves the whole app. So none of the four carries; all re-run (~40 min). Its dry run of both deltas: one conflict, stageSheets '3-9',
  resolved to route39's side whole (byte-identical to 7e5c04475), tsc 0. RULED: pre-apply 303b8e1ed + 34f8b6955 in scratch and run
  the quick sight now; it carries to the finals only on an empty src/tools diff. 3-9's time holds (6:30-8:30 PM, likely the later half).
- 3:53 PM: REL-1213 SCRATCH b2ffa2c67 (nothing pushed): on b545925fe, 7d034fe98..303b8e1ed applied clean, then 7d034fe98..34f8b6955 with
  the one ruled hunk (stageSheets '3-9', route39's side whole, asserted by script; resolved file == 34f8b6955's). Its src/tools change
  list matches the lead's own diff of 7d034fe98..34f8b6955 (CHECKED). Running there: tsc, the quick sight (18 files), coveragecheck,
  registrycheck, and lock --intended 3-9. RULED: the lock carries to the finals on the same empty src/tools/scripts/package diff as
  the quick sight; then the freeze push at once. Brief for ENG-CAM39 job 12 (the sideways shelter camera) committed: briefs-1214/eng-cam41.txt.
- 4:01 PM: ENG-W4 job 1 CLOCK: its touched set on 764d498af is 490 test files (63 changed sources), 264/490 after 62 min, 0 fails (REPORTED;
  1 TODO not-ok R-165.312 inherited). It ends ~5:00 PM, past the 4:41 PM hard stop. RULED: let it run (nothing cut from the bar), then
  drawcheck; the hash ~5:15 PM; the overrun goes in its REPORT. So nobody waits: DIRECT-41 creates t-direct-41 NOW from 764d498af (job 1's final
  code), and ENG-CAM39 job 12 branches from it too. Any code past 764d498af in the final gets named and merged. ENG-W4 REPORTED in its tree,
  not yet committed: 1c DONE (SkillLearned.tsx kept the old SVG banner in .clr-ribbon; now ClrRibbon; skillCardRibbon.test RED/GREEN);
  1b DONE (mist fill from the band's last dense row; tools/inspect/mistFoot.mjs on new toy 4-88 reads real pixels: RED on the old piece
  (rock 28-62 vs band 175-230), GREEN both ways); 1d IN PROGRESS: toy 4-80 re-hosts the lift-room case GREEN, but the planted fault is
  not yet red on the toy. Told: not done until it is.
- 4:02 PM: DIRECT-41 t-direct-41 PUSHED f4a889968 = 764d498af + its 7 commits (one registry-line conflict, both kept; tsc clean: REPORTED).
  Done locally: directLevel41 11/11, castBots 1-10 both 90/90, min 113.4 s, paint/coverage/knowncheck PASS, lines trace PASS adult N up
  119.8 s, kid E side 115.1 s, 0 lives. Running on the base: the full unit suite and castBots 1-40 both. NEW END ACCEPTED: the bar ~5:00 PM,
  the final after 1b-1d ~5:45 PM (about 3 h against 2 h; the cause is the base's long check and the camera job), the camera stills
  ~15 min after the camera hash. Upright final now.
- 4:16 PM: REL-1213 SCRATCH b2ffa2c67 ALL GREEN (REPORTED, logs REL-1213/refreeze/*-b2ffa2c67.txt): tsc 0; quick sight 155/155; coveragecheck PASS;
  registrycheck PASS (171 s); lock vs main db2b3351a --intended 3-9 101/102, only 3-9. ENG-CAM39 11e logs 5f75e81d8: touched GREEN (14
  files 90/90), drawcheck 3-9 PASS both ways (REPORTED); 34f8b6955..5f75e81d8 = 2 log files only (CHECKED). DIRECT-39's whole-suite run for
  accept.ts (started 3:18 PM) still running. RULED: FREEZE NOW, side by side as with M3 this morning: b2ffa2c67 + route39's 11e logs, the
  freeze push without [skip ci], CI and the re-run list start now. The lead's two accepts run beside it; either failing, or either
  final adding code, stops REL at once. Later accept logs stay on the lane branches. Saves ~30-45 min.
- 4:17 PM: DIRECT-41 t-direct-41 OPENED: 9 commits past 764d498af; code = level41.ts (+317), directLevel41.test, registry, dotLinesData +1
  row, stagePlan, climbTime/directLevel32 test swaps. d724a7860's castBots 1-40 rows READ (CHECKED): 359/360, child Easy seed 8 RESCUED at
  the master climb (fell back 8x at x6632, vine 7234 no way on, 2 rock hits) = a RED; sent back to classify (level data vs engine/bot).
  Times hold the 4-1 bar: 0 runs under 100 s, adult E median 113.3 s, adult N 117.5 s. Round-1 stills looked at: the mist's hard grey
  foot (1b) and the missing sideways shelf (camera job) are both already owned.
- 4:18 PM: 3-9 FROZEN. REL-1213 pushed e0b7ba89a on release-0.10.11 without [skip ci]: M4 974b23dfb (7d034fe98..303b8e1ed, applied clean)
  + M5 (7d034fe98..5f75e81d8, the one ruled stageSheets hunk; the file == 5f75e81d8's). The carry line: `git diff --stat b2ffa2c67 e0b7ba89a
  -- src tools scripts package*` EMPTY (REPORTED; b2ffa2c67 was never pushed, so the lead cannot diff it: a first claim here that he had was WRONG, his command
  had failed). CHECKED instead, file by file: every src/tools file the two lanes changed is byte-identical in e0b7ba89a to its lane's final
  (route39 5f75e81d8: 11 files; DIRECT-39 303b8e1ed: level39, directLevel39/groundwork/thread tests), and stageSheets.ts is route39's (the ruled side). CI
  49394878716 queued on e0b7ba89a (CHECKED). Then dea03d052 = REL's logs [skip ci], reference/ only (CHECKED). Re-run list started: drawcheck
  48 alone, drawcheck 3-9, castBots 3-9 1-40 / 2-1 / 2-7 both, validate+world1, the builds + chunkcheck, build:store, clipcheck,
  sayspage, then the test link + smoke and 4 page plays.
- 4:20 PM: ENG-CAM39 ACCEPTED: `accept.ts t-eng-route39 34f8b6955 --kind engine --base 7d034fe98` PASS (touched 30 files 296/296; lock
  102/102); the tip e26902c62 is logs only (code diff 0 lines, CHECKED). JOB 12 GO (the 4-1 sideways shelter camera). DIRECT-41 CLASSIFIED
  child Easy seed 8 (REPORTED, traced): the CREEP, not the master (x 6632-7234 = the creep's pit). The child walks down the catch's stair
  into the catch and heads for the far side, never back up to the root. (a) the stair invites a walk-off; (b) the bot never heads back to a
  root's start from a dip (firsttimer.ts:2918). RULED (2): the creep uses Beat.softWater (3-2's proven soft catch: a miss splashes him back
  onto the near lip, no life); the hops and the crumble keep their ledges. Bar: stills of a miss both shapes that SHOW what caught him;
  castBots 1-40 both 360/360, 0 rescues. CARRIED engine item: the bots' go-back skill (a catch stair is fair design elsewhere).
- 4:21 PM: LANE LOOK 5 (most of it done in the last half hour, above). ENG-CAM39: accepted; job 12 started 4:20 PM (budget to 5:35 PM).
  DIRECT-39: its whole-suite log not yet pushed (the run started 3:18 PM, timeout 90 min); its accept follows, beside the release. REL-1213:
  frozen e0b7ba89a; CI 49394878716 running (CHECKED: test 5-6 and paintcheck started, the rest queued); local re-runs running. ENG-W4:
  764d498af, touched set to ~5:00 PM, hash ~5:15 PM (ruled). DIRECT-41: opened at 4:15 PM; the soft-water creep is in hand. 3-9's time
  holds. Lane look 6 armed for 30 min.
- 4:23 PM: DIRECT-41: softWater NOT laid (REPORTED: the engine's waterY is one world-wide line, engine.ts:3375/3340; 4-1's start lies 2,900
  px below the creep, so a miss would fall ~3,400 px through the white: the vanish-and-pop). A soft pool at its own height is NOT
  ordered. Instead, in data: a low rock CURB (40x50) at the cut ledge's broken end, under the root's start (a walk ends at it; the root
  is the way on); the catch ledge and its stair stay. REPORTED on 874686450: castBots 1-40 both 360/360, 0 rescues, child E 8 passes,
  adult min 112.9 s. CURB ACCEPTED on two conditions shown in stills: it is a PAINTED catalog piece (named), and it reads as the ledge's
  broken end, not a box set on top.
- 4:28 PM: ENG-CAM39 job 12 checkpoint t-eng-cam41 497352194: diff OPENED (engine.ts +15: shelterFrame joined to camFrame sideways, keyed on
  proto.w4.rocks; cameraFollow.ts +31; shelterCamera.test). REPORTED: test base 0/4 -> 4/4, plant 0/4; tsc, generality; touched 45 files
  257/257. 4-1's two shelters (240 up) found in a scratch merge. Asked: try the rule in both shapes; if upright frames are identical, drop the
  sideways-only gate (one rule, no shape test). Running: lock, camera trace (1-1, 3-9, 4-82, 4-83 both ways), drawcheck, 4-1 stills.
- 4:36 PM: DIRECT-41: curb condition 1 MET (REPORTED + its footingOf scan: the curb is a moss_stone block drawn as World 4's painted bank,
  w4#lip/fill/end, as every 4-1 ledge; 63 painted-bank, 0 code terrain). It REPORTED its own rough spot: where two lips meet over the cut
  ledge's end, lip A's root end shows a hard vertical cut with a dark rectangle (the LIP_ROOT chunk is 60 wide, not read as rock); the
  overhangs' joints are milder (ENG-41A named it in its toy). The lead will pick from PICTURES: 09a/09b pushed, then one joint still each
  for (i) a ~190 rock mass (the claw toy 4-82's proven use) and (ii) an 80 px lip overlap; (iii) a new painted piece only if neither reads
  as one broken ledge. Also in data: the creep mist's top up 50 px (the catch steps sit in the white); the stills script's MISS frames now
  let go.
- 4:41 PM: 3-9 RELEASE (e0b7ba89a): CI 49394878716 at 15 success, 0 red, 15 running (CHECKED by job list). REL REPORTED: test (5)
  914/914 (#5 petals, #6 ring GREEN), test (2) 896/896 (#1-#3 GREEN), the gates job green (coveragecheck PASS = #4, clipcheck, knowncheck,
  generality 26/26, chunkcheck), gates/drawcheck green. Local: drawcheck 48 alone PASS, drawcheck 3-9 PASS, castBots 3-9 1-40 both 360/360,
  0 rescues, 0 under 120 s, 0 dark.unlit (#7 GREEN; vs freeze 1 only the two unlit rows differ), castBots 2-1 + 2-7 216/216 row-for-row
  identical to freeze 1; validate+world1 41/50, the same 9 known fails as freeze 1 (validate.test is not in CI; carried under Next 4,
  ENG-ROUTE); BASE_PATH build + chunkcheck PASS; build:store PASS. Running: clipcheck, sayspage, then step 8 (test link + page plays).
- 4:51 PM: DIRECT-39's whole-suite run 1 (3:18-4:48 PM) hit its own 90 min cap at test 3074 (exit 124): a CUT, not a pass (REPORTED; 0
  real reds to there, the TODO R-165.312 only). Its run 2 (4 h cap) STOPPED by the lead: at 303b8e1ed alone the suite cannot end green
  (rollGuard 3-9, ringKillsCounted, stageSheets, the registry test are fixed on route39 only), so accept.ts would refuse it after ~2.5 h
  by design. RULED: DIRECT-39 is accepted BY HAND on release CI 49394878716's whole unit suite (deploy.yml's 6 test shards on e0b7ba89a,
  which holds its level files byte-for-byte, CHECKED 4:18 PM) when all shards are green; logged that way, as ENG-FALL was by hand.
  CARRIED tool item: accept.ts cannot pass a level whose own reds are fixed on an engine lane (accept such a level on the combined head).
  REL 4:48 PM REPORTED: CI 21/21 success so far (test 6 991/992 + 1 TODO, the 4-3 boulder; #10 GREEN); clipcheck PASS (83 known).
- 4:53 PM: DIRECT-39 DONE, idle (run 2 stopped; run 1's cut log pushed as a reference note 18c9d5bbc, no `# unit` line). 4-1 LIP JOINT: the
  lead LOOKED at DIRECT-41's compare sheets (joint/compare-*-now-ii-i.jpg, 299d6eaa3): NOW and (ii) show the lip root's hard vertical
  cut + dark rectangle; (i) is a short blue box, worse. NEITHER ships. The lead opened ledge-lip.webp: its root end is painted to sit
  against a face (gorgeFaults). ONE more data try (iv): the roots in a TALL gorge-face column rising out of the view (a rock outcrop, not a
  floating slab), ~120-190 wide, both shapes + the overhang joint. If it fails, the lead paints (iii) a lip root cap (HF, logged in
  HF-SPEND). DIRECT-41's full stills and lock carry on meanwhile.
- 4:54 PM: LANE LOOK 6. REL: CI 49394878716 23 success, 0 red, 7 running (test 1, seedlists 1-3, 5-7) (CHECKED). DIRECT-39: by hand on CI
  (ruled 4:51 PM). ENG-W4: hash ~5:15 PM. ENG-CAM39 JOB 12 DONE in 33 min (t-eng-cam41 440b8fe2d, code 497352194; REPORTED: test 0/4 -> 4/4,
  plant 0/4, touched 45 files 257/257, lock 102/102, camera trace identical on 1-1, 3-9, 4-83 both and 4-82 upright; 4-1 sideways y step
  <= 11, no zoom change; drawcheck 4-1 + 3-9 PASS). Shape gate KEPT (upright moves up to 322 px without it). The lead LOOKED at side-sheet
  (48 frames) and up-s1-under-03: the roof is under the band, him whole. FAULT seen: Dot's card hides the shelf it names ("Under the
  ledge, quick!" over shelter 1's left half; the trunk card over shelter 2's end) -> JOB 12b GO: the guide's keep-outs take the shelter
  box (as job 2 did for wants), RED/GREEN + plant + the bar; 40 min, hard stop 1 h. The upright still also shows DIRECT-41's lip joint
  (in hand). DIRECT-41: lip joint try (iv) running. Lane look 7 armed.
- 5:08 PM: LEAD paint 4-1 lip root DONE: kept knot-s37 as reference/art/hf41/cut/lip-root.webp (LOOKED at takes-41c.jpg and check-41c.jpg on a bare root; slabs float, other knots read as pillars). Sandbox 6b2066ef TERMINATED, ~8 min, ~$0.37 ESTIMATED, balance ~$21.05. Wiring is ENGINE: brief briefs-1214/eng-cam41-j13.txt for ENG-CAM39 after 12b's accept (drawn art only, decided from what the level lays; DIRECT-41 lays nothing).
- 5:08 PM: REL-1213 (REPORTED 5:05): CI 27/27 green so far, 4 running; test link built + smoke OK, not published; page plays 1-3 SHRINE ~170-174 s, 0 lost, 0 rescues, 0 errors, BAR PASS; play 4 running. sayspage CANNOT RUN (not a pass; see REL). ENG-CAM39 12b (REPORTED 5:02): fd96a953f, her keep-out is the shelter's ROOF not the whole box (reason given), test 4/6 -> 6/6, plant 4/6; checks running.
- 5:10 PM: DIRECT-39 ACCEPTED BY HAND (CHECKED): CI 49394878716 on e0b7ba89a, test (1)-(6) all success (30/31 jobs success, seedlists (2) running); e0b7ba89a's src/tools equal each lane's final file by file (checked 4:3x); the release adds NO todo/skip/KNOWN vs origin/main (git diff of *.test.*); the 5 todos it carries are all on main already. sayspage CANNOT RUN for a stage without a giant: the known tool gap (carried, item 5), not in gates.yml.
- 5:15 PM: ENG-CAM39 job 12b ACCEPTED (CHECKED): "accept: PASS ENG-CAM39 engine head fd96a953f: touched job12/touched-fd96a953f.txt (45 files, # tests 259 # pass 259 # fail 0); lock job12/lock-fd96a953f.txt (lock: 102/102 stages unchanged)". The lead LOOKED at stills12b/side-sheet.jpg: shelf clear under both shelters sideways, card bottom-right (s1) / bottom-left (s2). JOB 13 (lip-root cap) GO from 7d16e1516, 1 h, stop 1 h 30. ENG-W4 (REPORTED 5:07): job 1 code unchanged at 764d498af, reds all inherited, final ~5:35; 1d red on its toy. Test link built from e0b7ba89a in the lead's worktree (EXIT 0, 428 files); the lead's own play next, then publish.
- 5:17 PM: REL-1213 END, 0.10.11 GREEN on e0b7ba89a. CHECKED by the lead: CI 49394878716 31/31 success; release tip bb9a3f011 differs from e0b7ba89a only under reference/ (git diff empty outside it). REPORTED: suite 5,574, 0 fail, 3 todo (the same three as 0.10.10); page plays 4/4 to the shrine, 0 lives lost, 0 rescues, 0 errors; drawcheck 48/48; castBots 3-9 360/360 both. CANNOT RUN (not passes): sayspage 3-9 and seedlist 3-9 (a direct stage has no giant and no list); Play Store items 4 and 8 (no phone). The lead LOOKED at the adult-sideways sheet: the end card's 0:00 / 0 is the count-up's first frame (StageCleared uses fx/countUp.ts). The lead's own play (kid normal sideways) is running; then publish the test link.
- 5:18 PM: ENG-W4 job 1 NOT ACCEPTED (CHECKED): accept.ts FAIL on 764d498af (no touched log and no lock log in accept form; its touched run was split over 3 runners with watchers killing children: 107 killed + 6 red). Overran 156 min against 75 (hard stop 120, approved at 4:01). The 6 reds are not passed as 'inherited': the four 3-9 reds + coveragecheck pangolinMum clear with route39's merge; mixer/stumps + mixer/support are to be found and fixed on the W4 line. ORDER sent: 1b/1c/1d commits; merge route39 34f8b6955; fix the mixer two; ONE accept-form touched log + lock; then job 2 (feather). Not due tonight. No code past 764d498af, so DIRECT-41 and ENG-CAM39 merge nothing.
- 5:20 PM: THE LEAD'S PLAY of 3-9 on e0b7ba89a (CHECKED, vite dev, DIRECT-39's taps-on pagebot, kid Normal SIDEWAYS, a case REL did not run): SHRINE 181.1 s, lost [], 3 hits, 0 rescues, 0 page / 0 console errors; every new 3-9 line said; the lead LOOKED at all 12 stills + the end (leadplay39/kidN-side-sheet.jpg). TEST LINK PUBLISHED from e0b7ba89a's build: version 1797286808-d46f, 10 files changed + 9 stale removed, 429 files; build.py --published run. 3-9 READY FOR MATT'S PUSH (PR release-0.10.11 -> main with REL's PR-BODY.md; check `git diff e0b7ba89a <PR head>` outside reference/ is empty first).
- 5:21 PM: Matt told 3-9 is READY FOR PUSH (3 stills from the lead's play, the new lines, CHECKED vs REPORTED, what was not run). ENG-W4 (REPORTED 5:20): 1c 4fe501db5, 1b 40facce95, 1d 208c1022f pushed, each RED/GREEN; merging route39 now. ENG-CAM39 job 13 (REPORTED 5:20): da8ba1e4e, lipRootCaps rule (a face holds a root only if a solid covers the lip's depth and runs 97 px past it); 4 caps on 4-1, none on the claw toy; 7/7, plant 1/3; checks running. The lead asked why lip-root.webp is 6.6 KB (the painted file is 36.8 KB): it must keep the lip's pixels per world px and read 'ready' in the catalog.
- 5:25 PM: DIRECT-41 (REPORTED 5:24): creep miss shown at aef01a826 (pics-r7), mist now 150 under the line; castBots re-running. The lead LOOKED at 11a-c: he shows on the catch and the stair reads; the mist foot (dark strip + flat pale block, worst upright) remains until 1b is merged. NEW END by the lead: merge t-eng-w4base 2b566cb93 now, t-eng-cam41 after job 13's accept (~6:15), final on the merged head by 7:00 PM (stop 7:30); 4-1 ships tomorrow. ENG-W4 (REPORTED 5:23): route39 merged at 2b566cb93 (zones reader RED/GREEN 21/21, coveragecheck PASS); on the mixer two. ENG-CAM39 (REPORTED 5:23): lip-root.webp is the painted file (409x400, 36,784 bytes; '6.6 KB' was a misread), row 'ready' at ee29e6c51; touched vs fd96a953f 555/555.
- 5:26 PM: LANE LOOK 7 (CHECKED, each branch tip opened): release-0.10.11 bb9a3f011 (reports only; READY FOR PUSH since 5:21, waiting on Matt); t-eng-cam41 ee29e6c51 (job 13, lip-root file identical to the painted one by cmp; checks running; budget 6:15, stop 6:45); t-eng-w4base 2b566cb93 (route39 merged; on the mixer two; job 1 not accepted on log form); t-direct-41 aef01a826 (creep stills LOOKED; merging; final by 7:00, stop 7:30). All four items of look 7 done. Re-armed trig_014gms9p7rEsgvFZQQW3EHJz for 5:57 PM (look 8). 3-9's time to Matt: unchanged, ready now.
- 5:32 PM: ENG-W4 (REPORTED 5:29/5:33): mixer two fixed by a cherry-pick -x of ENG-CI 639143f1f (21b2a1648; red on main db2b3351a already, fixed on the release, 5/5). Blocked on petals 3-9 (DIRECT-39's job 5 data is on the release, not the W4 line). RULING: merge the frozen release e0b7ba89a --no-ff into t-eng-w4base (what goes to main), take the release's side on overlaps, then the one accept-form touched log + lock. validate.test 40-43 red on e0b7ba89a too = the known 9 under ENG-ROUTE (not in CI).
- 5:38 PM: ENG-W4 merged the frozen release: ae51d398c (12 conflicts, each 3-way on its own 3-9 state; tsc 0, REPORTED). CHECKED by the lead: every src/tools/scripts file that differs from e0b7ba89a (103) is one the W4 line itself changed since main db2b3351a; no file differs otherwise. One accept-form touched log (503 files) + lock on ae51d398c running, ~2 h (~7:40 PM). DIRECT-41 should take ae51d398c rather than 2b566cb93 (told).
- 5:42 PM: DIRECT-41 (REPORTED 5:44): merged ae51d398c at 398126677 (no conflict, 11/11); suite, castBots, lock running. The creep band's hard vertical end (11c sideways) is the band's own end: ENGINE. Queued ENG-CAM39 job 13b (brief briefs-1214/eng-cam41-j13b.txt: feathered band ends from the painted mist, no fade over the pit; 40 min, stop 1 h) after job 13's accept. If it lands after DIRECT-41's 7:00 final, the band-end stills are re-shot on the merge before 4-1 ships.
- 5:47 PM: ENG-CAM39 job 13 (REPORTED 5:45: ee29e6c51, 7/7, plant 1/3, touched 555/555, lock 102/102, build/chunk/art/clip PASS, drawcheck 4-1 PASS). The lead LOOKED at its cap stills: the cap stands ~120 above the shelf like a stone column and hides the short lip. LEAD'S ERROR: the sizes.json note said 'foot ~70 below the lip's top'; corrected at d35ad1675 (150 tall, centre ~70 below the top). Fix sent before the accept. Then 12c (Dot's card on shelter 1's roof sideways at x 1996: the re-place tries only a few spots; 30 min, found by ENG-CAM39 in its own 12b) and 13b (mist band ends).
- 5:58 PM: LANE LOOK 8 (CHECKED, tips opened): release-0.10.11 bb9a3f011 unchanged, no PR open, waiting on Matt. t-eng-cam41 97dd8b7b0 (job 13 fix on a4255b204, logs landing). t-eng-w4base 8353debe7 (lock 97/102, 5 intended; touched running to ~7:40). t-direct-41 01d36f397: the lead LOOKED at mistfoot-before-after-upright: the dark strip and flat grey block under the white are GONE with 1b; the white now runs down into a soft pale fill (a faint line where the band meets the fill, minor). Re-armed look 9 for 6:28 PM.
- 6:02 PM: ENG-CAM39 job 13 (cap fix) ACCEPTED (CHECKED): "accept: PASS ENG-CAM39 engine head a4255b204: touched job13/touched-a4255b204.txt (61 files, # tests 555 # pass 555 # fail 0); lock job13/lock-a4255b204.txt (lock: 102/102 stages unchanged)". The lead LOOKED at stills-fix upright caps 1-2: the cap now sits at the lip's grass and reads as the ledge's end, BUT its dark rubble foot hangs in the air under the shelf. The lead RE-CUT the painted file (same 409x400 box, rubble cleared, foot faded, graded to the lip's rock; check-41c-v3.jpg); ENG-CAM39 swaps the asset as its own commit before 12c. DIRECT-41 merges a4255b204 now.
- 6:04 PM: DIRECT-41 STOPPED (right call) on an ENGINE merge conflict: t-eng-cam41 a4255b204 vs ae51d398c in gorgeArt.ts (docs) and gorgePiece.ts (imports + the mist layer that 1b rewrote). RULING: ENG-CAM39 (a) swaps in the re-cut cap, (b) merges t-eng-w4base ae51d398c into t-eng-cam41 keeping 1b's mist and adding the caps, (c) 12c, (d) 13b on 1b's mist; one touched + lock vs ae51d398c on (d)'s head, accept --base ae51d398c (~7:45-8:00). DIRECT-41: 7:00 PM becomes a CHECKPOINT on f2d7069f0 (castBots 360/360, drawcheck 4-1 PASS, r8 stills REPORTED); its FINAL runs on the one merged head, tonight if by ~8 PM, else first thing tomorrow. 4-1 ships tomorrow either way.
- 6:07 PM: ENG-CAM39 on the order (REPORTED 6:05): swap e3a38c267 (lip-root.webp = the lead's re-cut, cmp identical, 32,656 B); 12c a66852baf (placeBubble `must` = the card's own subject, the wants + the shelter roof, cost 5e6 between the law's 1e6 and the HUD's 1e7; shelterCamera.test 6/8 -> 8/8, plant 6/8, tsc 0, generality PASS). CHECKED by the lead: merge 67898318f = e3a38c267 + ae51d398c; vs ae51d398c only this line's 12 files; gorgePiece.ts adds the import union, the caps field and the caps loop in 'world'; the 'front' mist block is untouched. Next: 13b on 67898318f, then ONE touched + lock vs ae51d398c, plus stills (caps, band ends, card at x 1996 sideways). The run vs a4255b204 is superseded.
- 6:09 PM: ENG-CAM39 13b HEAD 6a8cfacc6 on 67898318f (REPORTED: mistEnds.test red on 67898318f (no MIST_END), fix 10/10 with gorgeArt + lipRootCap, plant (a hard end) 0/2, tsc 0, generality PASS). The lead READ the diff: inside x0..x1 nothing changes; past each end 180 px of the band's own columns plus the fill, faded along an uneven smoothstep edge; the bake is cached per key (gorgeArt.ts mistEnds Map), not per frame. Its one touched + lock run vs ae51d398c is running, then the stills. The lead's merge-tree of t-direct-41 f2d7069f0 with 6a8cfacc6 is CLEAN; DIRECT-41 told to wait for the accept.
- 6:16 PM: MATT 6:15 PM: "We have 40% left over the next day and half... Let push harder" (read as: his usage left before it resets; use it). PLAN: four lanes full through the night, the lead's looks every 30 min all night. NOW: ENG-43A (4-3's pieces: the wall check's bottom, the bud, the shade, no soft lock, the bots' patience skill, Meeca's leaf) from ae51d398c on t-eng-43a, xhigh, brief briefs-1214/eng-43a.txt, 3 h, stop 5 h. The lead paints 4-3's art tonight (hf43). ~8 PM ENG-CAM39 accepted -> DIRECT-41 final -> REL-41 overnight (4-1 ready for push in the morning). ENG-W4 accepted ~7:40 -> job 2 the feather -> DIRECT-42 tonight (4-2 to release tomorrow). 3-9 still waits on "push" (not read into 'push harder').
- 6:18 PM: ENG-43A STARTED: session_01FhBbYKvXce9hXbDGWSrXVf (Opus 5.5 xhigh, tags engine), t-eng-43a from ae51d398c, plan due ~6:45 PM. Lanes: ENG-CAM39, ENG-W4, DIRECT-41, ENG-43A (4). Matt told the plan (aims, not dates: no registration check run by the lead yet for 4-2/4-3). The lead paints 4-3's art next (hf43, spec-43a).
- 7:01 PM: ENG-CAM39 13b ACCEPTED (CHECKED, the lead ran accept.ts from wt-accept b70dfd33d): "accept: PASS ENG-CAM39 engine head 2e2f92cc6: touched job13b/touched-2e2f92cc6.txt (113 files, # tests 923 # pass 923 # fail 0); lock job13b/lock-2e2f92cc6.txt (lock: 102/102 stages unchanged)". The lead LOOKED at before/after sideways band 0 (hard cut -> a soft fade; reads a little airbrushed, a painted mist end is a later art call), caps-upright-sheet (the caps read as the ledge's end; foot no longer hangs) and sideways cap 3. ROUGH, not shippable as is: a dark see-through box beside him at cap 3 (x ~7924, both shapes); the shelf underside's hard ruler bottom under caps 2-3 upright; band 2's light strip. JOB 14 GO (briefs-1214/eng-cam41-j14.txt, 45 min, stop 1 h 15). DIRECT-41: merge 2e2f92cc6 now, run the final's heavy runs; job 14 (draw-only) merges after, then drawcheck + stills on the last head. LANE LOOK 9 (6:28-7:00): release-0.10.11 bb9a3f011 unchanged, no PR (waiting on Matt); ENG-W4 touched running; ENG-43A logic head dbdb6daaf (rises field in place of art==='bud', plants 8/8, accept-form touched 434 files running). HF: the painting sandbox for 4-3's art asked for approval three times and was closed unanswered (no spend). It waits on Matt's tap.
- 7:08 PM: DIRECT-41 checkpoint (REPORTED 7:03, REPORT.md on t-direct-41): f2d7069f0 castBots 360/360 0 rescues, lock 101/102 (4-1 only), drawcheck PASS both, suite cut at 3,050 with 0 fails (TODO R-165.312 only). Merged 2e2f92cc6 -> dea185fcf (tsc, directLevel41 11/11, coveragecheck, knowncheck, registrycheck clean); final's heavy runs going (60-90 min). ENG-W4 (REPORTED 7:10): its accept-form touched log on ae51d398c will carry validate.test 40-43 + world1.test's known fails (ciTests.known.json, no CI workflow runs them, owner ENG-ROUTE; reached its list via ENG-CI 639143f1f). RULED (A): accepted BY HAND on proof that the reds are exactly those, the same on b0b5e3613 and e0b7ba89a (inherited.txt); then job 2 (the feather) at once.
- 7:16 PM: ENG-W4 JOB 2 (the feather) GO 7:13 PM, code aa9c544b2 (REPORTED: featherArt.test RED old dart / GREEN painting, 40/40, tsc 0). The lead LOOKED at 4 of its stills: the painting reads but is small and grey on grey; w4-far's own painted feathers (CHECKED in the backdrop file) sit near it. LEAD'S ART CALL: keep 64x16 (the story line: 'as long as Pokey's whole arm'), add a soft warm glow under it while it drifts and lies (code-drawn touch, alpha <= 0.45). Dot's tip card over the story panel (4-84 sideways cuts the narrator's line) -> ENG-CAM39 job 15 after 14 (briefs-1214/eng-cam41-j15.txt). The let-go in view both shapes -> DIRECT-42's brief.
- 7:21 PM: ENG-W4 feather glow 1b7549d6a (REPORTED: featherArt test 2 RED/GREEN 2/2). The lead LOOKED at upright drift (crop) and sideways lying: a faint warm halo; the feather reads dark on the pale mist and on the ledge; small but clear. Accepted as the art call. Job 15 gets case 2 (the card over the drifting feather, upright).
- 7:22 PM: ENG-43A logic head MOVED to 2640f6e8c (REPORTED: Meeca's note was said as a plain line, hidden on Tips; now Dot's laid story line, shown on every help setting; noteRow RED/GREEN; plant 9). Accept-form touched (434 files) + lock --check restarted on 2640f6e8c (~9:30 PM). 4-8 16 rolls pass base and head.
- 7:36 PM: LANE LOOK 10 (CHECKED, tips opened): release-0.10.11 bb9a3f011 unchanged, 0 PRs open (waiting on Matt). t-eng-cam41 2c3247e84 (13b report; job 14 in a scratch tree). ENG-CAM39 job 14 STOPPED on item 1 (REPORTED, traced): the dark box is protoArt.ts pitShade over a 'pit' whose left wall is 4-1's chunk() rock (level41.ts:181, a 124-deep moss_stone floor under each lip pair) painted as a bank (w1Pits.ts:97 paintedBank). RULED: an ENGINE fix in the kit. lay.ts marks a floor that a laid lip's picture covers as the lip's rock, so paintedBank/pitShade skip it (the row has no field for it, lay.ts:90). Only lip stages may move. Not a groundPits rule (that moved 10 stages). Hard stop 8:45. Items 2-3 GREEN on the page (REPORTED: lip bottom step 36.9 -> 6.1 upright; strip 30.3 -> 7). t-eng-w4base 1b7549d6a (feather glow). t-direct-41 f9a42b81e: lock on dea185fcf 101/102 (4-1 only); lines trace SHRINE 120.1 s adult N upright and 115.8 s kid E sideways. 115.8 is UNDER the 2-minute floor: asked for rollGuard 4-1, castBots' fastest and the route model's quick time; a level fix if under 120, never a loosened check. t-eng-43a f903b7f55 (touched + lock on 2640f6e8c in progress). HF painting: still waiting on Matt's tap.
- 7:37 PM: DIRECT-42 BRIEF written (briefs-1214/direct42.txt): 4-2 keeps 'First Glide' + its line; words: the two 'falls.*' panels by id, Dot "I've got you." at the first step-off, the kit's own leaf lesson; skills.ts glide requiredFromStage 4-7 -> 4-2 and the keepsake move go with it (ENG-42A's ruling); the let-go in view both shapes; the 2-minute floor checked early. Starts when ENG-W4's job 2 is accepted and its lane frees (four lanes at most).
- 7:38 PM: 4-1 LENGTH (REPORTED by DIRECT-41, run on dea185fcf): rollGuard 4-1 ok 1, quick 163.0 s on all 10 rolls (floor 100); castBots fastest 116.5 s Normal, 112.9 s Easy, none under 100; medians 118.5 / 114.7 / 133.3. LEAD'S CORRECTION of look 10: 4-1 is a CLIMB, and STAGE-RULES.md:84 counts climbs 20 s short (floor 100 s); the 2:52 PM ruling (no run under 100, quick median >= 1:50) holds, so 4-1 PASSES and there is no data change. 4-2 is not a climb: its floor is 120 (as the brief says).
- 7:44 PM: CONTAINER RESTARTS ~7:30-7:40 PM killed two long runs (REPORTED): ENG-W4's job 1 touched (80%, 0 reds; repeated, ~10 PM) and ENG-43A's touched on 2640f6e8c (823 results, 0 not ok; restarted 7:44, ~9:45 PM). ENG-43A (REPORTED): lock 102/102 vs ae51d398c, plants 9/9, drawcheck 8/8 PASS, 26 stills. The lead LOOKED at 4 (bud lifting, bud at top, the great bud's shut line, the leaf's note on screen): the mechanics read; every bud/leaf is a code stand-in (green pad, stalk, pink petal) as named; the toy's lines are its placeholders. ENG-W4 job 2 code 0597afad6 (same code as 1b7549d6a): touched 3 files 19/19, drawcheck 4-84 PASS; the lead's accept.ts said FAIL: no lock log. Lock + whole-tree inventory/art readers asked. ENG-CAM39 job 14 head 7b1498038 (REPORTED: box/lip edge/strip RED -> GREEN on the page, plants, 13/13, tsc, generality); its checks running.
- 8:16 PM: ENG-W4 JOB 2 (the feather + glow) ACCEPTED (CHECKED, the lead ran accept.ts): "accept: PASS ENG-W4 engine head 0597afad6: touched logs/touched-0597afad6....txt (3 files, # tests 19 # pass 19 # fail 0); lock logs/lock-0597afad6....txt (lock: 102/102 stages unchanged)" + whole-tree readers 39/39 + drawcheck 4-84 PASS both. 4-2's pieces are READY (4-2 builds on 0597afad6). LANE LOOK 11 (CHECKED, tips opened): release-0.10.11 bb9a3f011 unchanged, 0 PRs. t-eng-cam41 59930789d (job 14 stills): the lead LOOKED at before/after sideways box (the dark see-through box at cap 3 is GONE) and upright lip cap 2 (the ruler-straight dark underside now fades); accept-form logs pending. t-direct-41 f059d4f7a (length counts in its REPORT). t-eng-43a 39e6f0204 (touched restarted 7:44, ~9:45). ENG-W4: job 1's repeated touched ~10 PM, then by hand. Lanes full (4); DIRECT-42 takes the first free lane (~9:45-10 PM).
- 8:22 PM: CONTAINERS RESTART ABOUT HOURLY tonight: every lane lost a long run (ENG-W4 ~7:30, ENG-43A ~7:40, ENG-CAM39 ~7:48, DIRECT-41 ~8:12 at 3,080 results, 0 fails). DIRECT-41 re-runs the suite as deploy.yml's 6 shards (~9:15-9:30). ORDER to every engine lane: a run that dies is re-run as chunks, each to its own log, and only a finished chunk (its `# fail` line, EXIT 0) is appended verbatim to the one accept log. accept.ts:45 ending() reads every top-level `# fail N` and counts sums them, so this is the tool's own form. A killed chunk is never appended. ENG-CAM39 job 14: hard stop moved to 9:15 (the restart, not the work); no code change after its stills.
- 8:36 PM: ENG-CAM39 job 14 touched on 7b1498038 vs 2e2f92cc6 (341 files, types.ts pulls in nearly all): `# tests 2844 # pass 2837 # fail 4 # todo 3`. CHECKED by the lead: the 4 reds carry exactly the names of base 2e2f92cc6's validate.test.ts reds 40-43 (route x3, beats x1; job14/validate-base-2e2f92cc6.txt). RULED (a), by hand as ENG-W4's; not a list with the file dropped. Accept waits on its lock check (only 4-1 may move). validate.test 40-43 (ENG-ROUTE's known debt) has now forced a by-hand accept on 2 lanes today: ENG-ROUTE moves up (a lane after DIRECT-42 starts; plan first).
- 8:48 PM: LANE LOOK 12 (CHECKED, tips opened): release-0.10.11 bb9a3f011 unchanged, 0 PRs open (waiting on Matt). t-eng-cam41 893fdc953: job 14 lock on 7b1498038 vs 2e2f92cc6 'lock: 102/102 stages unchanged' (log pushed; REPORTED EXIT 0); the 4-1-alone before/after with t-direct-41 (petals) due ~8:52. t-direct-41 f059d4f7a (length report; sharded suite ~9:15-9:30). t-eng-w4base a424625b7 (job 2 accepted; job 1's repeated touched in progress, ~10 PM). t-eng-43a 3ff4e939b: the one accept log on 2640f6e8c in the ordered form (header `# touched 2640f6e8c... base ae51d398c...`, 434 files); chunks 0 (508/508, fail 0) and 2 (535: 534 pass, fail 0, 1 todo = R-165.312, the known flag-placer todo on main) appended verbatim with EXIT 0; the killed run kept as -LOST (first line not `# touched`). 4 of 6 chunks to go (~9:50). Re-armed look 13.
- 8:55 PM: ENG-CAM39 JOB 14 ACCEPTED BY HAND at 7b1498038 (ruling a; CHECKED by the lead on t-eng-cam41 0b7630157): touched 341 files `# tests 2844 # pass 2837 # fail 4 # todo 3`, the 4 = base 2e2f92cc6's validate.test 40-43 by name; lock-7b1498038.txt 'lock: 102/102 stages unchanged'; lock-4-1-alone-before-after.txt: with t-direct-41's data only `art` moves on 6 lip rocks (ids 3, 64 shelves; 4, 14, 19, 65 joint rocks), petals and every other part unchanged; drawcheck 4-1 PASS EXIT 0; nothing outside reference/ after 7b1498038. The lead LOOKED at after-sideways under caps 2-4 and the upright strip before/after (the strip's hard edge is gone). Rough left: a faint VERTICAL crop line under caps 2/3 (after-upright-under-cap2) -> JOB 14b (briefs-1214/eng-cam41-j14b.txt, 45 min, stop 1 h 15; with the tile-row seam if it is draw code) so 4-1 ships without it; job 15 after. DIRECT-41 told: merge 7b1498038 after its sharded suite (merge-tree CLEAN, the lead), drawcheck + all stills on that FINAL head. 4-1's sideways panels (pics-r8, 10 stills) LOOKED: no Dot card over a story panel, so job 15 is 4-2's, not 4-1's.
- 8:57 PM: REL-41 BRIEF written (briefs-1214/rel-41.txt): 0.10.12 = release-0.10.12 cut FROM release-0.10.11 bb9a3f011 (every 4-1 branch holds e0b7ba89a; Matt merges with merge commits, CHECKED on PR #86), M1 = DIRECT-41's final by SQUASH (t-direct-41's history carries 148 blobs over 1 MiB, ~204 MiB of report pictures, CHECKED by rev-list), M2 = job 14b if in time; the freeze also waits on ENG-W4 job 1's accept. Lock vs e0b7ba89a: only 4-1 + ENG-FALL's 1-1, 3-1, 4-6 may move. REL-41 opens in DIRECT-41's lane when its final lands (~10 PM): four lanes at most.
- 8:58 PM: ENG-CAM39 14b STOPPED on item 2 (REPORTED, the right call): the 'tile-row seam' is the SOIL's 600-unit row join (groundPaint.ts:93; the painted fills in w4.webp do not meet top to bottom; every world's sheet the same), not the gorge face. The lead LOOKED at seam-circled-upright-band1-left-x6656.jpg: faint at phone size, live for weeks. RULED: not 4-1's; an art-file job for all worlds' ground sheets (Next item 5). 14b goes on with item 1 only.
- 8:59 PM: DIRECT-41 suite (REPORTED, 6 shards on f059d4f7a): shard 1 932/930/1 fail, shard 3 1000/999/1 fail; both reds held the OLD 4-1 (green on ae51d398c and 2e2f92cc6 alone, REPORTED). Replaced at 590f352bf; the lead READ the diff: w4RealReach.test.ts now judges a DIRECT level on its own stage (generateStage, the one RealPlay plays) with the check itself unchanged; walkUnderSlot.test.ts's planting moves to 4-6 layout 1 (asserts 0 slots before), 4-1's own asserts kept. Not loosened. merge-tree t-direct-41 x t-eng-43a 2640f6e8c (which also edits w4RealReach.test.ts): CLEAN (the lead). Shards end ~9:30-9:45, then 7b1498038's merge + drawcheck + all stills (~40 min): final ~10:25 PM.
- 9:02 PM: ENG-CAM39 14b code head 575099f29 (REPORTED): the underside fades toward the lip's root (uneven smoothstep, rows below the cap's rock); real-page step at the root upright cap2 23.8 -> 4.1, cap3 23.8 -> 7.0, sideways cap2 34 -> 5.9 (controls 5.7-7.5); tests RED 3/4 on 7b1498038, plant 3/4, GREEN 14/14, tsc 0, generality PASS. Touched 4 files (chunked) + lock vs 7b1498038, 4-1 alone, drawcheck, stills next (~9:45). The lead looks at its stills before the accept.
- 9:20 PM: LANE LOOK 13 (CHECKED, tips opened): release-0.10.11 bb9a3f011 unchanged, 0 PRs open (waiting on Matt). t-eng-cam41 5472e9810: 14b touched on 575099f29 vs 7b1498038 `# tests 14 # pass 14 # fail 0` EXIT 0 (chunked form); the lead LOOKED at before/after upright root cap2 and cap3: the vertical crop line under each cap is gone, the underside now fades in from the cap. Lock, 4-1 alone, drawcheck still to come. t-direct-41 590f352bf (old-4-1 tests replaced, read and approved; shards running). t-eng-w4base a424625b7 (no push since 8:12; job 1's repeated touched in progress, ~10 PM). t-eng-43a 665bcadf0: chunks 0, 2, 4, 1 appended, each `# fail 0` EXIT 0; 3 and 5 to go (~9:50). Re-armed look 14.
- 9:24 PM: ENG-W4 JOB 1 (the World 4 base) ACCEPTED BY HAND at ae51d398c (ruling a; CHECKED by the lead on t-eng-w4base bc3d84513): touched (accept form, first line `# touched ae51d398c... base b0b5e3613...`, 504 files) `# tests 3864 # pass 3849 # fail 11 # todo 4` EXIT 1. The lead READ every not ok: 9 = the ruled known set (validate.test 40-43, world1.test 45-49; inherited.txt shows each with the same name and error text on e0b7ba89a, and validate's on b0b5e3613; both files on ciTests.known.json); 2 = seedlist.test.ts 1 and 15 'unable to write file' in their scratch worktree (the lane's disk 96% full), re-run ALONE on ae51d398c after freeing disk `# tests 16 # pass 16 # fail 0` EXIT 0; todos = R-165.312 + the 4-3 wall todo (known). Lock ae51d398c vs b0b5e3613's record 97/102, the five intended (1-1, 3-1, 4-1, 4-6, 3-9). ENG-W4 DONE (jobs 1 + 2). Its lane goes to DIRECT-42 NOW (GO on 0597afad6). Lesson (in code later, not here): a long run checks free disk first.
- 9:25 PM: DIRECT-42 STARTED: session_01FhBbYNK6jbaVcPEQ5J4yxb (Opus 5.5 high, tags content), t-direct-42 from 0597afad6, brief briefs-1214/direct42.txt; plan (a) due in 20 min, then the lead's GO. Correction sent with the GO: 4-2 is not a climb, floor 120 s on every run (the brief's '4-1 met this floor at 115.8 s' was wrong: 4-1 passes only as a climb). Clock 2 h from the plan's GO, stop 4 h. Lanes now: ENG-CAM39 (14b), DIRECT-41 (final), ENG-43A (accept runs), DIRECT-42 (4). ENG-W4 told DONE. All lanes told: df before long runs, at most 2 worktrees.
- 9:27 PM: ENG-CAM39 JOB 14b ACCEPTED (CHECKED, the lead ran accept.ts from wt-accept b70dfd33d): "accept: PASS ENG-CAM39 engine head 575099f29: touched job14b/touched-575099f29.txt (4 files, # tests 14 # pass 14 # fail 0); lock job14b/lock-575099f29.txt (lock: 102/102 stages unchanged)". REPORTED: 4-1 alone 32/32 unchanged, drawcheck 4-1 PASS. Rough named, kept: a soft pale patch under cap 2-3's right foot (no edge). 575099f29 contains 7b1498038, so DIRECT-41 merges 575099f29 instead (merge-tree with 590f352bf CLEAN, the lead) and REL-41 needs no M2. JOB 15 GO (both cases) on 575099f29 --no-ff 0597afad6; 40 min, stop 1 h (~10:30 PM); DIRECT-42 merges it when accepted.
- 9:29 PM: Job 15's base a5420cb6e = 575099f29 --no-ff 0597afad6 (REPORTED: one conflict, the generated inventory w4.json, re-emitted from the cleanly merged CSV; tsc 0, 22/22). CHECKED by the lead: its 18 files vs 0597afad6 outside qa-reports are all files the camera line changed since ae51d398c (none other); w4.json holds both the feather row and the lip-root row.
- 9:33 PM: DIRECT-42 PLAN (a) (REPORTED, t-direct-42 938ac81d1 PLAN.md): low road east under three high gaps -> feather + both panels at gap C -> the hollows (260/360/480) with Dot's line -> the first gust (chimes, no gap) -> vine up 840 -> west on the high path, gaps A 400 (Dot's show) / B 420 / C 400 -> optional spray to the keepsake ledge -> the top of the falls east to the exit; Easy gaps 20-40 narrower. Paper time ~125-140 s quick (thin). GO 9:35 PM with rulings: the fence on H1 at gap A's east lip (it must be an existing kit piece, else STOP); lengthen with the level's own pieces until 120 s on every run and quick median >= 2:20. KEEPSAKE: the lead LOOKED at src/assets/items/ribbon.webp: torn ends, NO knot, while finds.ts:135 says 'A knot is still tied in it.' (a mismatch already live with World 4's keepsake). The lead's call: a knotted ribbon joins the next painting job; if not painted by 4-2's release, the lead rewrites that card line to match the picture. Clock: 2 h from 9:35 (11:35 PM), stop 1:35 AM.
- 9:34 PM: spec-43a gains the knotted half ribbon (ribbon-knot s11/23/37, 1024x864): 24 items, same job, waits on Matt's "paint". The card copy is composed onto the items' parchment at cut time.
- 9:37 PM: DIRECT-42 (REPORTED): the fence = lay.ts Floor (moss_stone, thin 80), the same row as 4-1's CURB: no new piece. The feather MOVES to land across the step-off hollow on the low road (sideways the view is 540 world px tall, cameraFollow.ts:509, so a let-go over the high path at gap C would be off screen); both panels play there. APPROVED by the lead: show (the feather crosses the hollow), then do (he steps off with the leaf).
- 9:40 PM: DIRECT-41 shards (REPORTED, f059d4f7a): 1 932/930/1, 2 977/973/2, 3 1000/999/1, 5 886/885/1; 4 and 6 running. 5 fails: two old-4-1 tests (replaced, re-run green on 590f352bf); stageSheets 4-1 row (the old 4-1's preload; 4-1's own data, fixed, PASS); w4Runtime:323 hint spot now honours StageHint.band as engine.ts:3695 does (fixed in the test, PASS); and NOT HIS: w4Runtime.test.ts:54 the frond (4-1) throws: the frond is laid only by the OLD cliff builder (protoStage.ts:5234), no played stage has it now. RULED: an ENGINE job (as 1d's lift room), never pointed at the old builder: ENG-43A JOB 2 (briefs-1214/eng-43a-j2.txt): the frond's runtime test on its own toy, branch t-eng-frond41 from ae51d398c (not t-eng-43a: 4-1 must not carry 4-3's pieces), 40 min, stop 1 h 15, after its job 1 accept. REL-41 takes it as M2; the freeze waits for it (~11:15 PM).
- 9:44 PM: ENG-CAM39 JOB 15 code head 9c482c0cc on a5420cb6e (REPORTED): while a story panel holds play Dot's tips wait (no line starts; a card already up hides at once and comes back as it was when the panel closes); the panel is a never-cover keep-out; a generic StagePiece.guideWants hook puts the drifting feather's box in the must set only while it drifts. Real page 4-84 overlap RED panel 29619/10595/13851 px^2 (upright/844x390/780x360) -> 0/0/0, feather 2263 -> 0; the tip back 2-72 ms after the panel closes. dotStoryPanel.test RED (cannot load on a5420cb6e), plants 0/2 each, GREEN 26/26, tsc 0, generality PASS. Touched 68 files chunked + lock, stills next. The lead looks at the stills before the accept.
- 9:46 PM: ENG-43A JOB 2 code head ac8e3fde7 on t-eng-frond41 from ae51d398c (REPORTED): toy 4-34 (direct/frondHarness.ts: a stand, a 600 px gap, a far floor) via a toy hook lay.ts DirectLevel.patience; the frond test re-hosted, same four checks; RED on ae51d398c + a6dadf329 (the throw), GREEN with ac8e3fde7 merged, GREEN alone. CHECKED by the lead: 5 files vs ae51d398c (frondHarness.ts, lay.ts, registry.ts, threadFixtureStage.ts, w4Runtime.test.ts); merge-tree with t-direct-41 a6dadf329 CLEAN. Plant, generality, touched (chunked) + lock next. Job 1's chunk 5 (tierBots.test) still running.
- 9:48 PM: ENG-43A JOB 1 (4-3's logic pieces: the bud, the shade, no soft lock, the bots' patience skill, Meeca's leaf; the wall check's 'bottom' was the tool's fault, fixed in realReach.ts) ACCEPTED BY HAND at 2640f6e8c (ruling a; CHECKED by the lead on t-eng-43a ea125c952): touched chunks 0-4 `# fail 0` EXIT 0 each (508, 628, 535 incl. R-165.312 todo, 498, 600); chunk 5 `# tests 773 # pass 768 # fail 4` = validate.test 40-43 by name, identical on base ae51d398c (chunk5-inherited.txt 43/39/4); lock-head-2640f6e8c 'lock: 102/102 stages unchanged'; nothing outside reference/ after the hash. REPORTED: plants 9/9, drawcheck 8/8, generality PASS, tsc 0. validate.test 40-43 forced a by-hand accept on a THIRD lane today: ENG-ROUTE is next when a lane frees. 4-3's art (ENG-43A-art) waits on Matt's "paint".
- 9:49 PM: ENG-43A job 1's log complete (REPORTED 9:52: chunk 5 appended verbatim with a `# INHERITED` line; all 434 `# file` lines once; t-eng-43a 253d55834). ENG-ROUTE BRIEF written (briefs-1214/eng-route.txt): PLAN ONLY tonight (the 4 causes, what it moves measured per stage with live and in-flight stages apart, how it lands after 4-1's and 4-2's releases), xhigh, base 0597afad6, branch t-eng-route2 (free), 1 h 30, stop 2 h 30. It starts in the first lane that frees (ENG-43A after job 2, or ENG-CAM39 after job 15), ~10:30 PM.
- 9:51 PM: LANE LOOK 14 (CHECKED, tips opened): release-0.10.11 bb9a3f011 unchanged, 0 PRs open (waiting on Matt). t-eng-cam41 5f279c8f4: the lead LOOKED at job 15's sheets: sideways 844x390, before: Dot's 'Flick up' card cut the story panel's line ('A f... drifted'), after: the panel reads whole and the card is gone; upright, before: the card sat over the feather's drift, after: the card sits higher and the feather drifts clear below it. Touched (68, chunked) + lock running. t-direct-41 a6dadf329 (shards 4 and 6, then 575099f29 merge + final). t-direct-42 bd7103343: laid at ca5f3432b; widened with its own pieces (a 5th hollow, a 3rd gust low, a gust and FIVE doors on top, each over a soft catch with a vine back), probe seeds 1-3 27/27, least 147.4 s (REPORTED). Watch: eight glide gaps in one level may read as the same move again; the lead judges it on (b)'s whole-level sheet. t-eng-43a 05c415361 (job 1 accepted, log complete). t-eng-frond41 cb45fad23 (RED/GREEN, plant, generality logged; touched 89 in 3 chunks + lock, ~10:15). Re-armed look 15.
- 9:51 PM: MATT 9:51 PM: "So, do I have anything to test yet? I haven't been paying attention." Answered: 3-9 on his test link (EnK5, version 1797286808-d46f = the 5:20 PM publish of release 0.10.11's build e0b7ba89a, CHECKED by get_artifact now); 4-1 goes on the link once its release checks pass and the lead has played it (aim: tomorrow morning).
- 9:57 PM: DIRECT-42 (b) (REPORTED, 1ea28b6ae, castbots.txt 4 chunks EXIT 0): 360/360 PASS, 0 rescues, 0 strands, 0 under 2:00, least 147.6 s; medians adult N/E 147.9/147.9, kid 164.8/150.2, expert 175.1, middle 205.9/192.7, CHILD 446.0 (Normal) / 285.3. Added to reach the floor: a 5th hollow, 2 more gusts, FIVE top doors + a tailwind; world 14,500 wide. Rough named by it: the way back has 4-5k px of shelf between doors (reads as walking). RULED by the lead: that is the dead walking the GO ruled out; HOLD the long checks; within 20 min send a whole-level picture from the data, a beat table (quick adult and child seconds per beat, the child's misses per door), and a layout with no shelf over ~1,500 px between doors using taught pieces in a new combination, keeping 'every door on the way back is a gap he walked under'. Its clock pauses while the lead rules. Unit suite shard 1/12 on ca5f3432b: 7 red (finds placement, the leaf toy's 'fails without the leaf': moved by the data moves; being read).
- 10:01 PM: DIRECT-42 RULED. The lead LOOKED at layout-1ea28b6ae.png (three full passes; the way back two 5k shelves) and read the beat table (H1 + H2 shelves: adult 38.8 s, child 138 s; child cause = pace 78 vs 285 px/s, 1-2 misses all at hollow 5, 0 at doors, CHECKED by its traces). APPROVED its (c): no shelf over ~1,400 px between doors; door kinds mixed (fence / gust / plain / spray), never two neighbours alike; the top not a copy of the way back; gust doors crossable without the gust (data only; a misbehaving combination STOPS); the spray door lets the way back climb. Child 7.4 min accepted as pace x length (named). FINDS: note -> 4-3 (FIND_STAGE_IN 4 { keepsake: 2, note: 3, snail: 9 }; the note's Heartbloom story is 4-3's). The lead's words: w4_note tip 'Waterfall Steps. Look up while you climb. Pink bells!'; w4_keepsake tip 'First Glide. Ride the spray up, leaf open. Way up!'; w4_keepsake hint 'World 4, hidden. Up where the spray goes.' leafRow: mini 1 if it keeps the test's meaning. stageQuality's time model on a loop level: if the tool cannot measure it, ENGINE fault, STOP. Budget end 12:00 AM, stop 1:35 AM.
- 10:03 PM: DIRECT-41 shard 4 (REPORTED): 2 reds, stageQuality.test.ts:83 and :246 on 4-1 ('typical 1 s'; 'climbs in 1 s'): stageTime.ts:165 modelStage sends a non-gen2 'ascent' to modelAscent, which walks the OLD builder's ascentChain (:252); a direct climb has none. The lead CHECKED both lines in ae51d398c's stageTime.ts. DIRECT-42 met the same class (a loop level read by spawn-to-exit x: 104 s). RULED (B): an ENGINE job, not 4-1's kind 'ascent' -> 'sprint' (that would drop the climb floor 100 -> 120). ENG-43A JOB 3 (briefs-1214/eng-43a-j3.txt): modelStage times a stage with no chain and no tower route by its played route (as climbTime.ts:90 modelPlayed), generic; stageTime.ts feeds gen2's pipeline, so nothing generated may move (every stage's table + the lock); on t-eng-frond41 after job 2; 45 min, stop 1 h 30. REL-41's M2 = t-eng-frond41's accepted head (jobs 2 + 3); the freeze waits for it (~11:30 PM).
- 10:04 PM: ENG-43A JOB 2 (the frond's runtime test on its own toy 4-34) ACCEPTED (CHECKED, the lead ran accept.ts from wt-accept b70dfd33d): "accept: PASS ENG-43A engine head ac8e3fde7: touched touched-ac8e3fde7.txt (89 files, # tests 834 # pass 833 # fail 0); lock lock-head-ac8e3fde7.txt (lock: 102/102 stages unchanged)". REPORTED: RED/GREEN + plant + generality in frond-redgreen.txt. Job 3 (the stage time model) builds on it on t-eng-frond41; REL-41's M2 = job 3's accepted head.
- 10:06 PM: DIRECT-42 (REPORTED): stageQuality:83 STOPPED as ruled (the model's walk is spawn-to-exit x, stageTime.ts:187; 3-7 passes by its 94 s of climbs and pieces, not its loop; 4-2 at 1ea28b6ae typical 115 / fast 98 vs castBots' least 147.6): goes to ENG-43A job 3, whose brief already covers loop levels. Data/test moves done, 50/50: the finds swap + the lead's three lines; 'without the leaf' stage mini 6 -> mini 1 (= 4-1, where the leaf is unlocked, not required); the lane check takes World 4's first old-generator stage with a fork; the flower-row sample widened from each world's first 4 stages to 5 to keep the 150 guard (the guard itself unchanged; INT-11's precedent). The lead reads these diffs at the final. Rebuilding (c).
- 10:11 PM: JOB 15 ACCEPTED (lead's accept.ts from wt-accept: PASS ENG-CAM39 engine head 9c482c0cc, touched 68 files 516/515/0, lock 102/102). Rough ruled: (1) the tip waits whenever a panel is up: KEPT; (2) no breath after the panel closes: job 15b (briefs-1214/eng-cam41-j15b.txt: a breath, then the card's own fade; drawcheck 4-84 both ways; 30 min, stop 1 h). DIRECT-42 merges 9c482c0cc now, 15b at its final. ENG-ROUTE starts in the first lane to free (15b's or ENG-43A's after job 3). ENG-43A job 3 code eb66d4189 REPORTED (4-1 RED->GREEN; climbTime.test.ts:52 replaced by modelStage==modelPlayed on every laid climb; not pushed yet, the lead reads it at its accept).
- 10:14 PM: DIRECT-42 STOP (10:13 PM, rebuilt (c) at f23cbe18f, 359/360 on the rebuild, the one rescue fixed by the basin extension): the level check rejects the way back's two westward GUST doors. CHECKED by the lead in levelCheck.ts (wind block ~:1297-1314): dir -1 is always a headwind (play assumed east) and 'under' counts any platform in the 560 px box (a catch 510 over the lane). The engine plays them fine (zones.ts:308 symmetric). RULED A (rule 3: fix the engine, never the level): ENG-WIND, new engine session, brief briefs-1214/eng-wind.txt, base 0597afad6, branch t-eng-wind; starts in ENG-CAM39's lane when 15b reports (four lanes). ENG-ROUTE then takes ENG-43A's lane after job 3. DIRECT-42 keeps the gust doors as built and runs its other checks meanwhile.
- 10:16 PM: MATT PLAYED 3-9 (10:14 PM): "we need to highlight or something the food that we're supposed to feed to the armadillo... I literally could not find it. It took me 10 minutes." = beat 3, the pangolin mum's PUP on the bank (X.pup 6400; mum 5650). His 10:01 PM screenshot (qa-reports/matt-3-9-mum-1001pm.png, upright): the pup is off screen, nothing says where. CHECKED: on its bank the pup is small and dark in the clutter, no glow. 3-9's release HOLDS for it. ENG-CAM39 job 16 FIRST (15b paused): glow on a want's thing + an edge pointer while it is off screen, generic (briefs-1214/eng-cam39-j16.txt, base e0b7ba89a, t-eng-pup, 1 h, stop 1 h 30). Then REL-1213 re-freezes release-0.10.11 with it and runs the full set again; the lead plays it; Matt's link. REL-41 must cut from the NEW 0.10.11 head.
