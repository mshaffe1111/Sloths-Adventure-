# Status (one page; rewritten, never appended). Lead: session_01FhBbYNaMzqjyr4Y3Ldjhke. Sun 12-13, updated 10:14 PM ET.

Rules: `reference/RULES.md`. CHECKED = the lead saw it himself; REPORTED = a helper said so. Every time here comes from `date`.
Yesterday in full (3-9's pieces, ENG-LIP, ENG-BAT, 3-9 laid; 4-1 and 4-2 pieces): `reference/archive/status/2026-12-12.md`.

## Matt's rulings (standing)
- TONIGHT'S STOP (Matt, Sun 12-13 9:33 PM: "Lets stop at 1030p"): every lane stops by 10:20 PM with its work pushed and an EXACT NEXT
  STEP; nothing runs overnight (no lane is left unwatched); REL-1213 gets M3 tomorrow at the day's start.
- NO TUNNEL VISION (Matt 11-18; restated 12-11 10:06-10:08 PM): design choices come from FRESH helpers who decide for themselves. The lead
  gives them the story and the rules, NEVER a game, a pair to choose from or his own picks. Three helpers argue, then write the directions;
  Matt and the lead take only the best parts. Matt 10:15 PM: "make sure they use the list" (PLATFORMER-100-MATT.md).
- One level at a time, each released when ready: its pieces (engine line), then the level (direct, data only), then its release.
  The next level's pieces may run beside the current level (worked 12-11).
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

## Today, Sun 12-13 (Matt "Start" 4:02 PM): what reaches Matt, and by when
- 3-9 "Everyone Who Hurried" (World 3's last level), ready for Matt's "push" MONDAY 12-14, about 5-6 h after the day's start (9:37 PM: ENG-CAM39 job 10 first, the bat card's long life; then DIRECT-39 pass 4, then REL) (Matt 9:33 PM: "Lets stop at 1030p"; the release's full set runs watched, tomorrow) (moved 7:55 PM for job 7) (moved from 9-10 PM at
  4:35 PM for the cub/bat framing, from 10:30-11 at 6:20 PM for two Dot cards, from 11:30 at 7:00 PM for the fight lesson at the cub):
  MONDAY'S FIRST STEPS, in order (written at tonight's 10:14 PM stop):
  1. ENG-CAM39 (session_01FhBbYJkAFWPzip7kowdzCK) on t-eng-cam39-j10, code 6d5cf7b7a: touched + tsc + generality; the lock
     (lockall.ts --layouts 16 --check lock-db2b.json); DRAWCHECK_SCENARIOS=3-9 on a40ae600c + 6d5cf7b7a. ~45 min.
  2. The lead runs `npx tsx tools/team/accept.ts t-eng-cam39-j10 6d5cf7b7a --kind engine --base ee47a6465` (holds 61f9fbdac).
  3. DIRECT-39 (session_01FhBbYN71TgqnXyt77syozg) pass 4: merge 6d5cf7b7a into t-direct-39 (a40ae600c); cards both shapes with
     bat-* every 0.5 s, the root (card-18), the cub calm, the collar card, drawcheck, castBots 1-12 both. The lead LOOKS at the frames.
  4. M3 = DIRECT-39's final head to REL-1213 (session_01FhBbYKGMhEiSFyTNh8tAy5, idle at 59ad5f335) by SQUASH (the 40 MB PNG rule);
     lock expectation: 3-9 moves only. REL's full set ~2.5-4.5 h; its 4 h 30 counts from the M3 hash.
  5. The lead plays 3-9 to the exit both ways; `python3 tools/testlink/build.py` + republish Matt's link; pictures; his "push"; the PR
     (not a draft); the deploy + the APK on the Releases page checked.
- Beside it: ENG-FALL to mergeable (the darkBots plant re-pointed) for 4-1's release; the feather PAINTED 4:17 PM (hf42/cut/feather.webp;
  wiring it is an engine job before 4-2's level); DIRECT-41 (4-1's level) once DIRECT-39 closes.
- Done before today (accepted, CHECKED): 3-9's pieces ENG-39A/B/C, ENG-CI, ENG-BAT jobs 1-4 + 4b, ENG-LIP; 4-1's pieces + art;
  4-2's pieces (the feather a stand-in); the accept tool. 12-12's helpers cost $373.68 + HF ~$2.76 est.

## Lanes (at most 4 active; the lead opens each every 30 minutes: its branch, logs and pictures, not its summary)
- ENG-BAT session_01FhBbYN2cnt2tBmqV6xi9Dj: job 7 ACCEPTED at 881e5fc87 (8:28 PM; t-eng-cub-calm, tip 84db2fe6f logs only). Homing path read:
  straight up the trunk. DONE, idle (it merged a9f320002 as 481ad1d73, not needed: DIRECT-39 holds both).
- ENG-FALL2 session_01FhBbYMVUnX8FWC2Fy6npdf: STOPPED (idle), code head 87b913b61, tip e9d499ee9. Left: castBots base db2b3351a vs head
  on 1-1, 3-1, 4-1, 4-6 seeds 1-12 both settings (3-1 ADDED by the lead: its layout moves too), then acceptance by hand; in 4-1's release prep.
- ENG-CAM39 session_01FhBbYJkAFWPzip7kowdzCK, Opus high, t-eng-cam39. Accepted: job 1 35045c1b2, job 2 4352103bc, jobs 4+4b 6993f9743.
  Job 5 2d39bee2b read; job 6 ce4a92363 + 6b a352cc8b3 checks finishing. JOB 7 (7:55 PM): 7a a line that stepped aside is dropped once
  he has walked past the spot it was up at; 7b a calmed want stays framed ACROSS while its calmed card is up; 7c measure "A flag!" late.
  Jobs 8 a70ceb641, 8b(i) a9f320002, (a) 928fc7eff 'taught means shown', aa185a720 the calmed bat's box (all READ by the lead). 8b(ii)
  closed: one queue, the hurry line said once (the +N badge). JOB 9: (a) the sideways bat card's end on the bat's head; (b) a lesson
  whose move he is already doing is stale. Hard stop 10:30 PM; the 1-1 lesson check by 11:00 PM beside the release.
