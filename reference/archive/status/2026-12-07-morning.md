# Status (one page; rewritten, never appended). Lead: session_01FhBbYNaMzqjyr4Y3Ldjhke. Mon 12-07, updated 8:53 AM ET.

Rules: `reference/RULES.md`. CHECKED = the lead saw it himself; REPORTED = a helper said so. Every time here comes from `date`.
Sunday night's full log: `reference/archive/status/2026-12-06-night.md`. Saturday: 2026-12-05-*. Friday: 2026-12-04-*.

## Matt's rulings (standing)
- WORLD 3 GOES ONE LEVEL AT A TIME, each released when ready: that level's new pieces, then the level, then its release.
- 3-3 NEXT. 3-3's exit: THE GIANT'S LAST STAMP BREAKS THE PACKED MUD WALL (no lying-down ramp). 3-3 = Inside, the board's mix
  (`reference/plans/W3-ONE-GAME.md`; t-board-33 3-3.md s6). New levels are built DIRECT, as data (like 3-2).
- Every new Dot/Pokey line needs Matt's word. Painted art: Hugging Face first, the lead decides each job (the giant included); the HF
  allow rule in .claude/settings.json needs Matt's own words ("add the Hugging Face rule"). Asked for at 5:03 PM Sun; not given yet.
- Sat 2:15-2:30 PM: "just make decisions"; "100% urgency ... put expectations out there and meet them"; "scrap the engine" rather than
  perfect it; "solve the WHY"; "use Fable 5.2". The lead decides; only "push" is his.
- Sun 5:00 PM: "Start up".
- Sun 6:56 PM, to the lead's question on 3-3's new lines (A all six / B lines 1 and 5 / C his edits): "U decide". The lead's ruling (6:57 PM):
  ALL SIX of the board's lines for 3-3 (the threads swing; keeping you warm; feet are loud [only if a data trigger exists]; bigger with
  my eyes open; packed solid; "it's a sloth" + "Standing still runs in the family"), and 3-3's blurb under the same word: "Something
  huge is walking in the dark. Follow its footprints." Matt may change any of them; the HF rule still needs his own words.
- Sun 9:44 PM: "at 10:30 today. Be ready to close up for tonight." Closed 10:08 PM: every lane stopped, all work pushed.

## Promised to Matt
- MON 12-07 BY 10 AM ET: 3-3 ON MATT'S TEST LINK, the lead plays it to the exit first. MET 8:52 AM (played 4 shapes + 2 on the built files).
- MON 6 PM ET: the decision point, 3-3 ready for his "push".
- The lead starts again at 7:00 AM ET Mon (scheduled wake); told Matt 9:46 PM: a later start puts 10 AM at risk.

## Monday morning (7:04 AM; 7:14 AM)
- 7:14 AM: ENG-33K DONE 7:09 AM (REPORTED): t-eng-33k 273d29160 = ENG-33L's closing-dark test (25/25; with its plant 24/25) + t-eng-33i's
  last head merged (33I had fixed its own REPORT line; no hand edit). gaitBots 11/11, tsc 0, timecheck PASS. CI 47817001546 running.
- 7:14 AM: DIRECT-33S2 (REPORTED 7:13): corridor -2,200; closing from 12480, out 18; Dot 13490; 0.9 s footfalls both settings. Wait at
  the mark 10.0 s sideways (11 footfalls heard) / 6.4 s upright: accepted (bar 10 s). Reveal in view 13/14: CHILD Normal upright, the
  body 9 px past the view's right edge. RULED (a): engine, not level; the test stays as written. ENG-33M to ENG-33K (brief
  briefs-1207/eng-33m.txt): the follow view leads toward a closing walking off. Push by 8:05, hard stop 8:15.
- 7:17 ENG-33M found the root (CHECKED by it): the upright view already leads; the CHILD is ~600 px back because the walk-off out-walks
  his thumb (93 vs ~64 px/s); 40 seeds: CHILD N upright 29/40, sideways 38/40. RULED 7:18: the PACE RULE first (a nose closing's
  walk-off keeps to its follower: no next step while he is > N px behind its rear; head forward, not listening), camera second only if
  spare time. Brief updated. Same clock: 8:05 push, 8:15 hard stop.