- REL-1213 session_01FhBbYKGMhEiSFyTNh8tAy5, Opus xhigh, release-0.10.11 from main db2b3351a. GO 4:30 PM (briefs-1213/rel-1213.txt):
  M1 + M2 + steps 1-2, then waits for M3; hard stop 4 h 30 from the M3 hash.
- DIRECT-39 session_01FhBbYN71TgqnXyt77syozg, t-direct-39: FINAL so far be7da629a (code dd636c7a6 = ce4a92363 merged). Waits for 6b's
  hash -> 27f4722f9 (a352cc8b3 merged): 2 frames FAIL (below). 875f2c93e (a70ceb641 merged; tests 85/85, REPORTED). ONE re-shoot when 8b's and ENG-BAT's hashes land, or 9:35 PM. Hard stop 10:30 PM.
- ENG-LIP session_01FhBbYKKyE1FMitiLisDBsv: DONE, accepted at 15b77e5b4; archive once DIRECT-39 has merged it.
- Done: ENG-42A (session_01FhBbYMe4xUYAfnjANuEBM7), accepted at 4ac040af3 (ships only with the 4-2 level); ENG-39A (session_01FhBbYMpNLUQkqpa2hY6UDG), accepted at 21724b52a; ENG-41A (session_01FhBbYLH1fYPpb2uhVMekXj),
  accepted at 66498fe03 (ships only with 4-1); ENG-CI (session_01FhBbYMM7VRpWuy81ehCR19), accepted at 9649a7bfd (rides 3-9's
  release); ENG-39B (session_01FhBbYLdedt1Af1ymqaNRDw), accepted at e04569e28 (code); ENG-39C
  (session_01FhBbYLZAWU9LNEjZ7Z7oeW), accepted at 1c3043be7. All idle. Next lane: DIRECT-41 after 3-9's level is laid.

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
   The page bot (tools/inspect/firsttimer.ts:8310) reads process.env.FT_BROKEN without the typeof-process guard: it crashes on the real
   page when 1-1's opening falls back from a jump 3 times (ENG-CAM39 12-13; patched in its scratch only); the bot's Dot shadow keys laid
   lines by id while the game keys them by words, so its 'said' list misleads (12-13); a card stays up ~3x its read time untapped and
   lessons wait behind it (3-9's bat card ~10 s).
5. Small/old: the bots walk off 7-7 block 105's right lip 6+ times without a jump (child N 7, ENG-LIP 12-12); the bots' set-down and fall-back loops on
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
- 4:06 PM START (Matt: "Start", 4:02 PM). Yesterday's page saved to archive/status/2026-12-12.md. GO sent 4:05 PM to ENG-BAT (jobs 5 + 6
  checks on ee47a6465) and DIRECT-39 (merge ee47a6465 provisionally; castBots 3-9, drawcheck, traces, lines, re-shoot). main still db2b3351a.
- 4:19 PM ENG-FALL2 STARTED 4:08 PM (session_01FhBbYMVUnX8FWC2Fy6npdf, Opus high, engine; t-eng-fall cfbacc3c8; brief briefs-1213/eng-fall2.txt:
  the REPORT's EXACT NEXT STEP 1-6 on its own base; budget 3 h, hard stop 4 h). REL-1213 brief written (briefs-1213/rel-1213.txt; M3 =
  t-direct-39 by SQUASH). FEATHER PAINTED (the lead): sandbox 4:11-4:17 PM, 4 takes, s11 kept and cut to 256x64 (LOOKED at the takes and
  the cut at 3x: clean edge, no mint fringe); ~$0.32 est.; HF-SPEND row; not wired yet.
- 4:30 PM DIRECT-39 DONE at de2589f1e: bots.txt read (9 lines 40/40, 0 under 120 s). The lead LOOKED at all 24 card frames (every line
  shows) and the sideways sheets: cub (beat 7) under the HUD meter, bat (beat 2) touching it, upright fine. ENG-CAM39 started (brief
  eng-cam39.txt, f7f037f69); REL-1213 started (M1+M2 now; hard stop now 4 h 30 from the M3 hash, 5cac039cb). 3-9's "push" moves to
  ~10:30-11 PM; Matt told.
- 4:38 PM LANE LOOK 1. ENG-CAM39: code 35045c1b2 pushed (the lead READ the diff: engine.ts stepWants hands a not-yet-calmed want's box,
  wantArt.ts wantBox, to camFrame when within cameraFollow.ts WANT_NEAR 640 across, height only, by rule; wantCamera.test.ts base 4/12
  (every sideways case red), fix 12/12: REPORTED). ENG-FALL2: seam scan rolls 1-83: roll 29 bites but its unplanted run is RESCUED (stuck
  in a dip at x 527-550, t 71.5); roll 81 fails green. RULED: finish to 120; a clean roll wins; else roll 29, assertions unchanged, the
  rescue named in the test and REPORT (carried item). ENG-BAT: marker run 81/100 + touched (108 files) in the background (its own
  events read). REL-1213: merging M2 (no push yet). Lane look 2 at 5:08 PM.
- 5:09 PM LANE LOOK 2. ENG-CAM39 (t-eng-cam39 59aa7a8df, code 35045c1b2): touched 45 files 234/234 (log read, per-file lines), tsc 0,
  generality PASS; NUMBERS.md read: sideways subject top vs band 112, base -> fix: toy bat 60->118, toy cub 22->118, 3-9 bat 51->118,
  3-9 cub 13->118; zoom 0.722 -> 0.704 at most; he whole; upright identical. The lead LOOKED at the 3-9 base/fix sideways pictures (cub
  and bat whole under the meter, Pokey whole): sent to Matt. Lock + drawcheck 3-9 + accept running. ENG-FALL2: code head 87b913b61 (the
  lead READ the diff: darkBots.test.ts re-pointed 6 -> 29, assertions unchanged, the rescue named in the comment); pair 2/2, planted red
  (REPORTED); now touched vs 0a859a10. ENG-BAT on ee47a6465: touched 108 files 961/962 + todo 1 (chaseBots, on base too), extra 10/10,
  lock 102/102 (REPORTED); marker run named 27 stages (job 5: 26, job 6: 2-1, 2-7) + 10 sampled; castBots base vs head 44/74. REL-1213:
  M1 18184d814, M2 779ff101a, lock 102/102 byte-identical (log READ: `lock: 102/102 stages unchanged`), pushed 59ad5f335; waits for M3.
  OWNED by REL: a safe-keeping push without [skip ci] started candidate run 49167752185, cancelled within a minute; a push guard added.
- 5:19 PM ENG-BAT ACCEPTED at ee47a6465 (jobs 5 + 6): the lead RAN accept.ts: `accept: PASS ENG-BAT engine head ee47a6465: touched ... (108
  files, # tests 962 # pass 961 # fail 0); lock ... (lock: 102/102 stages unchanged)`; the lead READ the castBots rows base eea70dbce vs
  head on 37 stages (2664 rows): passes 1383 -> 1386, 0 PASS->FAIL (2-7 child N 5 and 7, 5-8 middle E 2 now pass), rescues 8574 -> 8571.
  No tierBots recommit. ENG-CAM39 accept.ts RUN by the lead: `accept: PASS ENG-CAM39 engine head 35045c1b2: touched (45 files, 234/234);
  lock 102/102`; drawcheck 3-9 PASS both (REPORTED). Accepted in code; ONE more check asked of it (Dot's teach card vs him and the subject
  with the view lower sideways). DIRECT-39 resumed to merge 35045c1b2 and re-shoot with cards showing.
- 5:25 PM ENG-CAM39 card check FAILED 1 of 6 (pushed 82fed64be): sideways, the bat point card ("The empty hook! Hang there next to it.")
  moves from under his feet (base) to above him (fix) and covers the empty hook and Dot's point ring. The lead LOOKED (base vs fix):
  CONFIRMED. Cause (its reading, not proven): placeBubble keeps clear of him, HUD, thumbs, animals, not a want's answer or a bodyless
  want. Job 2 to ENG-CAM39 (the placer, by rule). DIRECT-39: steps 1-5 on 35045c1b2 now, the re-shoot held for job 2's hash.
  3-9's "push" estimate holds at ~10:30-11 PM (the card fix runs beside DIRECT-39's checks).
- 5:38 PM LANE LOOK 3. DIRECT-39 steps 1-5 on efa2a6a7b (35045c1b2 merged), pushed 28b08abaf; logs READ (first lines name efa2a6a7b):
  castBots 3-9 seeds 1-12 both, every line 12/12, 0 under 120 s; drawcheck PASS both, EXIT 0; want lines 6/6 SAID. ENG-CAM39 job 2:
  658132a23 (keep-outs as animals) did NOT move the card on the real page (its own re-shoot): REPLACED by 4352103bc (the want boxes and
  Dot's answer also in lawRects, which any clear spot beats; the lead READ the diff); placer test red on 35045c1b2 and 658132a23 (14/15),
  green 15/15 (REPORTED). DIRECT-39 told to merge 4352103bc and re-shoot on it (hard stop 6:55 PM). ENG-FALL2: touched vs 0a859a10
  running on 87b913b61 (154/557 at 5:09, 0 non-zero). REL-1213 waits at 59ad5f335. ENG-BAT done.
- 5:50 PM ENG-CAM39 job 2 cards on 4352103bc (scratch merge): 10/10 PASS (REPORTED); the lead LOOKED at the 5 sideways fix frames (bat
  point: card low over the rock, hook + ring clear; bat teach, cub teach, cub point clear) and the mum point base vs fix (identical).
  Only 3-9 lays wants (its grep), so no other stage's card can move. DIRECT-39 on 5931a6f39 (4352103bc merged): tests 48/48, drawcheck
  PASS, 130 stills, 24 card frames, every want beat PASS both shapes; head ff4404e8e (REPORTED). ONE FRAME FAILS: 08-collar-card-sideways
  (x 15728): the collar card sits behind him and the cub it names is not in view. The lead LOOKED, old (de2589f1e) vs new: the same on
  both (pre-existing; the lead missed it at 4:20 PM: he checked each line shows, not its subject). Job 3 to ENG-CAM39: measure; if the
  card covers the calmed cub, the placer keeps clear of a calmed want too; if out of view, numbers first. Hard stop 7:00 PM.
- 6:09 PM LANE LOOK 4. ENG-CAM39 job 2 ACCEPTED at 4352103bc (the lead RAN accept.ts: `accept: PASS ENG-CAM39 engine head 4352103bc:
  touched (63 files, # tests 406 # pass 406 # fail 0); lock (102/102 stages unchanged)`). The lead LOOKED at all 13 sideways real-play
  card frames on ff4404e8e: the cub teach card (cub + ring under the meter) and the bat point card (hook clear) good; TWO cards name a
  subject that is not on screen: 08 collar (the cub) and 02 bat calmed ("Look! It's copying you.": he mid-air, the bat out of view; on
  de2589f1e the same card showed late, him running on). Both pre-existing. Job 3 to ENG-CAM39: measure both, propose the fix and its
  owner (card queue/placer vs the level's laid line) before code. ENG-FALL2 touched still running (87b913b61). REL-1213 waits.
- 6:15 PM ENG-CAM39 job 3 FINDINGS (pushed b855efad7, numbers from a logged real-page run): collar: the cub is OUT OF VIEW (left at
  the bar, 'done' at 15365; the pair fires on his x 15460 and he outruns it); calmed bat: queued 4.7 s behind the bat's wait-for-tap
  teach card. RULED: job 4 (engine) = a want going calm ends its own cards so its calmed line shows at once + story moments
  `want:<id>:calm` and per calm-walk part (no change to the walk); DIRECT-39 (level) re-lays the collar pair on a cub moment where the
  cub is on screen, its card bot's tap rule ignores the '+N' counter, then re-shoots. Hard stops: ENG-CAM39 7:15 PM, DIRECT-39 8:15 PM.
  3-9's "push" estimate now ~11:30 PM; Matt told.
- 6:28 PM ENG-CAM39 job 4 (fdc498cc5: a want going calm closes its own cards; story moments want:<id>:calm/lie/collar/go/lift/beside/
  done) + 4b (6993f9743: Say.on, a laid line waits on a moment, x a floor, checked at lay; Say.about EXPLICIT, the beat inference gone
  after DIRECT-39 caught "Can we hurry?" tagged to sal2). DIRECT-39 re-lay 56f3226c1 (about bat/cub on the teach lines; the collar pair
  on want:cub:collar): tests 55/55, castBots 1-12 every line 12/12, drawcheck PASS, want lines 6/6 (REPORTED); Dot's collar line LOST
  (both lines due in one frame; the engine says only the last): Pokey's reply moves to want:cub:go; cards re-run.
- 6:38 PM LANE LOOK 5. ENG-CAM39 job 4 real page (pushed 60e00adea): the calmed bat card up <=0.2 s after the calm, bat on screen, both
  shapes (was 4.7 / 4.4 s late) (REPORTED); touched/lock/accept on 6993f9743 running. DIRECT-39: on a33c3af5a all 24 cards SAID, but
  her collar card (on want:cub:collar) came 1.6 s after the calm with him walked on, cub off screen: RULED hers on want:cub:calm (him
  seated beside it), his on want:cub:collar; pushed 5101e2b90 (level39.ts + its test only after 56f3226c1, the lead CHECKED by diff);
  cards re-shooting. ENG-FALL2 touched still running on 87b913b61. REL-1213 waits. On track for ~11-11:30 PM: M3 ~7 PM, freeze
  ~7:40, the report ~10:10, the lead's play + link ~11.
- 6:58 PM DIRECT-39 on the re-lay (45c5ed95b): all 12 story lines SAID both shapes, but her collar card still shows with no cub (130.5 s,
  he at 15063): Dot's queue is full: the FIGHT LESSON "Big ones take several hits. Step back when it rears." (lessons.ts tough, TOUGH has
  the jaguar) is said 2-3 times while he is on the CUB's vine (a want creature he must calm, not hit): lessons.ts:421 skips only
  ownTeach, wired to the trap animals alone. A real teaching fault. Job 5 to ENG-CAM39 (the lesson loop never teaches a fight lesson
  about an animal under a want), hard stop 7:45 PM; DIRECT-39 merges it and re-shoots (hard stop 8:30 PM). 3-9's "push" ~midnight.
- 7:08 PM LANE LOOK 6. ENG-CAM39 jobs 4 + 4b ACCEPTED BY HAND at 6993f9743 (accept.ts FAILs only because job 5's code now sits after it on
  the branch; its logs at 6993f9743: touched 186 files 1528 pass, 0 fail, 2 todo = the 4-3 boulder TODOs, pre-existing; lock 102/102;
  drawcheck PASS). Job 5 code 2d39bee2b (lessons.ts pickLesson skips an enemy with kitWant: the lead READ it); real page: "Big ones"
  0 times both shapes; her collar card still ~3 s after the calm, cub off screen for a quick adult. RULED: her collar line becomes the
  cub's own calmed line (shown at once on the calm, job 4's path); DIRECT-39 re-lays (hard stop 8:30 PM). ENG-FALL2 at its 3 h: touched
  556/557, reds = the three inherited, line for line; lock then castBots; it pushes the exact next step at 8:09 if cut.