- 7:23 AM: THE LEAD'S PAGE PLAYS (CHECKED; scratchpad play/play33.mjs: keyboard, the real page, the dev server, a player's reading of the
  giant; tapeplay cannot play a direct level). Sun's data, N upright: exit, 0 hits/knocks/trod, 3:04; the giant NOT in view at "it's a
  sloth" (the rough spot). 33S2's data (9e4cbb3f + t-eng-33k 273d29160): N sideways 3:05 and E upright 3:04, both 0 hits, 0 knocks,
  0 trod, 0 page errors, petals 27/27; at the mark ~12 s from its walk-in to its walk-off over him; the giant IN VIEW at "it's a sloth"
  (at my pace); Pokey's line 7 s later. N upright 3:06 + E sideways 3:12: both 0 hits/knocks/trod/page errors (4 of 4 shapes).
- 7:31 ENG-33M PUSHED (REPORTED): t-eng-33k 89f81a1e3, NOSE_KEEP 400 (gait.ts, gaitPiece.ts rearNext; gaitNose.test.ts 23/23, red 22/23
  with the plant). Reveal "in view at it's a sloth" seeds 1-40: every tier and shape 40/40 (CHILD N upright was 29/40; rear 311+ px
  inside the view). 164/164 gait+camera tests, gaitBots 11/11, 3-3 level test 16/16, castBots 360/360, lock 3264 unchanged. Camera part
  dropped (not needed). ACCEPTED 7:38; the diff CHECKED by the lead (scoped to nose closings). t-eng-33k FROZEN at 89f81a1e3 for 3-3;
  ENG-33K on call until the link is up, then the thumb job (t-eng-33n). CI 47820904473 running.
- 7:36 AM: THE LEAD'S PAGE PLAY of the pace rule (CHECKED, LAG=8: he stands 8 s once the wall breaks), N upright and sideways: the giant
  stops ~400 px ahead and waits (sideways whole in view, upright its rear half at the edge), walks on as he comes, in view at "it's a
  sloth"; 0 hits/knocks. Reads as waiting for him (a held step; the flat stand-in until the painted giant).
- 33S2's data had no CI run (its head was a [skip ci] logs commit): told to push its 89f81a1e3 merge WITHOUT [skip ci]. Its 5 paint ids
  CHECKED off paintcheck.known.json; its level33.ts diff CHECKED data only. Check-in re-armed for 8:05.
- 7:39 AM: LANES 3 of 4: DIRECT-33S2, ENG-33K (on call), REL-33 session_01FhBbYNsnVYeNjsit3kqNV4 (Opus xhigh, brief
  briefs-1207/rel-33.txt; release-0.10.7 = main 2c2a49d65 + t-eng-split31 ab163dea3 now; t-direct-33s final on GO-2; report by 1 PM).
  CHECKED in a trial merge: one conflict, gates.yml (the split's rolled matrix vs 33S's added gaitBots.test.ts) -> the split's file +
  gaitBots as a rolled.units.json unit. Trial test-link build in that shape (scratchpad link33): 417 files, 6.7 s; against the live
  link 10 files to send, 9 to remove (9.6 MB): one publish call.
- 8:04 REL-33 (REPORTED): merge 1 clean, registrycheck + tsc pass, lock main vs merge 1 byte-identical (102/102); release-0.10.7
  f7c6f8526 pushed [skip ci] (tree = ab163dea3, already green). It refuses merge 2 unless 89f81a1e3 is an ancestor (CHECKED it then
  was not; 33S2 merged it at 8:06).
- 8:07 DIRECT-33S2 (REPORTED): t-direct-33s 99ba833f7 = data b66449a3 + 89f81a1e3 (CHECKED: holds it; its code = my play tree, 0
  diff lines). Level test 16/16 (reveal 14/14), castBots 40/40 every tier both settings, giant counts zero, lock 101/102 (3-3 only),
  drawcheck + paintcheck 1/3 PASS, sayspage x4, 80 stills incl. the giant standing 8 s for him. Its merge went up under a [skip ci]
  commit (no branch CI; the release branch runs the full set). Its rough spot: the reveal flag 30 px past Dot's line ("CHECKPOINT!"
  and Easy's heart pop during the reveal; seen in the lead's stills too). RULED 8:06 AM: move it (data) past Pokey's line; no flag, heart
  or checkpoint text on screen during either reveal line. NEW FINAL 8:45 without [skip ci]; REL-33's GO-2 waits for that hash.