- 7:19 PM DIRECT-39 (c89c225d4; her collar line = the cub's calmed line): SIDEWAYS PASS (her card on the calm, the cub beside him);
  UPRIGHT FAIL: Pokey's wayside aside (at 'half') slipped in 2 s before the calm and held 5 s. RULED: the aside on want:cub:done
  (after "Meeca said be kind to them."). Two engine behaviours to the list (moment lines held while seated; a calmed line waits behind
  an aside). ENG-FALL2 touched DONE: 554/557, the 3 reds = base line for line (REPORTED); lock running.
- 7:28 PM DIRECT-39 on afb5876a2 (aside on want:cub:done, as ruled): the collar card still ~3 s late both shapes: a MOVE TIP ("Flick up
  to hop up or over." / "Slide your thumb down to climb down.") stays up while he sits on the bough (passTips ends it only once he is
  on the ground past its spot), and the calmed line waits behind it. RULED: job 6 to ENG-CAM39: a want's calmed line shows at once;
  any card up not about the want steps back behind it, never lost (hard stop 8:15 PM); DIRECT-39 re-shoots (hard stop 9:00 PM).
  3-9's "push" ~12:30 AM or the morning; Matt told.
- 7:38 PM LANE LOOK 7. ENG-CAM39 job 6 code ce4a92363 (GuideQueue.closeAbout: the calmed line begins at once; any other card up goes
  back to the front behind it, said again in full; wantLines.test 6/7 -> 7/7, REPORTED); job 5's checks finishing; job 6's real page
  next. DIRECT-39 merging ce4a92363 + re-shoot (hard stop 9:00 PM). ENG-FALL2 lock running, stops 8:09 PM with castBots as next step.
  REL-1213 waits at 59ad5f335.
- 7:41 PM DIRECT-39 FINAL be7da629a (ce4a92363 merged as dd636c7a6): tsc clean, tests 80/80, castBots 3-9 seeds 1-12 both settings
  every line 12/12, 0 under 120 s (min 155.7), 0 rescues, drawcheck PASS both, want lines 7/7 SAID (REPORTED). The lead LOOKED at the
  collar card both shapes (card-15/16-x14786): "Pokey. He's wearing one. He's only little." with the cub beside him, card under the
  ledge, nothing covered: FIXED. ONE FLAW (REPORTED, sideways card-18): job 6's re-queued "Slide your thumb down to climb down." tip
  is said again at 137.4 s, ~1,600 px past the vine. Not shipped: JOB 6b to ENG-CAM39 (a waiting move tip is dropped once he has passed
  its spot; hard stop 8:15 PM); DIRECT-39 merges it and re-shoots (hard stop 9:00 PM). 3-9's "push" still ~12:30 AM or the morning.
- 7:41 PM ENG-CAM39 job 6b code a352cc8b3 (closeAbout puts the stepped-aside line back as 'again', not 'back', so env.stale and
  a done move drop it; wantLines.test 7/8 -> 8/8, REPORTED; the lead READ the diff and the queue's back/again rules, dotGuide.ts 414/631/643).
  Forwarded to DIRECT-39 at once (merge, re-shoot both shapes, list every move tip with his x and its spot); ENG-CAM39's own checks run beside.
- 7:43 PM ENG-CAM39 job 5 logs at 2d39bee2b READ by the lead: touched 193 files EXIT 0 (not-ok only the 4-3 boulder TODOs), tsc 0, generality
  PASS, lock 102/102 vs db2b3351a, drawcheck 3-9 PASS (scratch f0a0bf53c). accept.ts FAILs at it only because jobs 6/6b sit after it;
  the lead runs accept.ts on the final tip a352cc8b3 (covers jobs 1-6b) when its logs land (~8:15 PM).
- 7:44 PM ENG-FALL2 STOPPED (its report at 7:43 PM). The lead READ: lock vs db2b3351a `lock: 98/102 stages unchanged`, moved 1-1, 3-1, 4-1,
  4-6 only (REPORT: by design, = 5292ced97's); accept.ts `FAIL ... # fail 1` on the inherited stumps red (the base's, by design; ENG-CI
  fixes it on main). castBots NOT run: the EXACT NEXT STEP at the top of ENG-FALL/REPORT.md lists 1-1, 4-1, 4-6; the lead ADDS 3-1 (its
  platforms, zones and vines move). Runs in 4-1's release prep, not tonight (3-9 first; the lane is past its 3 h budget).
- 7:50 PM ENG-CAM39 job 6b REAL PAGE (scratch e9963a942 = be7da629a + a352cc8b3; pushed d5194c7e0): the lead READ collar-and-tips.txt
  and LOOKED at both collar stills: the collar card 0.4 s after the calm both shapes, the cub lying beside him on the bough, nothing
  covered; "Big ones" 0 times; every tip said listed with his x: none after the calm, none away from its spot (the last, upright
  "Slide your thumb down" at 122.2 s x14767, he still on the bough before the calm). Its checks on a352cc8b3 + accept line by 8:15 PM.
- 7:53 PM DIRECT-39 on 27f4722f9 (a352cc8b3 merged as a7bfa6946): tsc clean, tests 81/81, drawcheck PASS both, collar card PASS both
  (REPORTED). TWO FRAMES FAIL; the lead LOOKED at both: CONFIRMED. (1) sideways card-20-x15949: "Slide your thumb down to climb down."
  said again at 137.0 s on the ground, 1,373 px past the vine: 6b's drop misses it (DotGuide.tsx stale = lessonStale, 'thing done' only;
  he never climbed down, the cub's walk took him off; no pastX, so `behind` never fires). (2) upright card-04-x3871: "Look! It's copying
  you." with NO bat on screen: he calms it hanging at ~x3805, drops and walks on; the camera leads him, the bat (~x3720) off the left edge
  (sideways passes; DIRECT-39's a33c3af5a frame showed the same; it and the lead missed it then). RULED: JOB 7 to ENG-CAM39 (7a, 7b,
  7c above; hard stop 9:00 PM); DIRECT-39 merges and re-shoots (hard stop 9:45 PM). M3 ~9:45 PM, REL ~2.5-4.5 h: 3-9's "push" moves to
  Matt's MORNING; Matt told.
- 7:56 PM ENG-CAM39 job 7 code eba45cbb1 (7a: GuideQueue.closeAbout(.., at): the stepped-aside line with no pastX keeps his x as pastX,
  the behind rule drops it BEHIND_PX on; 7b: engine.ts stepWants frames a calmed want's box ACROSS for readMs(its calmed line) after the
  calm, he within WANT_NEAR; his end kept when both don't fit). Tests REPORTED: wantLines 8/9 -> 9/9, wantCamera 12/14 -> 14/14. The lead
  READ the diff. Forwarded to DIRECT-39 at once (hard stop 9:45 PM); ENG-CAM39's real page, 7c and checks run beside.
  (Correction: the 7:55 PM entries' "8:05 PM" was typed by hand; the job 7 ruling was at 7:55 PM by the clock.)
- 8:04 PM ENG-CAM39 job 7 REAL PAGE (scratch 31a00e76d = 27f4722f9 + eba45cbb1; pushed 32a073ce9), READ by the lead: 7b the bat calmed
  card: upright calm g 16.0, at 16.3 the bat in view (view 3720-4160, he 3871), partly cut from 17.8 s as he runs 376+ px on (his end
  kept, by rule), off at 19.3 (800 px on); sideways in view to 19.3. ACCEPTED as it stands (the card comes up with the bat whole).
  Collar card 0.2-0.3 s after the calm, cub on, both. 7a: every tip listed with his x, none after a calm, none past its spot. 7c: a
  lesson carries NO pastX (the flag lesson waited behind "More room for us." and was said at x3217 in DIRECT-39's run, dropped unseen in
  its own). RULED: JOB 8 (a lesson about a thing with a place carries its x as pastX), with a base-vs-fix list of every lesson said on
  3-9 and on the first stage that teaches the flag, both shapes (anything lost for another reason = STOP). DIRECT-39 reports eba45cbb1
  first, then merges job 8 and re-shoots once more (hard stop 10:00 PM).
- 8:07 PM DIRECT-39 on 4f7a65ba2 (eba45cbb1 merged as 31e1563d8): tsc, tests 84/84, drawcheck PASS both, castBots 1-12 both every line 12/12,
  108/108 shrine, 0 rescues, min 155.7 s (run because the headless sim runs updateCamera and lessons near() reads onScreen; REPORTED).
  7a HOLDS (every tip at its spot, both); 7b HOLDS (the lead LOOKED: upright card-04 the bat mid-screen with the card). "A flag!"
  sideways x3134 (job 8's). NEW, the lead LOOKED, CONFIRMED: (1) upright card-16-x14794: the cub, calmed on round 4 while still climbing
  back up its trunk (y 892), lies on the slab's face under the bough top through lie and collar -> ENG-BAT job 7 (want kit); (2) sideways
  card-05: Dot (the hummingbird) hovers over the calmed bat's head, half hiding it -> ENG-CAM39 job 8b (her perch keeps clear of the
  want her card is about); (3) upright "Can we hurry? Just a little?" restarts fresh 3 times (80.7/83.8/85.9 s) -> ENG-CAM39 8b, measured
  first. DIRECT-39 merges each hash and re-shoots ONCE when all land or at 9:15 PM (hard stop 10:00 PM).
- 8:08 PM ENG-CAM39 job 8 code a70ceb641: lessons.ts pickLesson pins each place-bound lesson's thing (foe at the animal, climb/climbdown at
  the vine, gap at the edge, checkpoint at the flag, water at the river's start ...); engine onLesson(id, x) -> App LessonFeed.x ->
  DotGuide sets the line's pastX; lessons with no one place unchanged. dotTeach 8/9 -> 9/9 (REPORTED); the lead READ the diff. Sent to
  DIRECT-39 to merge (no re-shoot yet). Base-vs-fix lesson lists (3-9 + the first flag stage, both shapes) running. Lane look 9 armed 8:38 PM.
- 8:09 PM LANE LOOK 8 (the trigger). ENG-CAM39 said at once that 8b will not fit by 8:45 PM (job 8's bar: 1-1 and 3-9, base vs fix, both
  shapes, + touched/lock/drawcheck/accept); it stopped the superseded a352cc8b3/eba45cbb1 runs (accept on the final head only). RULED:
  job 8's bar, then 8b, hard stop 9:30 PM; DIRECT-39 merged a70ceb641 (875f2c93e, tests 85/85, REPORTED), re-shoots once when 8b +
  ENG-BAT land or 9:35 PM (hard stop 10:30 PM). ENG-FALL2's next step read (castBots, 3-1 added). M3 now ~10:30 PM; "push" Matt's morning.
- 8:11 PM ENG-CAM39 job 8b(i) code a9f320002: the calmed bat was not in GuideView.wants at all (wantKeepOuts skipped calmed wants); now
  wantArt.ts calmedLineUp (the calmed line's read time, shared with 7b's camera) puts it back while its line is up; dotGuidePerch.ts
  hoverSpot/choosePerch keep Dot off a want's box. dotGuidePlace 15/16 -> 16/16, wantLines 9/10 -> 10/10 (REPORTED); the lead READ the
  diff. Sent to DIRECT-39 to merge (no re-shoot yet); ENG-BAT told wantArt.ts/stepWants moved under it.
- 8:13 PM DIRECT-39 merged a9f320002 (f64b5de94; tsc, tests 87/87, REPORTED). ENG-BAT job 7 (not pushed): a body calmed off its floor
  (|y - post y| > 1) goes 'homing' to its post at its own way-back pace; the calm moment and line fire at once; lie/collar/go from homeAt.
  New wantCalmHome.test.ts RED on eba45cbb1 both settings, GREEN on the fix (REPORTED). ONE RED it asked about before touching:
  wantRow.test.ts:304 (a STAY body keeps still where calmed) whose setup calms the body 207 px under its post. RULED: the setup waits
  till the body is on its post (as its comment says), assertion untouched, and the off-floor STAY case covered in wantCalmHome.test.ts
  (goes home, then keeps still there). Not loosening: the old setup tested the case the new rule changes. (ENG-BAT's message said
  8:36 PM; the clock said 8:13: told to use `date`.)
- 8:15 PM ENG-BAT job 7 code 881e5fc87 on t-eng-cub-calm (eba45cbb1 + b2f9963ee + 881e5fc87; wantPlay.ts homing + homeAt, wantArt.ts
  collar reads homeAt, wantRow.test.ts:304 setup waits for the post + cool = 99 for the sit, assertion untouched). Want tests 58/58,
  wantCalmHome RED 3 on base / GREEN (REPORTED). The lead READ the diff and ran a trial merge onto t-direct-39 f64b5de94: clean.
  Sent to DIRECT-39 (merge; re-shoot LOOKS at the homing path: a straight line to the post, never through the slab or trunk).
- 8:21 PM DIRECT-39 merged 881e5fc87 (1c4400b4b; tsc, tests 122/122, REPORTED); re-shoot waits for 8b(ii) or 9:35 PM. ENG-BAT checks on
  881e5fc87 (REPORTED): touched vs eba45cbb1 6 files 60/60; castBots 3-9 1-12 base 4f7a65ba2 vs +fix: every line 12/12 both, 0 under the
  floor, medians +1-3 s; real page: the cub calmed on its post this run (lie/collar at y 836 on the bough, go/lift/done at 1046), so the
  mid-climb case stands on the unit test only (its own note). Lock + drawcheck + accept.ts (base eba45cbb1) by 9:00 PM.
- 8:28 PM ENG-BAT job 7 ACCEPTED at 881e5fc87: the lead RAN accept.ts: `accept: PASS ENG-BAT engine head 881e5fc87: touched
  logs/j7/touched-eba-881e5fc87... (6 files, # tests 60 # pass 60 # fail 0); lock ... (lock: 102/102 stages unchanged)`. drawcheck 3-9
  PASS both on the merge d2a3de5a7, castBots 3-9 1-12 every line 12/12 both (REPORTED). The homing path's numbers still owed (asked).
- 8:29 PM ENG-BAT homing path (3-80 toy, a real act): calmed at x 1760 y 695.3, home (1760, 560) in 1.93 s, x 1760 at every sample:
  straight up its trunk (READ by the lead). It also merged a9f320002 into its branch (481ad1d73: not needed, DIRECT-39 holds both;
  told to stop the re-runs and go idle; no rewrite). Lanes now: ENG-CAM39 (8b(ii), hard stop 9:30 PM), DIRECT-39 (waits), REL-1213 (waits).
- 8:39 PM LANE LOOK 9. ENG-CAM39 (its own events READ): job 8's 8 lesson runs (1-1 + 3-9, base vs fix, both shapes) in flight, ~40 min
  from 8:11; then the 8b(i) sideways bat frame + drawcheck 3-9 on a9f320002; then a queue-event trace (GuideQueue.drain hooked: every
  start/end and why) for 8b(ii): its first read of job 7's log says the hurry card holds steady from g 80.4 and only the +N badge comes
  and goes (so maybe no real restart). Final touched/lock on a9f320002 running. DIRECT-39 idle at 1c4400b4b. ENG-BAT done.
  REL-1213 waits. Lane look 10 armed 9:08 PM.
- 8:50 PM ENG-CAM39 said a scope cut at once: the adult bot did not finish 1-1 in 15 min (EXIT 124, no log), so the 8 lesson runs cannot fit
  by 9:30. By 9:30: 3-9 lesson comparison base vs fix both shapes, the 8b(i) sideways frame, 8b(ii) queue events upright, final
  touched (193 files EXIT 0, REPORTED)/tsc/lock/drawcheck + accept on a9f320002. RULED: 1-1 not dropped, MOVED: base vs fix after
  9:30 with a 30-min timeout (or the earliest live stage the bot finishes that teaches the flag + another place-bound lesson), upright,
  beside the release, report by 10:30 PM; a lesson lost for any reason but 500 px past its thing = STOP.
- 9:05 PM ENG-CAM39 STOP (REPORTED, from its traces): job 8 LOSES a lesson where it should be taught. 3-9 base eba45cbb1 vs fix
  (+a70ceb641+a9f320002), both shapes, all end at the shrine: identical except "Flick up by the post to grab on." and "Slide your thumb
  to creep along." said on base (x ~5100/5850, before the real rope at ~5900-6400), NOT on the fix. Cause: the rope lesson is picked at
  the bat's empty hook (a Rope) while the bat card is up; the engine marks a lesson seen when it SENDS it (engine.ts seen.add before
  onLesson); job 8 drops it 500 px past the hook and it is never picked again for the real rope. The rest of a9f320002 green (touched 193
  EXIT 0, tsc, generality, lock 102/102, drawcheck PASS; REPORTED); accept held. RULED (a): 'taught' means SHOWN: a lesson dropped
  before it is shown goes back to the engine as untaught (the next thing of its kind teaches it); never re-sent while waiting/showing.
  Hard stop 9:50 PM. DIRECT-39 RE-SHOOTS NOW on 1c4400b4b (everything else), then cards only on the (a) hash (hard stop 10:30 PM).
- 9:07 PM ENG-CAM39 (a) code 928fc7eff: GuideQueue.tick records lines its rules drop unsaid; takeDropped(); DotGuide hands a dropped
  lesson not seen on this phone to GameEngine.lessonUntaught(id) (out of the run's seen set, never the one still waiting). dotTeach
  9/11 -> 11/11 (the hook-then-rope order + a shown lesson never handed back; REPORTED). The lead READ the diff. Sent to DIRECT-39 (one
  pass on it if its card runs had not started). Its 3-9 said-list vs base and final checks + accept on 928fc7eff next.
- 9:09 PM LANE LOOK 10. ENG-CAM39 pushed aa185a720 unasked (its own catch, the lead READ it): the calmed bat's box (Dot's keep-out, 7b's
  frame) was the hanging box over the grip, not where the calmed bat is drawn (upright under its grip): batArt.ts hangBatBox(.., upright);
  wantLines 9/10 -> 10/10, wantCamera 14/14 (REPORTED). DIRECT-39: pass 1 on 1c4400b4b running (card runs from 9:05); pass 2 merges
  aa185a720 (brings 928fc7eff) with cards both shapes + castBots + drawcheck (the camera frame moved). Lane look 11 armed 9:38 PM.
- 9:10 PM ENG-CAM39 8b(ii) MEASURED (queue events, REPORTED): "Can we hurry? Just a little?" STARTED TWICE under two keys
  (`engine:Can we hurry? Just a little?` g 79.97, `engine:say.3-9.hurry` g 85.0), event numbers interleaving (possibly two queues).
  RULED: a laid line is sent once and said once, one key (its id); find the second sender (and say plainly if two GuideQueues are alive);
  test red/green; real page both shapes; hard stop 10:15 PM; the 1-1 lesson check after (by 10:45 PM). DIRECT-39 stops pass 1 after
  its card runs; pass 2 on + aa185a720 (full: cards, castBots, drawcheck); pass 3 cards only if the hurry fix lands.
- 9:16 PM ENG-CAM39 real page on 2662bb056 (1c4400b4b + aa185a720; pushed 8211397c7), REPORTED: vs base, said on base not fix: NONE,
  both shapes; nothing said twice. The rope lesson + creep step now at x 18675/18669, the NEXT real rope (the friends' root); ITS OWN
  CORRECTION: there is no rope at 5900-6400 (base said it at 5151 near no rope at all). "A flag!" now said at x 6697/6632 (flag 6300):
  dropped unseen at flag 2200, handed back, taught at the next flag. The calmed bat card clear of the (now correct) bat box every sample
  g 16.6-19.2, both shapes. Final checks on aa185a720 running; the hurry trace queued.
- 9:23 PM DIRECT-39 pass 2 on a40ae600c (code f073cee07 = aa185a720 merged), REPORTED: tsc, tests 124/124, drawcheck PASS both, castBots
  1-12 both every line 12/12, 108/108 shrine, 0 rescues, min 157.3 s (adult/middle medians +0.4-3 s, the cub's calm clock). The cub's
  whole calm PASS both shapes (y 836 on the bough; the homing case forced headless, cubhome.mts: straight up its post x14880, lies at 836);
  the upright bat card PASS. The lead LOOKED, CONFIRMED two: (1) sideways card-04-x3834: the bat card's right end touches the bat's head
  and an eye; (2) sideways card-18-x18614: "Flick up by the post to grab on." up while he already hangs on the root. The lead CHECKED
  level39.ts: 3-9's only ropes are the bat's hook 3735-3810 and the root 18570-19110 (ENG-CAM39's correction right; the earlier
  "rope at 5900-6400" was wrong, the lead's and DIRECT-39's). DIRECT-39's "restarts" come from its bot's Dot shadow (keys by id) and the
  +N badge: one queue, each line started once (ENG-CAM39's trace, accepted). JOB 9 to ENG-CAM39 (hard stop 10:30 PM); DIRECT-39 pass 3
  (cards both shapes; hard stop 11:15 PM). M3 ~11:15 PM; REL then; "push" Matt's morning.
- 9:26 PM ENG-CAM39 job 9 code f6ea5573f (on aa185a720). (a) MEASURED first: the frame was inside the read window and the box covers the
  bat as drawn; the gap: a card is placed once and moved again only if Pokey comes under it, so the view moving after (7b's pan, his run)
  carried the bat under it. Fix: dotGuidePerch.ts cardOnWant; DotGuide places a card up again when a want box comes under it (<= 2/s).
  (b) lessons.ts: lessonStale('rope') while he hangs, pickLesson never picks it while he hangs, engine ropesToTeach leaves out ropes
  he has hung on this run. dotGuidePlace 16/17 -> 17/17, dotTeach 11/12 -> 12/12 (REPORTED). The lead READ the diff; trial merge onto
  t-direct-39 a40ae600c clean. DIRECT-39 PASS 3 now (cards both, drawcheck, watch for a jumping card; hard stop 11:15 PM).
- 9:26 PM ENG-CAM39: the 1-1 lesson check had not run because the page bot CRASHES on 1-1 (firsttimer.ts:8310, process.env without its guard;
  a harness bug, base and fix alike; the earlier timeout: 1-1's prologue). Patched in its scratch only; 1-1 upright base vs fix rerunning,
  report by 11 PM. Carried to Next item 3 (the bot guard, the shadow's keys, the long untapped card).
- 9:34 PM MATT: "Lets stop at 1030p". RULED: ENG-CAM39 and DIRECT-39 hard stop 10:20 PM (push + EXACT NEXT STEP; no new code after);
  REL-1213 told: no M3 tonight, idle, M3 at tomorrow's start. 3-9's "push" moves to Monday, ~4-5 h after the start (REL's full set
  2.5-4.5 h, the lead's play, the link). Wrap-up reminder armed 10:21 PM. Matt told.
- 9:37 PM DIRECT-39 PASS 3 FINAL 2a8be62c1 (code 36b3dd521 = f6ea5573f merged): tsc, tests 126/126, drawcheck PASS both, castBots 1-12
  both every line 12/12, 108/108 shrine, 0 rescues, min 157.3 s; cub calm + collar card PASS both; tips at their spots; "A flag!" x6626
  (REPORTED). THREE FAILS, the lead LOOKED at the frames (CHECKED): (1) both shapes the bat card "Look! It's copying you." stays ~12 s
  (16.3-28.6 s upright) while the bat is off screen from ~19 s (bat-upright/bat-12-g25.1-x6070: card, no bat); (2) sideways the card
  JUMPS 4 times while up, all after the bat left view (bat-sideways/bat-04..07); (3) both shapes "Flick up by the post to grab on." up
  (+2) while he HANGS on the root (card-18-x18577): 61f9fbdac is the fix, not in pass 3. RULED: (1)+(2) = ENG-CAM39 JOB 10 on a new
  branch t-eng-cam39-j10 from 61f9fbdac (a want's line ends within ~1 s of its want leaving view, under min time = dropped unseen;
  a card never moves while its subject is out of view; RED test first; 10:20 PM stop + EXACT NEXT STEP); t-eng-cam39 stays at
  61f9fbdac for the lead's accept.ts. DIRECT-39 stays stopped; Monday pass 4 = 61f9fbdac + job 10. 3-9's "push" -> Monday ~5-6 h
  after the start; Matt told.
- 9:38 PM LANE LOOK 11 (the trigger; its text predates pass 3). ENG-CAM39 (its events READ): took job 10 on t-eng-cam39-j10 from
  61f9fbdac, t-eng-cam39 code untouched (report draft 8b50ca7d1 only); 61f9fbdac final checks + page run + the 1-1 pair running (1-1 base
  reached the shrine at g45.6). DIRECT-39 stopped, nothing running. Lane look 12 armed 10:08 PM, wrap-up 10:21 PM.
- 9:43 PM ENG-CAM39 JOB 10 code 6d5cf7b7a on t-eng-cam39-j10 (from 61f9fbdac; diff READ by the lead): TickEnv.away (a line whose
  wants are all out of view ~1 s ends; under min time = dropped unseen; a waiting one is dropped), engine.wantInView, DotGuide ends a
  card whose subject is out of view instead of re-placing it (its code-read cause of FAIL 2). wantLines 10/11 -> 11/11, wantCamera
  14/16 -> 16/16, the guide suites green, tsc 0 (REPORTED). 61f9fbdac PAGE: the root card not shown while he hangs, both shapes PASS
  (REPORTED); the bat card 16.4-26.6 s as expected before job 10. RULED: GO for job 10's page run tonight (3-9 whole, both shapes,
  said-list vs 61f9fbdac; any want line lost = STOP); touched/lock/drawcheck/accept on 6d5cf7b7a are Monday's.
- 9:56 PM ENG-CAM39 JOB 10 PAGE PASS (scratch 0bafd387b = a40ae600c + 61f9fbdac + 6d5cf7b7a; proof 05b0723f1, code head stays
  6d5cf7b7a): the bat leaves view g19.6 / 19.8, its card gone 20.6 / 20.8 (was 28.8 / 29.5), 0 card moves after (was 6 sideways); no line
  lost or new, 18/18 upright, 19/19 sideways, spans within ~0.5 s; the root card not shown while he hangs (REPORTED). The lead READ
  job10-page-sideways.txt (last bat line 20.3 s, next card the flag 46.3 s, shrine, pageErrors 0) and LOOKED at
  job10/sideways-bat-card-up.jpg (the card off the bat, the bat in view): CHECKED. 61f9fbdac drawcheck 3-9 PASS both; 1-2 base vs
  61f9fbdac: same 6 lines + the bounce and flag lessons the base never taught (REPORTED). The lead skips accept.ts on 61f9fbdac:
  MONDAY's accept on t-eng-cam39-j10 6d5cf7b7a (--base ee47a6465) covers it. Monday for ENG-CAM39: touched + tsc + generality, lock
  (lock-db2b.json), drawcheck 3-9, then the lead's accept.ts; then DIRECT-39 pass 4 (a40ae600c + 6d5cf7b7a), then M3 to REL.
- 10:14 PM WRAP-UP (Matt's 10:30 PM stop). ENG-CAM39 STOPPED: 61f9fbdac touched 193 files 1616 tests 1614 pass 2 todo (pre-existing;
  which tests carry them is owed Monday, a todo counts as loosening) 0 fail, tsc 0, generality PASS, lock 102/102 vs db2b3351a
  (REPORTED; logs on t-eng-cam39 8787aa47e, reference only after 61f9fbdac). ~5 h 45, ~$67 by its usage figure. list_sessions read in
  full (3 pages): NOTHING RUNNING; ENG-CAM39, DIRECT-39, REL-1213, ENG-FALL2, ENG-BAT idle. Lead reminders deleted; Matt's own
  Morning brief + Heartbeat left alone. Monday's first steps: the scoreboard above. 3-9's "push": Monday ~5-6 h after the start.