- 8:14 my flag bar NARROWED (my own bar was too strict: a standing flag is scenery): no checkpoint POP (text or heart) while either
  reveal card is up; the levels.test gap rules kept; the shrine not pulled in under PIECES 1d. 8:17 33S2 (REPORTED, played 16/16):
  last flag BEFORE the wall at 13110 (popped ~4 s before Dot's line), flags 8000/10000/11750/13110, shrine Dot+1,610 = 15100 (1d's
  1,600 kept), out 16. RESIDUAL it named: a fast adult reaches the shrine 10.8 s after Dot's line; Pokey's card due +10.9 Skip tips,
  +12.6 Easy Help (the lead's default-Tips plays: +7 s). GO 8:17 AM; it measures yes/no per tier/shape/setting; any "no" goes to Matt as
  a named rough spot; the cure is engine-side (the clear waits for the level's last story card), after 3-3's link.
- REL-33's What's New (5 lines, title "Something huge in the dark") APPROVED 8:09 with lines 2+3 merged; claims re-checked on GO-2.
- 8:13: the lead's dev server had died; the first two final plays crashed at the start (nothing played). Server now a tracked job;
  final plays rerunning on 99ba833f7's code, then again on the flag head.
- 8:37 DIRECT-33S2 FINAL t-direct-33s 289a5417c (CHECKED: holds 89f81a1e3; pushed without [skip ci]: CI 47832506735). REPORTED:
  level test 16/16, castBots 40/40 every tier both settings, giant counts 0, lock 3-3 only, drawcheck, sayspage x4, 80 stills; the
  Pokey's-card table: Tips yes (+3.4 s+), Skip tips and Easy Help NO for fast tiers. Lane done. GO-2 to REL-33 8:38.
- THE LEAD'S PLAY OF 3-3 TO THE EXIT (CHECKED) on 289a5417c's code (dev server; 0 diff lines to the link's game code): Normal upright
  3:03, Easy sideways 3:09, Easy upright 3:06, Normal sideways 3:07, + Normal upright dawdling 8 s after the wall: ALL 0 hits, 0 lives,
  0 knocks, 0 page errors; at the mark ~6 s walk-in, hold, sniff, walk-off over him; the giant in view at "it's a sloth"; Pokey's line
  ~7.2 s after Dot's; the door ~13 s after; NO checkpoint pop at either line (stills); Flawless, 27/27 petals. ON THE BUILT LINK FILES
  (scratchpad play/play33b.mjs, the engine found through React's tree): Normal upright and Easy sideways, both 0 hits/knocks/errors.
  smoke.mjs OK. The test link: link33 = main + t-eng-split31 ab163dea3 + t-direct-33s 289a5417c (gates.yml: the split's).
- 8:53 AM: 3-3 PUBLISHED on Matt's test link at 8:52 AM (artifact version 1796651525-8a88; 10 files sent, 9 removed; dist-published
  recorded). PROMISE MET (10 AM). Matt told (picture + phone notice).
- 8:53 AM: ENG-33N to ENG-33K (brief briefs-1207/eng-33n.txt): a stage's last story line is never lost at the exit; t-eng-33n from
  89f81a1e3; push by 10:30, hard stop 11:00; joins 0.10.7 or the next release: the lead's call after its report.
- ENG-33M's run 47820904473 (89f81a1e3): 16 success, 3 running (8:06 AM). Check-in re-armed 8:36.
- Started 7:01 AM. LANES 2 of 4: DIRECT-33S2 (brief direct33s2.txt; FINAL 8:45, hard stop 9:15) and ENG-33K (ENG-33L's closing-dark
  test + a timecheck fix, push ~7:25). Next check-in 7:35 AM (send_later).
- Overnight CI, CHECKED by the lead (gh api): 33H ba1082a1e SUCCESS; 33J/33L 02c979def SUCCESS; 33I cb9795b77 SUCCESS. 33K 0c841e96
  FAILURE, gates/gates only: timecheck, ENG-33I/REPORT.md:3 "10:25 PM" typed ahead in a 9:56 PM commit -> 33K fixes the line (not the
  check). 33S cbc822c62 FAILURE: paintcheck(1) "5 fixed ids still listed" (3-3|moss_stone h52 pillar, h60 ground, h70 step, h80
  ground, h80 step: the old 3-3's) -> 33S takes them off paintcheck.known.json; test(3) = the CHILD played test before the bot fix.
  33G bd9ff2776 FAILURE: the same paintcheck + its named red (fallback only).

## Where the line stands (closed Sun night)
- LIVE: 0.10.6 "Down into the dark" (3-1 + 3-2), APK v0.10.6-51 on Releases (CHECKED Sat).
- LANES: 0 running. All four helpers stopped clean (last: ENG-33I 10:17 PM, each said: nothing left running).
- 3-3 = t-direct-33s 3743e70b (DIRECT-33S, Opus 5.5 high, session_01FhBbYNoJNXCjGA2KTvAKBm): the finished pieces, one giant
  walking its circle (body 1 into the dark, body 2 out of it toward him and back, body 3 the closing nose to nose from behind), the
  reveal past the wall, 1,950 px of quiet floor. REPORTED on the head: directLevel33.test 16/16; castBots 1-40 both settings every
  tier 40/40, 0 hits, fastest 180.9 s; giant counts all zero, wall 14/14; sayspage every setting; 76 stills. NOT rerun on the head:
  the lock, drawcheck (both CHECKED by it on 0fc73eaa7); the affected list (111 files) NOT RUN. LEAD CHECKED: the level33.ts diff
  (data only); FT_CHILD Normal 1-40 both shapes 40/40 on 149f6358a + t-eng-33k; the stills 9b (nose to nose) and 9f (reveal).
  ROUGH (the lead's, from the stills and reports): the giant is already gone when Dot says "it's a sloth" (9f); he waits ~35 s at
  the mark (ENG-33I's says page: 35.3 s Normal, 39.7 s Easy); the corridor before body 2 can shrink ~2,200 px now.
- ONE ENGINE HEAD for 3-3: t-eng-33k 4197b812 (code 0c841e96 = 3eaf0058 + one line from the 33J builder's patch: standing for a
  giant's stop is waiting, not stuck; inherited stuck flags now 0) = t-eng-33i (33D/E/F + 33H + 33J + 33L + 33I + sayspage at the nose
  mark) + ENG-33K (the bots' dodge). Each piece's report: reference/qa-reports/ENG-33{H,J,L,I,K}/REPORT.md on its branch.
  - ENG-33K (Fable, session_01FhBbYNkNWSwNHWfn9cLnhd): FINAL ACCEPTED; re-FINAL 10:18 PM on 0c841e96 (REPORTED: both 3-3 files 560/560
    with 0 stuck and 0 rescues too; 33S head 3743e70b holds only 3eaf0058, so 33S merges 4197b812 first thing). Red 6/112 on base to green; both 3-3 files 560/560 (0 knocks,
    0 trod); 136/136; tierBots 9/9 exact; lock 3264 builds unchanged x2; bots' limits unchanged. Not run: 32 other importers.
  - ENG-33I (Fable, session_01FhBbYJn3MCF8ZRoeciwdVH): ACCEPTED. t-eng-33i 6d6f0110 (code cb9795b77): red 1/16 to green, 211/211,
    lock x2, drawcheck PASS, sayspage 4/4 on 3-3. The mark: a worn hollow ringed with pebbles. Importers 40/41 files, 413 tests
    411 pass 0 fail (2 skip/todo); darkBots.test.ts stopped unfinished (command in its report). Last docs head 357d99121.
  - ENG-33L (the 33J builder, session_01FhBbYLiDihMisxB8utP3hc): ACCEPTED as stopped. t-eng-33j 37a091e25 (code 02c979def): a body
    he follows fades as the dark closes over it (1.8 s), gone; the lay refuses a walk off + fade past the exit. 107/107, lock x2,
    drawcheck. NOT DONE: one plant uncaught (a closing with intoDark kept in view): its test is
    reference/qa-reports/ENG-33L/closing-dark-test.patch.txt on t-eng-33j (`git am`), test only.
  - ENG-33J: ACCEPTED (t-eng-33j 54f5df9a7). ENG-33H: ACCEPTED (code ba1082a1e). ENG-33D/E/F: run 47721662425 SUCCESS 19/19 (CHECKED).
- Fallback 3-3: t-direct-33g bd9ff2776 (DIRECT-33G, DONE; sleeping fallback + 33H + reveal spacing; 557/556, one named red).
- CI (CHECKED 9:43 PM): SPLITROLLED 47723775933 SUCCESS 29/29 (seed parts max 23 min; test shards up to 38.1 min). Queued all night:
  33H 47730748829 (running), 33J/33L 47737366043, 33I, 33K, 33S, 33G runs. Read them first thing.
- RULED tonight: 33J's footfalls sound while it walks in unseen (keep); a closing's `out` stays data, the lay refuses walk off + fade
  past the exit; the 2 spared misses (CHILD Normal s10/s23, first body) are the bot's thumb (firsttimer.ts thumbify 6536-6541, a
  phantom left press after a late lift-off): its own engine job AFTER 3-3 ships; 3-3 carries them named.

## Next, in order (Mon morning)
1. 7:00 AM: read the CI runs (gh api). Send DIRECT-33S its morning job: `reference/handoffs/briefs-1206/direct33s2.txt` (the reveal
   in view, the wait at the mark to <= 8 s, the corridor shrink, then the whole bar on the final head; FINAL 8:45, hard stop 9:15).
   Send ENG-33K: `git am` ENG-33L's closing-dark test onto t-eng-33k, red with the plant, green without, push (~7:20); 33S merges it.
2. ~8:45 AM: the lead plays 3-3 to the exit, Normal and Easy, upright and sideways; looks at every beat's still.
3. ~9:15 AM: `python3 tools/testlink/build.py`, then publish_files to slug 6f9a6a43-ac66-4d58-a876-d14b7a84d968 (HANDOFF.md 6).
   Tell Matt by 10 AM what is CHECKED and what is REPORTED.
4. 3-3's release: one session (Opus 5.5 xhigh): main + t-eng-split31 + t-direct-33s; the full set once on the exact head, plus
   sayspage.mjs; a PR only when Matt says "push"; then the deploy and the APK on Releases.
5. After 3-3 ships: the bot's thumb job (above); sayspage.mjs as a CI gate; the 'say after N misses' trigger for 3-3's line 3.
6. Logged follow-ups (not urgent): see the archived log's list (castBots glow-waiting bot; 3-1's 9 stuck lines; test shards have no
   timeout; 29 CI jobs vs ~20 runners; 3-2's note line late and in two pieces; pieces cull with v.w / v.zoom; and the rest).

## Scoreboard (RULES: levels live / hours per level / dollars per level)
- World 3 levels live: 2 of 9 (3-1, 3-2; 0.10.6). 3-2, built direct as data: about 2.2 h of builder time (DIRECT-32, 12-04). 3-1, on
  the shared level maker: weeks (its kit from 11-22).
- Dollars, the 0.10.6 release push (Fri + Sat helpers, CHECKED from session records except ENG-REDS): REL-W3 $61.77, ENG-REDS ~$35
  (a guess), ENG-31FIX $68.96, REL-31 $38.18, ENG-COV31 $8.95+: about $213 for 3-1 + 3-2. 3-3's pieces so far: ENG-33A $37.33 +
  ENG-33B $88.22 + ART-33 $5.41 = about $131. The lead's own session is not counted.

## Retro: 0.10.6 (3-1 + 3-2), where Saturday's hours went, by cause
- Waiting on CI: three full runs on the same game bytes, each ~100 min, because ONE list (3-1's seeds, 72-100 min alone) ran in one
  job, and its time cap was raised twice after a run came within 20% of it. About 3.5 h of the day's wall clock.
- Reds found at the release, fixed in parallel: 3-1's lay faults (ENG-31FIX), the meter's dark price (ENG-COV31), the sideways draw
  budget (ENG-DRAW31). About 6-7 h of engine work; the full set on GitHub surfaced them all in one run.
- The lead's misses (typed times, two wrong counts): minutes, each corrected the same minute.
- THE ONE CHANGE: no seed-list job over 40 min (ENG-SPLIT31, a change in code: the shard plan). Kept only if 3-3's release full set
  runs under an hour; measured on 3-3's candidate run.

## THE WHY (Sat, CHECKED) and its fixes
(1) 3-1 sat on the shared level maker, so 3-1 fixes moved other stages -> a world's change is its kit's choice; (2) the full set ran
only at release, ~6 h in one box, so reds came days late -> the full set on GitHub in ~1-1.5 h on every release-* and t-* push; (3) time
went into polishing the level maker -> no polishing; new levels built direct, as data. Saturday proved (2): every red surfaced in one run.

## The lead's own misses (Sun)
- 5:41 PM: wrote "5:42" in STATUS before reading `date` (5:41); corrected in the next commit. 5:50 PM: commit 3b645ac28's subject says "5:51" (date read 5:50 in the same step; typed ahead). 6:13 PM: my message to 33G said "6:14" (the clock read 6:12); typed again. 6:39 PM: two messages (to 33D, 33G) said "date 6:40" without running date (clock 6:39); and commit e7e8fc4e7's subject typed "6:40" (date 6:39). FIX NOW: every commit subject and message time is built from $(date) in the same command, never typed. Standing fix from Sat: `date` in the same step as every message that carries a time; count rows x seeds before a total.
- Sun night: none new logged. Mon 7:05 AM: my two 7:0x AM messages to 33K and 33S said "date 7:09 AM"; typed, not read (the clock
  read 7:04 AM at the next step). FIX (already standing): build the time in the same step from date; never type it.
