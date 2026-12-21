# Status (one page; rewritten, never appended). Lead: session_01FhBbYNaMzqjyr4Y3Ldjhke. Fri 12-11, updated 11:02 PM ET.

Rules: `reference/RULES.md`. CHECKED = the lead saw it himself; REPORTED = a helper said so. Every time here comes from `date`.
Yesterday in full (3-6 built, its fixes, the night call): `reference/archive/status/2026-12-10.md`; earlier days beside it.

## Matt's rulings (standing)
- NO TUNNEL VISION (Matt 11-18 5:15 PM: "we have to keep switching out the builders because I don't want tunnel vision"; restated
  12-11 10:06-10:08 PM): design choices come from FRESH helpers who decide for themselves. The lead gives them the story and the rules,
  NEVER a game, a pair to choose from or his own picks. "You tell them what the story is behind it. They decide it. They pick what they
  think should be based upon what makes the game great." Three helpers, back-and-forth, then the directions; Matt and the lead take
  only the best parts. (Lost when RULES.md replaced the old notes 12-03; the lead's miss 12-11 was handing World 4's raters games.)
- World 3 goes one level at a time, each released when ready (pieces, then the level, then its release). Levels built direct.
- WORDS: Matt 12-11 10:28 AM, asked 3-7's words: "Going forward you can make these decisions." The LEAD now decides each level's new Dot and
  Pokey lines (12-word cap per card; from the board's pitches; in character) and names them to Matt in a line when the level ships. 3-7's set
  DECIDED as asked (STATUS "3-7's words" below). "Just make decisions"; "100% urgency"; "solve the WHY". Only "push" is his.
- Builders on Opus 5.5 (engine high, xhigh for the hardest; levels high; release xhigh); Fable 5.2 an ADVISOR only.
- Painted art only (HF first); a code-drawn stand-in for a major look never ships. HF balance ~$25.35 (keep ~$10 in reserve).
- 12-04 (archive 2026-12-04-log.md:20-37): 3-6 = the board's mix WITH THE LEAD'S CHANGE: the right fern GLINTS IN DOT'S LIGHT (not
  stillness). The page: `git show origin/t-board-36:reference/design/v2/3-6.md` section 6. 3-7, 3-8, 3-9 picked the same day.
- 12-11 10:08 AM, Matt: "Start up... Let get a few done today."
- 12-11 2:49 PM, Matt: "3-6 is good to go.  Lets wait until later to merge and see how many of these other 3 will make it too." = 3-6
  APPROVED, merge HELD (no PR yet; not a "push"). ONE merge later: release-0.10.10 (3-6) + whichever of 3-7 / 3-8 are ready, one PR on his
  "push". Tonight's release session therefore builds ON release-0.10.10 (f55b1115b) and adds 3-7 and 3-8. 3-9 has not started (no pieces).
- 12-11 10:11 AM, Matt APPROVED 3-6's words, all as written (nine lines incl. the lamp line split in two; thimble, spectacles, button tin,
  brooch, locket). 3-7 = the board's mix WITH THE LEAD'S CHANGE: threads and ledges ALWAYS THERE, dark, faint glints show them; not
  stillness (archive 2026-12-04-log.md:34). Its page: `git show origin/t-board-37:reference/design/v2/3-7.md` sections 2 and 6.

## Live
- 0.10.10 LIVE (3-6, 3-7, 3-8) since the publish at 10:53 PM 12-11: main db2b3351a (PR #86 merged by Matt 9:57 PM), APK v0.10.10-54 on Releases.
  CHECKED: Publish run 48922322099 SUCCESS, pages run 48926978369 SUCCESS, gh-pages cf29f26f9 "Publish db2b335" loads a bundle holding
  0.10.10 (read via raw.githubusercontent; the github.io host itself is refused by this session's proxy). Was: 0.10.9 since 12-09.
- Matt's test link EnK5 = 1797012136-e3b4 (1:02 PM): the 0.10.10 candidate, release head 5d5c2a2e8 (3-6 as it ships). Built by the lead
  (build.py, 426 files; against the live link by checksum 10 changed, 9 removed: code only); dist-published kept locally.

## Today, Fri 12-11: what reaches Matt, and by when
- **3-6 APPROVED by Matt 2:49 PM, merge HELD** to go in ONE merge with 3-7/3-8 (above). Was: **3-6 READY FOR PUSH, told Matt 1:07 PM** (ahead of the ~4 PM estimate): CI 48829976904 completed SUCCESS 30/30 on head_sha 5d5c2a2e8
  (CHECKED); REL-1210's full set REPORTED green (REPORT/PR-BODY on release-0.10.10 f55b1115b, report-only after the freeze, CHECKED by
  diff); the lead played it both ways and republished the test link (below). On "push": a non-draft PR release-0.10.10 -> main with
  PR-BODY.md, then the deploy and the APK checks (methods/release.md). REL-1210 ARCHIVED 1:07 PM; cost $25.42.
- MATT 10:16 AM: "Need to get up to 3-8 done today. Im challenging your management skill and pushing you hard today to start figuring out
  some of our issues." THE PLAN (the lead, 10:18 AM): 3-6 ready for push ~4 PM; 3-7 and 3-8 in ONE release tonight, ready ~9:30 PM if nothing
  breaks (said to Matt as a target, not a promise; a slip is told the same hour, and by 3 PM if 3-8 will not make it).
  HOW WE WORK TODAY (the issues 3-6 showed, each with its fix, tried today and kept only if the hours drop):
  1. The next level's pieces run BESIDE the current level (ENG-37A and ENG-38A both started this morning), not after it.
  2. No separate merge box: the level builder merges its accepted piece heads by hash as its first step; a conflict is an engine fault (stop).
  3. Faults found at the end: the level runs the whole unit suite right after it is laid (cards/level.md step 3, 12-10).
  4. Lanes miss tests that read what they changed (castBots.test 12-10, UI-22 today): the touched set is BUILT BY A TOOL from the importers of
     every changed file (ENG-36R job 8), and the lead runs it before accepting any engine head.
  5. Words held to the end: Matt's words for 3-7 and 3-8 are asked at the start of each level's build, one question each.
  6. Scope: the lead cuts each board to what lands in a day (3-8's cut is in briefs-1211/eng-38a.txt); the cut is named to Matt.
  7. Art waits on the lead: the lead paints each level's pictures on HF as soon as its plan gives the list and sizes.
- 3-6 "Grandma's Things" in 0.10.10 (with Dot's lines on time and the rail head's drift). Words APPROVED 10:11 AM. The chain:
  ENG-36R job 7 (the rock cover at its own scale; GO 10:09 AM, budget 45 min, hard stop 11:40 AM) -> DIRECT-36 part 1 NOW (merged
  98be3f7e7: tsc, tests, castBots 1-40 rows, 4 traces, walked probe; budget 1 h 15 from 10:10 AM) and part 2 after job 7 (stills,
  drawcheck) -> REL-1210 phase 2 (one hash), the full set once -> the lead plays the built page to the exit both ways -> Matt's "push".
  Estimate for "ready for push": about 4 PM if every check is clean (the lead ran 3-6's registration check and played it 12-10; rule 1).
- 3-7 "deeper in; the hidden door to the glowworm river": pieces started 10:13 AM (ENG-37A, plan first). No date for 3-7 until it is
  built and the lead has run its registration check and played it. Matt's "a few today": the honest read is 3-6 live today and 3-7 as far
  as its pieces and level go; 3-8 and 3-9 need their own pieces first.

## 3-7's words (DECIDED by the lead under Matt's 12-11 hand-over; Dot unless marked; each "+" is a second card)
Start: "Do you hear humming? I don't like humming I can't see." / Dead end: "Dead end. Lovely." + "The humming's coming from over there.
Across. Where we can't go." / First dark rope: "It was hanging there the whole time?!" / Over the start: "That's the big knot! We were down
there! ...We are very high." / Over the dead end: "That's our dead end. I hate it from up here too." / The river: "It's a river. A glowing
river." + "Okay, I take back some of what I said about the dark." / Pokey at the river: "We just weren't listening yet." / Lost (help rung 1):
"Do you hear that? It's louder this way." (the "humming wall" line REPLACED by the lead at 11:32 AM: this 3-7 has no wall). REPLACED 1:28 PM: lost
place 1 "The humming's this way. Past the sleepy vines. Quietly." -> "The humming's this way. Through the big hall. Quietly." (the Hall has no
sleeping vines, the lead's 12:29 ruling: the lead's own miss). ADDED 11:32 AM in
DIRECT-37's brief (briefs-1211/direct37.txt): a lost line per place in loop order (dead end, west crawl, stair, roof, far ledge, door);
the stage row S('sprint', 'The Hidden Door', 'Follow the hum. The way on is the long way round.'); the clue 'The Humming Dark' /
'Something past the dead end is humming. Dead ends do not hum.'; way.3-7 "I can still hear it humming. It's being very patient with us."

## 3-8's words (DECIDED by the lead at 11:34 AM, from the board's pitches; in briefs-1211/direct38.txt; Dot unless marked)
Start: "Who turned the threads off? Not me. I want that on record." / The bead (the hold line, ONE card; 5:11 PM "Ooh, it's warm. Put it down! Let it look for us."; SHORTENED 6:06 PM, the opening late): "Ooh, warm! Put it down. Let it look." /
Cradle: "Heavy enough to hold a door. Unlike me." (SHORTENED 6:06 PM from "...Like me. Okay, not like me."; ONE card, ruled 5:11 PM: the opening was too dense; the lead first typed "5:16", a typed time: miss) / Toss up: "Throw it up! It knows the way." / Throw: "Toss it
over first. Then we follow the light." / First miss: "It came back! It likes us." / Eyes close: "Did... the dark just blink?" / Shaft:
"Throw it up, follow it up. That's the whole trick?" + Pokey "It always was." / Look down: "Pokey. Look down. We did that." (CUT 3:20 PM: nothing lit below the shaft's top) / Out, Pokey:
"Every light I throw is somewhere I can stand." Stage row S('sprint', 'Throw the Light', 'Throw the glow-bead up. Then follow the
light.'); way.3-8 pokey('half', "It goes the speed it goes. So do I.") (CHANGED 4:49 PM: wayside.test wants Pokey in the first person and 4.5-7.6 s); the clue 'Something Still' kept. The book find's hint (finds.ts DOT_HINTS w3_book, 2:40 PM): "Throw the Light: after the pits, rest where it's quiet." Both level briefs merge the 3-6 release's frozen head 5d5c2a2e8 too (12:13 PM: not t-direct-36, which lacks the paintcheck fix);
the release that ships 3-7 and 3-8 together expects union conflicts in registry.ts / stagePlan.ts / wayside.ts / dotLinesData.ts (keep both).

## Lanes (at most 4 active; the lead opens each every 30 minutes: its branch, logs and pictures, not its summary)
- ENG-36R session_01FhBbYKTiZVgzev2ySoXuE6, t-eng-36r. CODE FINAL 3aa4ebf5c (job 7 the rock cover at its own scale, fernArt.ts; job 8
  UI-22 reads stageDescription, stagePlanGoals.test.ts; tools/team/touched.ts). Job 7 LOOK ACCEPTED (the lead looked at door 2 before/after,
  both ways). CHECKED by the lead at 10:39 AM: job 8 green 1/1 and the planted Normal-count-on-Easy RED (logs, diff in the header); drawcheck
  3-6/3-88 PASS 4 of 4; touched.ts lists stagePlanGoals.test.ts for 39708af4b..HEAD, and vs 98be3f7e7 lists fernArt + stagePlanGoals,
  the lead ran both: 5/5. Its 280-file importer run (vs 39708af4b, all 8 jobs): files 1-221 run, 0 new fails (REPORTED). STOPPED by the
  lead 11:14 AM: files 222-279 are covered by REL-1210's full set on the shipping head within 2 h (RULES 6, no repeat). Closing out: logs
  as they are, report final. FINAL b88d41a88 (logs only after 3aa4ebf5c: CHECKED by diff): runner 1 files 1-130 ok 1067, runner 2
  files 131-160 ok 231, file 280 2/2, only the known TODO R-165.312 not ok, 0 fail (REPORTED). ARCHIVED 11:15 AM; cost $16.79 (12-10 6:08 PM
  to now, the session's own usage). Its lane went to ENG-37B.
- DIRECT-36 session_01FhBbYJy58buGm2udUQ19df, t-direct-36. Part 1 DONE (c953864cc; castBots 1-40 rows CHECKED). PART 2 GO at 10:39 AM on
  3aa4ebf5c (not waiting on 36R's long run; a red there stops it): merge, tsc, touched.ts vs c953864cc and every file, registrycheck,
  drawcheck 3-6, every still (door 2 and the grotto mouth first). Budget 45 min, hard stop 1 h 15. The lead looks at every still.
  PART 2 DONE 10:58 AM (REPORTED): head c16245a4f (code eaed109f2 = 3aa4ebf5c merged clean); tsc 0; touched 18/18 (UI-22 green);
  registrycheck 3-6 PASS; drawcheck 3-6 PASS; 148 stills, no page errors. CHECKED by the lead 10:59 AM: stills-first 09a-09f both ways (the
  right fern glints; the rock cover at its own scale, no lime shape; "GRANDMA'S BUTTON TIN!"; the 1 of 5 card) and 11-card both settings,
  02c, 03a, 03c-easy, 03d. ITS WORDS FINDING, DECIDED by the lead: the end card's Meeca's-trail clue said "A Rustling Fern / A fern rustles.
  It might be the wind." (stageClue.ts:44) against Matt's glint -> 'A Glinting Fern' / 'One fern glints in the dark. The rest only look like
  it.' DIRECT-36 makes that one line, touched, 11-card re-shot (20 min); then its head goes to REL-1210 as PHASE 2. 3-7's clue ("Rude
  Ferns", now 3-6's idea) is DIRECT-37's to replace; 3-8's ("Something Still", the Prowler's eyes) stays.
  11:12 AM: head 28364721822e (code 1b3d4dae2: stageClue.ts:44 only, CHECKED by diff). REPORTED: tsc 0; touched 4 files + 8 by grep,
  136/136. CHECKED by the lead: 11-card Easy upright reads the new clue; Pokey's "It's a door." card on screen upright and sideways
  (stills-doorline; the stills harness never shows it, the walked probe does, 1.18 s). DONE; idle (kept until 3-6 ships).
- REL-1210 session_01FhBbYJYxZ6DEwNe5tRmu7q, release-0.10.10 at d0cdc534f (What's New 0.10.10 CHECKED; nothing in it names the old clue).
  PHASE 2 GO 11:14 AM on t-direct-36 28364721822e: merge, registrycheck, tsc, lock, FREEZE, the full set once, test page + pagebot, REPORT,
  PR-BODY; no PR, no deploy. Budget 2 h, hard stop 2 h 45. Then the lead plays the built page both ways and republishes Matt's link.
  FROZEN 11:29 AM (REPORTED): 92313b3e0 = d0cdc534f + t-direct-36 28364721822e, no conflicts; tsc 0; registrycheck PASS; lock vs main
  717888b01 101/102, 3-6 ONLY. CHECKED by the lead: CI candidate run 48825399288 on head 92313b3e0 (1 job running, 12 queued at 11:41).
  Running one at a time: drawcheck, castBots 3-6/3-5 s1-40, huntedBots, validate, gait, castBots.test, build, clipcheck, sayspage; page.
  LOOK 3 (11:52 AM, CHECKED in CI's own log): job 'gates / paintcheck (1)' FAILED: 'FIXED, still listed: 3-6|moss_stone|h52|pillar'. The old
  hand-built 3-6's breach, gone now 3-6 is direct (the same as 3-5 at REL-0109 9b79720d9, and 3-2/3-3). Taking it off the shrink-only list
  TIGHTENS the check. SENT: remove that one line, paintcheck --stages 3-6 --known logged, commit WITHOUT [skip ci] = the NEW FROZEN HEAD,
  cancel run 48825399288, local checks carry over only with `git diff --stat` proving the one JSON line. One new CI run (~1 h); 4 PM holds.
  THE LEAD'S PLAY (1:02 PM, CHECKED): pagebot on vite dev at 5d5c2a2e8, 3-6 adult Normal upright and kid Easy sideways: both to the SHRINE
  (154.8 / 158.0 s), lives 0, hits 0, rescues 0, page/console errors 0, every line in order (stills LOOKED AT: checkpoint, grotto, end
  card both ways). The BUILT page (tools/testlink/dist served): 3-6 opens upright and sideways, 0 errors, Pokey's bell line on screen.
  CI 48829976904 at 12:51 PM (CHECKED): 25 success, 0 failure, 5 running.
  REFROZEN 11:52 AM (REPORTED, accepted): NEW HEAD 5d5c2a2e87c1e4755cef478c7fc0c925bb787a5c, run 48829976904; 48825399288 cancelled;
  diff vs 92313b3e0 outside its report = that one line only. Done on 92313b3e0 and carried: drawcheck 48/48 PASS; castBots 3-6 and 3-5 s1-40
  9/9 PASS 360 rows each, rescues 0; validate/world1; gait 23/23; huntedBots toy. Now on 5d5c2a2e8: castBots.test, build, clipcheck, sayspage, page.
  ITS FINDING, RULED by the lead 11:57 AM: `huntedBots --pebbles` child Easy 1/3, 2 strands (main 3/3), bisected to ENG-RAIL 739b3ffd9.
  NOT a blocker: ENG-RAIL changed only tools/inspect/ (CHECKED by diff), the run is in neither gates.yml nor gates.md, the live 3-5's
  castBots are clean. Filed in Next.
  12:01 PM RUNNERS: run 48829976904 had 21 of 22 jobs queued: candidate.yml runs on every t-* push too (the lead 12-05, early warning), and
  five lanes' runs were ahead of it. CANCELLED by the lead: t-eng-36r (archived lane), t-eng-38a cc13b4d20, t-eng-37b a0e2d4212 (not final
  heads); KEPT t-eng-37a 65bef456a (final code). Told 37A/37B/38A: [skip ci] on every push today but ONE, the final code head. REPORTED
  by REL-1210 on 5d5c2a2e8: castBots.test 29/29, build + chunkcheck PASS, build:store passed; clipcheck, sayspage, page next.
- ENG-37A session_01FhBbYLbA58tP6exk1P3KPh, t-eng-37a, half A GO 10:21 AM (P1 dark threads/ledges with faint cool glints, P2 the
  let-down root, P5 met-order flags and the loop camera; toy 3-86). Pushed 1b42ffb53 + 8da2a070e (P1 P2 P5 on the toy). Budget 2 h 15,
  hard stop 3 h (~1:21 PM). LOOK 1 (the lead, 10:46 AM, diff + planted log + loopbots-1 READ at f96ec0351): live code moves only for flags
  that carry `order` (flagFurther/metOrder, levelCheck); 6/6 planted RED; kid 24/24 0 rescues; the root re-laid rolled from the map, kept down
  after a respawn. No stills on the branch yet (asked). Sent back: a doc comment jammed onto thread.ts's knotGap line. ITS FINDINGS, RULED:
  the HUD bar reads x, so on a loop it runs BACKWARDS going west -> P5b, ENG-37A's (the bar reads the met order on a loop; nothing live moves);
  a missed roof-root catch over the hub costs the whole climb -> DIRECT-37 makes that miss cheap (a flag or catch ledge at the roof).
  LOOK 2 (the lead, 11:18 AM, final stills at b9637a1c9, 8 shots both ways LOOKED AT): the painted knot, rolled root, glints right; P5b and
  the art REPORTED done (lock 102/102 unchanged). SENT BACK: Pokey's card "Seems to me we've been here." on screen in 7 of 8 shots: the
  lead traced it to 3-9's wayside line (dotLinesData.ts:234; wayside.ts:274 reads the toy as mini 9): toys get no asides, re-shoot. And
  the let-down root reads very thin upright: its on-screen width to be stated (aim ~28 world px).
  FIXED at f09787639 (REPORTED: the toy rows borrow 3-2's config at mini 9; waysideApplies now refuses a row with asides:false, set on
  3-86 only; the strand's trunk was ~9 world px, now ~28). LOOKED AT by the lead 11:25 AM: stills 2, 6, 7, 7b upright and 7 sideways: no
  card, the root reads as a root. Asked: the lock re-run on the final head. NOTED for later: the other toys still say 3-9's aside; 3-7's
  own wayside line way.3-7 "Find the bell, don't ring it..." is an old relic-hunt line with no bell in the new 3-7: DIRECT-37 replaces it
  (the lead decides the words in its brief).
  12:13 PM (b) late (it said so): touched run at file 140 of 256 after 47 min, 1100 subtests, 0 not ok; est. 12:50. STOPPED by the lead:
  files 141-256 are its CI run 48824736577 on 65bef456a (the full set on its final code). CHECKED by the lead in that run so far: 2 reds,
  BOTH from its old base 98be3f7e7, neither its own: paintcheck (1) 'FIXED, still listed 3-6|moss_stone|h52|pillar' (fixed on the release),
  test (6) UI-22 '3-6 easy: the map says 2, the stage asks 1' (3-6's Easy goal is fixed on t-direct-36: UI-22 green there, REPORTED by
  DIRECT-36). Both clear when DIRECT-37 merges the release head. Asked: lock on the head, report, final hash, [skip ci]; its lane -> ENG-38B.
  (c) 12:18 PM FINAL 4cbd04c4abf7a1893afdc440defeaf49d93500b2 (code f09787639; after it 0 files outside its report folder, CHECKED by diff).
  REPORTED: tsc 0; generality PASS; loopToy 19/19; RED on base; planted per piece RED; loopBots 3-86 108/108, 0 rescues; lock 102/102
  unchanged on f09787639; drawcheck 3-86 PASS; touched 1-140/256 0 not ok, 141-256 = CI 48824736577 (at 12:19 PM: 22 success, 2 failure = the
  two old-base reds above, 6 running). ACCEPTED and ARCHIVED 12:19 PM; cost $23.32 (get_session).
- DIRECT-37 session_01FhBbYJWQkbJePjEQrKJcLL, started 12:19 PM on 4cbd04c4a in 37A's freed lane, PLAN ONLY until GO (brief direct37.txt;
  start prompt: reads 37B's rows on t-eng-37b; at GO builds its base from 37B's final + 4cbd04c4a + release head 5d5c2a2e8; tells the lead at
  once if paintcheck/UI-22 stay red on the merged base). Checkpoint (a) by ~12:40. Its 2 h clock starts at GO.
  (a) 12:27 PM READ by the lead 12:29 PM: width ~12,800; hub 6000-7200 (spawn 6850, the knot), Hall 7200-8600, chasm 8600-8950 soft water,
  far ledge 1300 with the mouth 9400; Root Crawl 1500-6000 (5 roots over soft water); first thread x 1124; stair 200-1100 (1350/1100/850/
  600); nook + heart; roof WALK over the crawl; KNOT FIRST at 6200 then R1 over the hub, R2 over the Hall; climb down 9024; door, tunnel,
  river; exit 12400; 8 flags in met order; lines with band/beforeX. RULED: (1) the Hall WITHOUT sleeping vines (no scenery-only thorn row;
  the rail thorn hunts), a rough spot named; (2) the roof walk, yes; (3) FAULT FOUND by the lead: HUM.reach 2600 (humPoint.ts) vs the
  spawn ~2,750 px from the hum point: the start line would play in silence. ENG-37B adds `hum.reach?` (the level owns it); DIRECT-37 sets it
  (~4500) and reports the hum's gain at the spawn, over the hub and at the mouth.
  GO 12:46 PM (its 2 h clock from here): base = t-eng-37b 5eb99d669 + 37A 4cbd04c4a + release 5d5c2a2e8 (row-list conflicts expected: keep
  both); it merges 37B's follow-up head (reach + the narrowing) before its stills and final.
  12:48 PM its merge of 37A on 37B: 3 row-list conflicts as expected + 2 in engine code, both pure both-adds (lay.ts DirectLayout fields and
  layDirect's return spread; pieces/index.ts imports and PIECE_KINDS order). RULED keep both, its listed order; drawcheck 3-85 and 3-86 on the
  merged base (draw order) before a row. Told 12:51 PM: merge 37B's final 4c58a1f40 now; set hum.reach ~4500, report the gains. ALSO SENT: the
  door toy's generic card "Too dark? Stand still. The glowworms will wake." (seen in 37B's shot 1): say where it shows in 3-7; away from the
  door it is an engine question, not a level patch.
  (b) ~1:08 PM (REPORTED; its message typed "1:12 PM": told): 3-7 LAID AND RUNS: castBots 40 seeds both settings every tier to the exit,
  no run under 2:00, quick medians kid 151.8 / adult 147.9 s. ENGINE FAULT FOUND (CHECKED by the lead in letDownPiece.ts): the let-down
  root lets down only on a CROSSING of the knot while hanging (`was` is NaN on the first hanging step), and levelCheck 3b needs the roof
  root's ends 44 px over a lip, so a catch past a knot at the lip never lets it down (37A's toy root started 250 in; its test asserted only
  one message absent). Not patched in the level. RULED: ENG-37C builds it (below); the 44 px join rule stays. Also found: castBots' route
  goes down from a thin roof ledge wherever a floor starts under it (tools; Next).
  (b2) 1:12 PM head 225208dd2 (REPORTED): castBots 3-7 s1-40 both settings, every run to the exit, none under 2:00; quick medians kid N 150.0
  / adult N 146.0 s; 0 strands; 15 rescues named (13 = a missed R2 catch drops into the Hall, the bots try the chasm instead of the hub's
  let-down 750 up; 2 kid crawl roots); validateStage [] both; registrycheck PASS; hum (reach 4500) spawn N 0.087/E 0.118, mouth N 0.687/
  E 0.927. RULED 1:14 PM: a SECOND letDowns row at the middle roof ledge over the Hall (knot on the roof before R2), so a missed R2 costs one
  climb (the piece reused; rolled until he has been on the roof: no shortcut). WORDS (the lead): pokeyJournal STAGE_LINES['3-7'] (old fern
  line, missed by the brief) -> "Past the dead end, something hummed. We went the long way round to find it. The long way is my best way."
- ENG-37C session_01FhBbYN7SzvU6DC7Zr5f8rR, t-eng-37c from 37A's final 4cbd04c4a, high, started 1:11 PM (brief briefs-1211/eng-37c.txt):
  the first hanging step at or past the knot (far side from the roll) lets the root down; crossing still does; 3-86's root join-compliant
  and its level check tightened to an EMPTY error list; planted REDs; loopBots 3-86, lock 102/102, drawcheck, touched. 45 min, hard stop
  1 h 15. Early [skip ci] hash after fix + tests goes straight to DIRECT-37. (4 active: DIRECT-37, ENG-38B, DIRECT-38 plan-only, ENG-37C.)
  1:18 PM EARLY HEAD 34c3e9341 [skip ci]: letDownPiece.ts pastKnot (a catch on the knot or its far side from the roll lets it down;
  crossing still does); 3-86 root join-compliant (each end 44 over a lip), knot just past the west lip. REPORTED: loopToy 22/22; validateStage
  3-86 [] both; planted 2/2 RED. CHECKED by the lead 1:18 PM: diff read (the engine change is that one condition). SENT to DIRECT-37 to merge
  now, with the rule: the roll lies at the lip he catches FROM. Its bar runs on.
  1:21 PM (its message typed "1:25": told): loopBots 3-86 106/108: the child cannot catch a root whose end lies only 44 px over the ledge
  (37A's reason for 250 in); the same misses as 3-7's 13 Hall rescues at R2's 44 px join. RULING REVERSED by the lead 1:22 PM: JOB 2 (brief
  appended): levelCheck 3b's model fixed so a rope end may lie MORE than 44 over its ledge (at least 36); nothing passing today may fail,
  validate/world1 names unchanged; the toy back to an easy catch; loopBots 108/108. Hard stop 2:40 PM. ALSO FOUND by the lead reading
  level37.ts 35cb29c4c: 3-7's knots sit WEST of their rolls (7864 vs 7924; 9964 vs 10024), on the roll's side for the new rule: the root
  would stay rolled on most catches. Sent to DIRECT-37: knot at roll + 8; generous rope ends once job 2 lands.
  ENG-38B 1:14 PM: pushed its code head b86576263 WITHOUT [skip ci] before my word (owned): that is its one CI run; every later push [skip ci].
  touched.ts vs 98be3f7e7: 283 files = its own list; running beside the lock at concurrency 2.
- ENG-38A session_01FhBbYJvdHrBYAaymhyjHxP, t-eng-38a, half A GO 10:27 AM. REPORTED 10:35 AM: fa972ef3a = P0 (liana toy 3-84,
  helpRungFlight 22/22, planted RED) + P1 the glow-bead (ITEM.bead, dim carried, lit set down) + P2 toss/throw and the roll home (toy 3-83,
  beadHall.test.ts 9/9, planted REDs). Next: the bead's bot skill + castBots on 3-83, the builder's toss check. Hard stop ~1:42 PM.
  LOOK 1 (the lead, 10:46 AM, diff READ): lose() is unchanged for every thing but the bead (fails and the sound still counted once; only a
  rollHome item takes mode 'roll'); useRealInput's taps are opt-in; the bead's ITEM row light 200, carried 0.
  10:59 AM (REPORTED): 64640d4ee: P6 the bead's bot skill, castBots 3-83 108/108, 0 put-pasts, 0 rescues; planted --off FAILS; beadCheck.ts
  (the builder's toss check) RED when planted; the painted bead wired (one catalog row). CHECKED by the lead 11:01 AM: pics 1-6 upright
  and 6 sideways: UPRIGHT THE LANDED BEAD IS OFF SCREEN (its own finding) -> P7, ENG-38A's: the camera leans to a flying or landed bead
  so the bead and its ledge are in view with Pokey, both ways; eases there and back; nothing live moves.
  11:15 AM: P7 at e308f42f1 (the room camera had leaned to the DRIP; now to the bead while it is out of his hands). LOOKED AT by the lead:
  pics 5/6 upright, 6 sideways: the bead, its lit ledge and Pokey in view. REPORTED: beadCamera.test RED at 64640d4ee, GREEN after,
  planted RED. Next: lock, drawcheck 3-83/3-84, touched, report.
  (b) 11:33 AM (REPORTED): cc13b4d20 logs only: lock 102/102 unchanged; drawcheck 3-83/3-84 PASS both ways (CHECKED in its log: a note
  only, the drip's bead drawn 2-3x smaller than its baked picture). Touched run (272 files) since 11:22; then bots on/off, lock on the final.
  (c) 12:17 PM DONE. FINAL 34aa5e276628e8e751d4a98b99bf129960177de7 (code e308f42f1; after it the report folder only, CHECKED by diff).
  REPORTED: tsc 0; generality PASS; own tests 39/39; touched 272 files 2264/2273, the 5 fails all validate.test.ts and the same 5 on
  98be3f7e7 (CHECKED: validate.test.ts is not in CI); castBots 3-83 108 rows 12/12 every line, 0 put-pasts, 0 rescues; skill off 9/9 FAIL;
  planted P0/P1/P2/check/P7 RED; lock --layouts 16: 102/102 unchanged; drawcheck PASS; stills 1-7 both ways. ACCEPTED and ARCHIVED 12:17 PM;
  cost $20.63 (get_session). Its one CI run is on 34aa5e276 (will show the same two old-base reds as 37A's).
- ENG-38B session_01FhBbYKajVFR3zreLvb8ZjN, t-eng-38b from 34aa5e276 (38A's final: its merge step done), high, STARTED 12:17 PM in 38A's
  lane (brief briefs-1211/eng-38b.txt + start prompt: art at c04d0d25b, words are the level's, [skip ci] but its final). Budget 2 h 15,
  hard stop 3 h from its start. Then DIRECT-38 merges its head + the 3-6 release head.
  (a) 12:27 PM (READ, accepted 12:27 PM): started 12:19 (budget to 2:34, hard stop 3:19). P3 ledge = 38A's behaviour (puzzlePlay itemLight/
  ledgeLit) + the painted light-ledge; P4 kit piece 'cradle' latching the kit's gate (latch:true), the bead rolls home; Beat.beads[].cradle
  {x, floor, gate}; P5 EyePair leaves when a kit light reaches its span; P6 bead bots up an 8-ledge shaft (~170 px each) + the cradle step.
  Toy 3-82 direct/shaftHarness.ts. Asked: the cradle, gate and Pokey in one upright screen; the eyes leave in a sequence, never pop.
  LOOK (12:52 PM, its events READ): working (the cradle latches on the real engine at 12:34; a double hop added to the bead bots for the
  shaft; an edit to src/game/puzzlePlay.ts at 12:50; beadBots on 3-82 running) but t-eng-38b NOT ON ORIGIN 38 min in. SENT: push now [skip ci];
  the hash, P3-P6 state, the puzzlePlay.ts change and every live stage it reaches, where the bots stop, an honest finish vs 2:34 PM.
  12:56 PM pushed 60a0ca83f (WIP; "my miss: should have pushed after the first piece"). puzzlePlay.ts changes all behind a cradle or a
  bead room (no live room has either; the lock to prove it). RULED: 1:45 PM fallback (single-hop shaft) if the double hop is not landing.
  (b) 1:07 PM 80c16b6ed (REPORTED): THE FULL SHAFT (8 ledges, rise 140, double jumps); beadBots 3-82 s1-12 12/12 x 9 lines, 0 put-pasts;
  3-83 107/108 (fixed, the seed passes alone; full re-run in flight); 'shaft' backdrop kind DONE; a thrown bead latches within ±28 (34 not),
  shaftHall.test.ts 10/10 DONE; the 'roll' tip next. NEW piece rule (accepted): a bead > BEAD.high 230 px above his ground for 2 s rolls
  home (DIRECT-38 told). On track for 2:34 (REPORTED). No 3-8 slip so far.
  (c) 1:11 PM CODE FINAL b86576263 (local; told to push [skip ci]): (a) shaft backdrop, (b) thrown-in test, (c) RoomTips.roll / bead row
  `rolled`, said once on a lost THROW only (quiet on a latch, a respawn, the out-of-reach roll). REPORTED: 3-82 108/108, 3-83 108/108, 0
  put-pasts; tsc 0; generality PASS. Its clock: the lock (it records 98be3f7e7 itself, ~4 stages/min) + 283 touched files in series -> bar
  ~2:45. RULED 1:12 PM: touched beside the lock (a fail under load is re-run alone before it counts); shard the lock if the tool allows;
  touched.ts is on origin/release-0.10.10 (not its base): run it too. Aim bar ~2:20, report by 2:34.
- DIRECT-38 session_01FhBbYKzfABD3oXpazGaSpq, started 12:52 PM in 37B's freed lane on 38A's final 34aa5e276 (4 active: REL-1210, DIRECT-37,
  ENG-38B, DIRECT-38). READ AND PLAN ONLY until GO (brief direct38.txt), so 38B's head is not waited on twice: plan (a) in ~30 min, marked
  where it leans on 38B rows unseen. At GO: t-direct-38 from 38B's final + 5d5c2a2e8 (or a refreeze); its 2 h clock from GO.
  (a) 1:03 PM READ by the lead: ONE bead room x 300-10400 (drip 1250; 20 light-only ledges, 3 cradles, the last gate the way on);
  floors LOW 2300 / SH1 2020 / SH2 1880 / shelf 620 (up 1680); beats as the brief: set-down + optional lit stair, cradle1 2600/gate1 2800,
  toss up a 280 cliff in two, soft dip then pits A/B, breather + an eye pair lit, the twist (cradle2 over pit C by a throw), the shaft =
  3-82's 8 ledges (rise 140, double jumps), shelf, cradle3/gate3, exit 10300; flags 1700/3550/5420/6800/8480/9650; carrying ~20 s.
  Jump numbers flown (no bead single 108/double 185 rise; toss lands +111 at 140 up; throw +286 level). RULED 1:04 PM: (1) ONE room (CHECKED:
  puzzlePlay.ts onRespawn rolls the bead to him anywhere inside its room); (2) "It came back! It likes us." has no hook: not faked by x;
  ENG-38B asked for a RoomTips 'roll' key (XS, only if (a)/(b) land by 2:15), else the line is CUT and named to Matt; (3) ENG-38B's final
  must have the 'shaft' backdrop kind and a thrown bead latching a cradle (±30); (8) look-down: the upright still decides, cut if nothing
  lit shows. It may DRAFT level38.ts in its scratchpad (not a branch) before GO.
  1:13 PM draft on a throwaway (80c16b6ed + draft, castBots s1-3): all to the shrine, with rescues. RULED 1:14 PM: (1) the optional petal stair
  CUT (a bot trap with no job; rough spot named); (2) pit B level, 130 gaps; (3) the twist STAYS (cradle across pit C, only a throw reaches):
  the bead bot never throws into a cradle across a gap (firsttimer.ts ~6075, own ground only) = engine line: ENG-38B's follow-up after its
  final (tools only, toy-proved); DIRECT-38's final castBots wait for it; (5) WORDS: pokeyJournal STAGE_LINES['3-8'] -> "Threw a glow-bead
  up and climbed after it, eight times. Dot calls it a trick. I'm just good at waiting."; w3Stages.test TYPE '3-8' -> 'sprint' (named).
  1:20 PM: (A) the cradle line is 13 words (the LEAD's miss: decided as 12; dotLines.test caps a card at 12): RULED two cards, words
  unchanged ("It's heavy enough to hold a door." + "Like me. Okay, not like me."). (B) the cut level is SHORT: probe runs kid/adult 87-99 s.
  RULED: more rooms, 13,300 px wide / 1,820 up (over the brief's ~10,000, the 2:00 rule wins): pit D throws UP, a second toss stair to a
  high shelf with pit E, pit F on the top asking two jobs at once; no two added rooms the same shape; then longer carry legs if under 140 s.
  1:27 PM draft times (throwaway, s1-3, the twist cradle at a timing-only probe spot): 27/27, 0 lives, 0 rescues; quick median kid N 130.5 /
  adult N 124.2 s; child N 318 s. 14,850 wide, ~2,010 up, 10 flags. Short of 140 s by ~15 s; light-only ledges cap at 24 (lay.ts
  BEAD_LEDGE_IDS). RULED 1:27 PM: (a) ENG-38B's follow-up raises it to 32 (with the cradle-throw bot skill; one head after its final);
  DIRECT-38 lays within 24 at GO, adds 3 shaped rooms after the merge; child medians reported every run (a playable length for a 7-year-old).
  1:35 PM CHECK-VS-PIECE FAULT (DIRECT-38's draft): validateStage's dark-zone rule (levelCheck.ts ~1172) knows only the zone's own lights,
  so 3-8's bead rooms fail it 27 times both settings (the pits beside light-only ledges); validateStage also THROWS on toys 3-82/3-83.
  RULED 1:36 PM: engine line, ENG-38C (brief briefs-1211/eng-38c.txt), done by the ENG-37C session after its 3-7 final, branch t-eng-38c from
  b86576263, early hash to DIRECT-38. No glowworms to pass the check; DIRECT-38's FINAL validateStage [] with nothing held as known.
  ENG-38B 1:34 PM (REPORTED): lock 102/102 unchanged on b86576263; the full shaft; touched 283 running (~570 subtests, 0 fails); bar ~2:20-2:35.
  LANE LOOK 7 (1:58 PM): ENG-38B's 13 stills both ways LOOKED AT (c3e9a2797): cradle dead -> lit, bead rolling home; Pokey + cradle in one
  upright screen; the eye pair slides off in sequence over 1.35 s; ledge dark then lit by a landed bead; the climb; the painted shaft from
  below. ASKED before acceptance: which object is the gate and does shot 3 read OPEN (the stone pillar still seems to stand on the floor).
  DIRECT-37: origin still 35cb29c4c (its later heads local only): told to push [skip ci].
  2:04 PM: ENG-38B checkpoint (b) 2:02 PM (REPORTED): FINAL CODE HEAD e143ed46e (bf5151b02 a latched cradle frames him + cradle + gate
  2.2 s; toy 3-82 dark rows up the shaft, the low eye pair at 300 px); castBots 3-82/3-83 108/108 each; drawcheck PASS; importers 313/313;
  planted all RED; lock re-check and touched 283 in flight. CHECKED: c3e9a2797 after e143ed46e is report + pics only (33 files, all under
  reference/qa-reports/ENG-38B). Rough spot named: sideways the low eye pair is not in the eyes frames (accepted as named). Gate question re-asked.
  2:04 PM: THE LEAD'S MISS: ENG-38C's brief was committed 1:36 PM but NEVER SENT (the session sat idle after its 1:56 final; no t-eng-38c on origin).
  SENT now, BASE CHANGED to e143ed46ed7b0ea794f9578dfb6dd6f0476d19c4 (38B's toy rows changed after b86576263, and they are what the fix must
  validate to []); clock 40 min from its start, hard stop 1 h (~3:05-3:10). Cost of the miss: about 30 minutes on 3-8's path.
  2:06 PM: DIRECT-37 2:02 PM (REPORTED): origin t-direct-37 = ba04a6734 (CHECKED: pushed), the level's FINAL DATA (river 1,400 px longer, 3 ditches,
  exit 15600, river cards where Dot's queue shows them). Final castBots: all to the exit, none under 2:00, quick medians kid 158.5/157.6, adult
  154.0/154.5; 22/360 rescues = 20 the named R2 miss + 2 kid crawl roots; wanderer 8/8. Adult trace: every line ok but the dead-end pair (bot
  goes west, never enters the Hall) and Pokey's river line (shows at the shrine in the exit's line wait). RULED: Pokey's line stays at the
  shrine (named to Matt); the dead-end pair must be SEEN once (a trace or probe that enters the Hall first).
  2:09 PM: ENG-38C 2:10 PM (REPORTED, started 2:04 PM): validateStage does not throw on 3-82/3-83 (e143ed46e and b86576263); 3-83 = the 3 bead-gap
  errors (the fault being fixed); 3-82 = 'room beads-1: its way on (gate2) can never be opened' (a second fault). DIRECT-38 WITHDREW the throw
  (2:10 PM: its own probe built the toy from a bare config; it threw in the generator before validateStage). RULED: gate2 in ENG-38C's scope if
  the check does not know the cradle-wired gate; if the toy really cannot open, it goes back to ENG-38B with evidence.
  2:13 PM: ENG-38C EARLY HEAD c099bf335 [skip ci] (base e143ed46e). CHECKED by the lead: diff = beadCheck.ts beadLight (landed where beadThrows lands
  it or set down on the room's ground, ITEM.bead.light 200) + levelCheck.ts dark branch (gap middle in a bead room's box and lit) + CheckOptions.beads
  (the kit-solved walk drops the kit) + beadHall tests + logs. REPORTED: tsc 0; 19/19; 3-83 [] both; planted zone-lights-only RED. Found, not
  its job: validateStage throws 'reading plats' when a kit stage's spawn stands over no platform (named in its report; next-list item).
  2:13 PM: DIRECT-38 GO (the lead's call, before 38B's report: its code head is frozen, only report/touched/lock re-check in flight; a fault in its
  final stops DIRECT-38 the same minute). Base e143ed46e + 5d5c2a2e8 + c099bf335; later by hash: 38B's follow-up (bot cradle-throw, ids 32),
  ENG-38C's final. Budget 2 h from its start, re-decide at 3 h. FINAL validateStage [] both settings, nothing held as known.
  2:15 PM: DIRECT-38 2:16 PM (REPORTED): base built clean (38b005d86 merge 5d5c2a2e8, cf48e0d51 merge c099bf335); laid; tsc 0; validateStage 3-8 []
  both settings (ENG-38C's rule clears all 27); pickupCheck 0. ENGINE FAULT 6 of the day, CHECKED by the lead on e143ed46e: stageDrawKeys.ts:18
  counts every backdrop as hum-grotto, so a 'shaft'-only stage fails registrycheck (and listing it would preload a 10-46 MB sheet never drawn).
  ROUTED to ENG-38B's follow-up item (3); DIRECT-38 does not add the row.
  2:16 PM: ENG-38C EARLY HEAD 2 524d498d8 [skip ci]: 3-82's gate2 was the room check not knowing the cradle (puzzleCheck: a glowing thing set in or
  thrown into the mouth latches it; a glowing flight has light-only ledges solid; a shown ledge stays under his feet). CHECKED: diff puzzleCheck.ts +
  shaftHall.test only. REPORTED: tsc 0; 39/39; 3-82 and 3-83 [] both settings; each of the 3 facts planted RED alone. Sent to DIRECT-38 to merge.
  Bar running (levelCheck + puzzleCheck + beadCheck importers, validate/world1, validation lock, lock vs e143ed46e); hard stop 3:04 PM.
  2:20 PM: DIRECT-38 2:21 PM (REPORTED): pushed 308002f47 (the level) + paintcheck known list loses the old 3-8's 9 ids (paintcheck 3-8 --known PASS);
  merged 524d498d8 (89e55b39b, clean, tsc 0); validateStage 3-8 [] both settings, also with the room check ON; drawcheck 3-8 PASS both ways
  (shrunkOver2_5x 3.00 reported only: asked which picture). Unit suite running on 308002f47. Waits on 38B's follow-up.
  2:26 PM: ENG-38B FINAL 33b187dd9 (code e143ed46e) ACCEPTED. CHECKED: nothing after e143ed46e outside reference/qa-reports/ENG-38B; stills 1 and 3 LOOKED AT
  both ways: the stone pillar rides up off the arch, a dark doorway he fits shows under it (the gate question answered by the pictures).
  REPORTED: tsc 0; touched 283 files 2315/2324 with the 5 validate.test fails INHERITED (the same 5 on 98be3f7e7); 313/313; castBots 3-82/3-83
  108/108 each; planted 6 RED; lock 102/102 on b86576263 and e143ed46e; drawcheck PASS. Rough spot named: sideways low eye pair. Cost so far
  $14.60 (session continues). DIRECT-38's 3-8 drip still: drawBead shrunk at the drip (ENG-38A's known number) goes on its stills list.
  2:26 PM: ENG-38B FOLLOW-UP GO (one head): (1) cradle-throw bot skill, (2) BEAD_LEDGE_IDS 32 + distinct-ids test, (3) stageDrawKeys grotto-only.
  Clock 40 min, hard stop 1 h (~3:28 PM). Early hash -> DIRECT-38.
  2:27 PM: LANE LOOK 8 (branches READ): DIRECT-37 origin 04c4f263f CHANGED DATA after its 'final data' ba04a6734 (tunnel wall to 12800 hiding the river
  picture's hard edge sideways; river ditches out; cards moved): reason accepted, but every final proof re-runs on the shipping head; no more data
  changes unless a check or still shows a fault. DIRECT-38 origin 52147f005 (test holds validateStage with rooms on). ENG-38C bar running.
  2:27 PM: TOLD MATT (the 3 PM call, push notification + session): 3-8 HOLDS for tonight; 3-7 + 3-8 ready for push ~9:30 PM, a target not a promise.
  The read: DIRECT-37 final ~3:15-3:30, the lead's check + play ~4:00; ENG-38C final by 3:04; 38B follow-up by 3:28; DIRECT-38 final ~4:45-5:15;
  the release (3-7 + 3-8, one session, xhigh) ~5:15 to ~8:15; the lead plays ~8:45; ready ~9-9:30 PM.
  2:30 PM: ENG-38C 2:29 PM (REPORTED) on 524d498d8: lock 102/102 unchanged; validation lock 816/816 byte-identical; validate+world1 38/12, names
  identical; the 108-file run past 148 results, 0 not ok. Final after it.
  2:30 PM: ENG-38B 2:32 PM: the cradle-across-a-gap bot skill NOT READY (WIP t-eng-38b-cradlegap 77b40966c, not merged): 3-82 ~96/108 with it and
  the planted skill-off run PASSES (the toy's 240 px pit was double-jumpable; a sent-on bead rolled in anyway). RULED: (A) ids 32 + stageDrawKeys
  first, one head ~20 min, hash -> DIRECT-38; (B) the skill with a fixed toy (pit wider than his double jump, cradle past a sent-on roll, throw
  spot with room), HARD STOP 3:45 PM; miss = the twist (board beat 6) is CUT from tonight's 3-8 and named to Matt. DIRECT-38 lays the twist so
  only a throw reaches (fwd throw lands ~263 px out at mouth height) and keeps a beat-6 fallback without it.
  2:31 PM: DIRECT-37 FROZEN HEAD 4503b8e80 (pushed; one named change after 04c4f263f: river card 2 at 14050, lines only, it showed 602-722 px late
  in all 4 traces). Re-running on it: 4 traces, castBots 40 both, lock, the dead-end page probe, stills; validateStage [] both (12/12). Final by 3:10 PM.
  2:34 PM: DIRECT-38 d8a795ee1 (REPORTED; it first typed 4b3d0d0ac): beat 6 relaid so only a throw reaches: pit C 400 px deadly, the cradle on an 80 px island (10025-10105), a lit
  ledge between, far floor + gate 10290; the throw from 0-40 px back drops in (11/11 spots both settings); validateStage [] both, rooms on.
  Fallback (no twist) behind a working flag. RULED: the final holds ONE beat 6 (the flag never ships); throw-beat stills both ways; pit C
  lives/rescues named. ENG-38B's fixed toy copies this geometry.
  2:35 PM: ENG-38B FOLLOW-UP (A) EARLY c18794439 [skip ci] on e143ed46e. CHECKED diff: lay.ts BEAD_LEDGE_IDS 24 -> 32, stageDrawKeys.ts hum-grotto only for
  'grotto' (the shaft warms itself in backdropPiece start(); not drawn until loaded, no wait), beadCheck/stageSheets tests. REPORTED tsc 0, 5/5,
  new stageSheets test green; planted, touched 36, registrycheck, lock running. Sent to DIRECT-38 to merge. (B) next, hard stop 3:45 PM.
  2:39 PM: DIRECT-37 2:39 PM on 4503b8e80 (REPORTED): castBots 40 both all to the exit, none under 2:00, medians kid 156.4/155.4 adult 152.3/152.8; 22/360
  rescues (20 named R2 miss + 2 kid crawl roots); the dead-end pair SEEN in order by a page probe (upright + sideways, both settings, 0 page errors);
  Too-dark 0. Her second river card LATE in all 4 traces (626-663 vs the 600 bar). RULED (A): lay it at 14150 (lines only) and re-run traces + lock
  on that head; castBots need not re-run for a lines-only move (diff to show it).
  2:40 PM: DIRECT-38 2:39 PM (REPORTED): merged c18794439 (431bd8c71, clean); registrycheck 3-8 clean, nothing held. Unit suite find: 3-8 is World 3's
  book stage (finds.ts FIND_STAGE): w3_book laid in the breather by a fern (finds/findsPlaced green; stageSheets row props2). WORDS (the lead):
  w3_book hint 'Between the thorn-vine swings...' (the old 3-8) -> "Throw the Light: after the pits, rest where it's quiet."
  2:42 PM: DIRECT-37 FROZEN HEAD e4f3903d7. CHECKED: diff vs 4503b8e80 = one line, say.river2 14050 -> 14150 (castBots counts on 4503b8e80 stand).
  Traces, lock and stills running on it; final push with report ~3:15 PM. DIRECT-38 typed two wrong hashes (now pastes from git): daily-close note.
  2:46 PM: ENG-38C 2:45 PM RED on 524d498d8: w3Puzzles.test.ts:61 3-2 'glowHigh-2 can be done without lifting the light' (seed 1); lock 102/102 and
  validation lock unchanged. Cause: change 2 (a glowing thing's flight has light-only ledges solid) lets a thrown mushroom land on 3-2's high ledge.
  CHECKED by the lead in puzzlePlay.ts (e143ed46e): lights() includes a flying item (:646-652), ledges re-light every frame and an unlit one is
  broken (:1546-1556), the flight steps against those platforms (:710, :1222): change 2 is EXACT, so live 3-2's glowHigh-2 has a real second way
  (throw it up instead of lifting the light): a PRE-EXISTING live fault the exact check revealed (not proven in a RealPlay run). RULED: change 2
  for the glow-BEAD only tonight (named, with a comment), w3Puzzles.test untouched and green; the 3-2 finding goes on the next list; hard stop
  3:15 PM; DIRECT-38 merges the final. Tell Matt the 3-2 finding with the 3-7 news (same hour).
  2:47 PM: ENG-38B FOLLOW-UP FINAL 58385dfe0 (code be158fa1a) ACCEPTED. CHECKED diff since c18794439: tools/inspect/firsttimer.ts (the bead bot throws
  into an unlatched cradle ahead on other ground within 700 px, floor within 60 px of his, from the nearest spot whose flight drops through the mouth
  within 26 px), toy shaftHarness.ts (twist: 220 px deadly pit, cradle on the far lip), shaftHall.test. REPORTED: (A) planted RED x2, touched 36
  files 345/345, registrycheck PASS, lock 102/102; (B) castBots 3-82/3-83 108/108 each, bead tests 30/30, planted skill-off 9 lines FAIL (8/108
  runs still latch without it, untraced: named). Sent to DIRECT-38 (its island top must be within 60 px of the near floor for the skill).
  2:49 PM: ENG-38B laid 3-8's exact beat-6 shape on a side toy (t-eng-38b-cradlegap 918dfd059, NOT merged): 108/108 with AND without the skill (the old
  send-it-on move lands the bead in the island cradle's mouth). RULED (a): 58385dfe0 stands; beat 6 does not hang on the new skill.
  2:51 PM: ENG-38B ARCHIVED (last push 431568a6d = REPORT.md only, CHECKED). 12:19 PM - 2:50 PM; COST $27.82 (archive record).
  2:51 PM: DIRECT-38 2:52 PM (REPORTED): merged 58385dfe0 (clean, tsc 0); the island top = the near floor (2270), so the skill fires. castBots 1-3 on
  a2a3eb8c5 (before the skill): every run rescued, mostly at pit G (a ledge 60 under both lips: the bead bot never throws DOWN onto a ledge).
  RULED: pit G OUT (a data cut, 24 ledges); any shape added for time must be one the bot already plays. castBots 1-3 on the skill head running.
  2:53 PM: ENG-38C FINAL d39db564e (code a600daf4c) ACCEPTED. CHECKED: vs 524d498d8 only puzzleCheck.ts (flight lights for variant 'bead' only, the
  comment names the 3-2 gap). REPORTED: 50/50 incl. w3Puzzles untouched; lock 102/102 vs e143ed46e; planted RED x4; 3-82/3-83 [] both; from
  524d498d8: validation lock 816/816, validate+world1 12 identical. 48 min vs 40; the session's cost $13.69 = ENG-37C $6.24 + ENG-38C ~$7.45.
  Sent to DIRECT-38. Session to be archived.
  2:53 PM: DIRECT-38 2:58 PM castBots 1-3 on 958f65071 (skill in, pit G out): beat 6 latched in EVERY run (cradle 3/3), no rescue at pit C; kid/adult
  rescues at the second toss stair = data, fixed (250 px more floor); adult trace on the fix 141.2 s, 0 rescues. Child N 373.5 s / E 282.5 s.
  RULED: ADD MARGIN (STAGE-RULES: 2 minutes for a quick player on every roll, climbs count 20 s short; 5+ minutes fine): one more bot-playable
  shape, +10-15 s, then castBots 40 both.
  2:54 PM: DIRECT-37 0bdbd93f6 (CHECKED diff): three every-stage checks met in rows/tests only: stageSheets 3-7 row ['hum-thread','hum-grotto'] (caps
  via W3_CAP_STAGES), wayside.test 3-7 /humming/, UI-22 floor 5 -> 4 (3-7 is a sprint with no count; the floor = the stages that still name one).
  ACCEPTED (not a loosening). Traces + lock on e4f3903d7 (same geometry and lines) still running.
  2:59 PM: ENG-37C/38C session ARCHIVED; COST $14.81 for both jobs (archive record).
  2:59 PM: DIRECT-37 FINAL 09c55760f (2:57 PM; level head e4f3903d7 at 2:41 PM, 115 min of its 2 h). CHECKED: after e4f3903d7 only the 3 row/test
  files + report/logs/stills; the stray top-level logs/ removed at the final; stills LOOKED AT (start card, first thread glints, root letting down
  with him on it, tunnel waking, river line upright): they read. REPORTED: lock 101/102 unchanged (only 3-7); 4 traces ok (river 2 lag 481-564),
  dead-end pair seen by the page probe, Pokey's at the shrine (ruled), Too/So-dark 0 in traces; castBots on 4503b8e80 as above; drawcheck PASS;
  focused every-stage 26/26; unit suite still running. Rough spots named in its report (no sleeping vines; upright the mouth off-screen from the
  Hall's end; 'So dark' only in 2 stills; plain dark earth under the far ledge upright). Two non-skip CI pushes (owned).
  2:59 PM: THE LEAD'S CHECK of 3-7 (rule 1): registrycheck --stage 3-7 on 09c55760f PASS (CHECKED). Page plays running (adult Normal upright, kid
  Easy sideways, pagebot on vite dev from a worktree of 09c55760f).
  3:01 PM: REL-1211 BRIEF written (briefs-1211/rel-1211.txt): ONE release on release-0.10.10 (stays 0.10.10, never shipped) from f55b1115b;
  phase 1 = DIRECT-37 09c55760f (after the lead's play accepts it), phase 2 = DIRECT-38's final; lock: 3-6/3-7/3-8 move, nothing else; the
  whatsNew 0.10.10 entry gains a 3-7 and a 3-8 line (the lead's word); freeze push is the one CI run; xhigh; hard stop 6 h. Starts when 3-7 is
  accepted, so the merge and early checks run while DIRECT-38 finishes.
  3:02 PM: 3-7 ACCEPTED at 09c55760f. THE LEAD'S PLAY (CHECKED, logs + stills in reference/qa-reports/LEAD-1211): vite dev on a worktree of
  09c55760f, pagebot: adult Normal upright to the shrine 152.6 s, kid Easy sideways 154.9 s; 0 lives, 0 hits, 0 rescues, 0 page/console errors;
  lines in order (start, first thread, big knot, over the dead end, river 1 + 2; Pokey's queued at the shrine as ruled); stills looked at.
  DIRECT-37 told to STOP its 2-hour clean unit suite (the release's CI runs the whole suite on its frozen head: RULES 6) and stop.
  3:02 PM: REL-1211 STARTED session_01FhBbYMngdnRBuxFMedjuz5 (xhigh, integration) on release-0.10.10 f55b1115b; phase 1 = 09c55760f now.
  Active lanes: DIRECT-38, REL-1211 (DIRECT-37 closing).
  3:03 PM: DIRECT-37 ARCHIVED (12:22 PM - 3:02 PM; $33.67). DIRECT-38 checkpoint (b) 3:04 PM (REPORTED): castBots 1-3 on af7661dc9 (pit J in) 27/27,
  0 rescues; quick median ~156 s (min 147.8); child 6:20 N / 4:45 E; the fallback and its switch DELETED; 40 seeds both settings running (~40-50 min).
  3:04 PM: DIRECT-38 honest final ~4:45 PM (2 h budget ended 4:13; the 3 h line 5:13): castBots 40 ~4:00, whole suite (fb6e5be0e) ~4:20, lock ~20-30
  min after the bots, 4 lines traces, stills, report. Seedlist N/A (a direct level has one layout). THE NIGHT: 3-8 final ~4:45 -> the lead's check
  and play ~5:15 -> REL-1211 phase 2 -> freeze ~5:45 (after the whatsNew word) -> CI + the local full set -> report ~8:15 -> the lead plays the
  built page -> ready for Matt's push ~9-9:30 PM (target).
  3:27 PM: 3-7 FAULT FOUND BY THE LEAD (CHECKED in RealPlay on 09c55760f; probes and traces in qa-reports/LEAD-1211/slot/): the roof walk's dark
  shelves are 40 thick and its six ditches 40 deep, so in a ditch his feet sit at the next shelf's bottom: holding right or left with NO jump he
  walks out UNDER the shelf and falls ~750 px to the crawl (both settings, all six ditches, both ways; redo the crawl and stair, ~90 s). Shelf
  60+ deep: the wall holds and one hop gets him out. Found chasing REL-1211's question about kid N s35/s36 rescues: s36's 'fell back 3x' x7476
  is this (after the 7200 ditch); kid N s7 310 s and expert N s7 282 s too. Scan (slotscan): 3-7 the only stage that drops him (3-8 at 074965f57
  none; 3-6's two and 2-7's are tall walls that hold; 1-3/1-5's 25-px bumps he walks under on floor, no fall: next list, cosmetic).
  RULINGS: kid N s35 (crawl root x5122, set down 3x, soft water, 0 lives) = KNOWN beside R2 (the lead's brief should have named it); s36
  WITHDRAWN (it is the fault). REL-1211 told to HOLD before the freeze. FIX, two lanes in parallel: ENG-SLOT (the ENG-37C session, unarchived;
  briefs-1211/eng-slot.txt): a levelCheck rule refusing a walk-under slot, base f55b1115b, budget 45 min; DIRECT-37 (unarchived;
  briefs-1211/direct37-fix.txt): the roof shelves 80 deep (data), walk probe, castBots 1-40, traces, stills; budget 1 h 15, hard stop 2 h.
  No engine physics change tonight (it would move live levels; next list). 9:30 PM target holds only if both land by ~5:30: re-told by 6 PM.
  3:28 PM: Matt TOLD (push + session): the 3-7 roof-dip fall, the fix out, 9:30 PM holds for now, word by 6 PM. ENG-SLOT and DIRECT-37 fix SENT
  (both un-archived; costs from $14.81 and $33.67). REL-1211 HOLDING (lock run 1 EXIT 0; rows.py names s35 exact-match known, s36 RED);
  the lead OK'd its step-3 touched run on 8355a74fc now, only the delta on the new phase-1 hash. DIRECT-38 3:20 PM (REPORTED): 3-8's
  LOOK DOWN line CUT (nothing lit below from the shaft's top; the line would lie: accepted); eyes and card stills being retaken; first gate
  draws as the stone that rides up (ENG-38B's look, accepted at its review). The lead's typed time in a message ('3:4x'): read the clock.
  3:35 PM: DIRECT-37 FIX checkpoint: da068cfb6 [skip ci]; diff vs 09c55760f READ by the lead = level37.ts roof walk only (ROOF_DEEP 80, top 850,
  ditch floors 40) + fix/ logs + the probe tool; walk probe 24/24 held + one hop out (before: 24/24 fell) READ. Now the bar (castBots 1-40 etc).
  REL-1211 checkpoint 2 3:29 PM (REPORTED): lock 100/102 vs main 717888b01, only 3-6 and 3-7 move; 3-6 byte-for-byte REL-1210's; touched set
  (450 files) running on 8355a74fc, ~1 h.
  3:38 PM: ENG-SLOT checkpoint a045b43e6 [skip ci] (REPORTED): levelCheck walkUnderSlots (a solid shelf under WALL_H 50, physics.ts:10;
  engine.ts:3012's side-wall pass skips shorter ones; Pokey has no step-up): 3-7 at 09c55760f exactly 12 slots both settings. It ALSO found
  3 LIVE slots (RealPlay falls, REPORTED): 4-1 x2044 L and x928 R, 4-6 one (layouts 1,3,4). RULED A: a shrink-only known file for those three
  (a fixed one still listed fails; any new slot red; 3-6/3-7/3-8 never on it); World 4's three go on the next list.
  3:42 PM: DIRECT-37 STOPPED on the look (d06037956, code da068cfb6): at 80 deep the roof paints as GROUND (grass top, roots under) and each ditch
  as a dark SHAFT (CHECKED: the lead looked at F1 sideways before/after). Its numbers on da068cfb6 (REPORTED): castBots 40 all to the exit, none
  under 2:00, rescues 22 -> 10 (8 R2, kid N s35 x5122, kid N s36 x6022 crawl; s36's roof fall GONE; kid N s7 158.4 s, was 310). RULED (C): CUT
  the six roof ditches (data; back to the 40-thin shelf). WHY no depth works: the slab/ground paint line and the wall line are the same 50 px
  (stageMetrics isThin, terrain.ts isGround, WALL_H 50, engine.ts:3012), so a ditch in a thin shelf is never safe in this engine. Named to Matt.
  3:46 PM: DIRECT-37 CUT HEAD ee0fbf787 [skip ci]: src diff vs 09c55760f READ by the lead = level37.ts only, the six ditches gone, one 40-thin
  roof shelf 524-7900. REPORTED: roof walk both ways no jump 4/4 on 850; tsc 0; registrycheck PASS; directLevel37 12/12; castBots 40 all
  bots both to the exit, none under 2:00 (adult median 149.9/150.3, min 148.6; kid 153.7/153.3); rescues 15 = 13 R2 + s35 + s36 crawl (the
  allowed set). Traces, lock, stills (to push), ENG-SLOT merge next.
  3:48 PM: DIRECT-38 castBots 1-40 on 8796de86f (REPORTED): adult/child/middle/expert 40/40 both; KID Normal 28/40 (lives 66), Easy 35/40 (lives
  34): all 17 fails at PIT C, rescued x2, drowning at x 11381 between the 80-px cradle island and the far floor (gap 95). Quick median ~157 s, none
  under 2:00. OK'D its data fix: island 120 (cradle unmoved), far gap 55; castBots 1-40 again (~45 min). 3-8 final slips to ~5:15-5:30.
  3:54 PM: ENG-SLOT (REPORTED): its lock caught 1-1 Normal layouts 3/4 MOVED: gen2 rerolls a seed until validateStage passes, so a new refusal
  changes live layouts. Fix OK'D: the known list = every slot on BASE builds of layouts 1-8 of every live stage (no reroll; lock 102/102 with
  the rule on), and 'held' = another floor within 60 px past the joint (measured: he walks a gap of 60 under a shelf, falls at 70). 1-1 L3
  x28670 is a real live slot: known list + next list.
  LANE LOOK 11 (3:59 PM, branches READ): ENG-SLOT b2d8feb9f: levelCheck walkUnderSlots read (top call only, WALL_H, joint 6, held-past
  38 -> 60 in progress, known.json + test + knowncheck); TOLD: the release lock runs --layouts 16, so the known list and its lock must cover
  layouts 1-16. DIRECT-37 909d5e08c: roof stills (cut) LOOKED AT: F1 sideways the plain dark slab, clean; traces 3/4, lock running; waits on
  ENG-SLOT. DIRECT-38 27cf7712e: pit C diff READ (island 11225-11345, far gap 55, test bound); its lock 101/102 only 3-8 (90e582890);
  castBots again. REL-1211 0957b83f9: lock log READ (100/102, 3-6/3-7 intended); touched set running; batch scripts ready for the freeze.
  Active lanes 4: ENG-SLOT, DIRECT-37, DIRECT-38, REL-1211.
  4:03 PM: 3-8 ENGINE FAULT (DIRECT-38, page evidence REPORTED; code READ by the lead): NONE of 3-8's ten laid lines reach the page: dotGuide.ts:291
  roomMaySay hushes a level's own lines inside a puzzle room (World 8's 'no chatter') and 3-8 is ONE bead room; RealPlay's sim.said skips the
  hush, so tests were green. ENG-HUSH (briefs-1211/eng-hush.txt): roomMaySay also passes ownLine; the ENG-SLOT session builds it on t-eng-hush
  (base f55b1115b) while its runs go (four lanes). ALSO: pagebot can't play a bead room (stalls at the drip on the page); the lead read
  beadPlan reads e.kit, which the page engine has: the harness side job given to REL-1211 (idle, needs it for step 8), copy under
  qa-reports/REL-1211/trace/, STOP if the cause is engine or bot. The lead's 3-8 play waits on it (rule 1).
  4:09 PM: THE LEAD'S 3-7 CHECK ON THE CUT HEAD ee0fbf787 (CHECKED): registrycheck --stage 3-7 PASS; pagebot on vite :5237: adult Normal upright SHRINE
  150.1 s, kid Easy sideways SHRINE 152.8 s; lives 0, hits 0, rescues 0, page/console errors 0; 33 platforms (45 less the 12 ditch pieces);
  lines in order as before (logs + stills in qa-reports/LEAD-1211/). ENG-SLOT's merge adds a check only (DIRECT-37 shows the lock). ENG-HUSH
  checkpoint 747efce35 (REPORTED): roomMaySay + ownLine; 3/3, planted 3/3 RED. ENG-SLOT (REPORTED): held also at a wall >= WALL_H at the
  joint (World 8 step columns); base 1-8 scan 18 slots (1-1 x3, 4-1 x11, 4-6 x4); 1-16 scan + lock running. The live game rolls layouts
  1..1,000,000 (stageGenerator.ts:2851) and rerolls until validateStage passes: past the lock's 16 the rule steers a roll away from a slot.
  ACCEPTED by the lead (those rolls drop him; the 16 locked stay pinned by the known list); into the release report.
  4:13 PM: REL-1211 pagebot side job DONE in 9 min (REPORTED; 34da673ee): the harness's RealPlay shell had no `taps`, so realPlay.ts:359-360
  dropped every punch/kick (the bead's taps and throws) on the page; castBots' FakeInput takes them directly. Fixed copy:
  qa-reports/REL-1211/trace/pagebot.mjs (`taps: true`, as TouchController does). 3-8 adult Normal upright on 27cf7712e: SHRINE twice (150 /
  149.9 s), 0 rescues/lives/hits/errors; the old harness stuck at the first bead. The lead's 3-8 play will use this copy. (The lead typed a
  hash again, '27cf7712e4': paste from git.)
  4:25 PM: DIRECT-38 castBots 1-40 on 27cf7712e (island 120; REPORTED): 359/360; kid N 40/40 lives 66 -> 5, kid E 40/40 lives 34 -> 0; no pit C
  rescue in any tier; quick median ~157 s (min 145.7), none under 2:00; child N median 374.8 s. The one rescue, child N s35 x13329 in the shaft
  ('the way on is 117 px up', the 3-82 piece's numbers): RULED KNOWN (named exactly); the shaft step for the youngest tier on the next list.
  Stills LOOKED AT by the lead: 15 eyes (amber pair, bead in arms), 19 pit C latched, 29 card ('Throw the Light', 'Something Still'; its 0:17 /
  score 0 are the stills tool's placement). Waits on ENG-HUSH for the lines.
  4:26 PM: ENG-SLOT bd28d3eed [skip ci] (REPORTED): known list from BASE builds, layouts 1-16, both settings = 32 slots (1-1 x3, 4-1 x21, 4-6 x8; 12
  walked, all falls); held also by a walkable gap <= 60 or a wall at the joint. Its live scan takes ~9 min: RULED out of the unit suite into a
  CI tools gate beside paintcheck (gates.yml + gates.md), fast parts stay in the test. ENG-HUSH (REPORTED): 3-8 page probe 9/10 SEEN on a
  scratch merge; 'Did... the dark just blink?' (x10860) MISSING, cause unknown (not the room hush, not the reveal hush); 3-6 control 7/7;
  World 8 has no own line in a room. RULED: ship ENG-HUSH's final; DIRECT-38's full page trace (fixed pagebot) decides whether the 10th is a
  probe artifact (it starts in soft water) or a real miss (then back to the engine line). ENG-SLOT final first.
  LANE LOOK 12 (4:29 PM, branches READ): ENG-HUSH 507b51732: dotGuide.ts diff READ (roomMaySay + ownLine, one line) + dotGuideRoom.test; fine.
  ENG-SLOT 97bb5a055: validate+world1 base vs head identical, lock 16 running; final next. DIRECT-37 waits on it (the lead's play done on
  ee0fbf787). DIRECT-38 61b597d2b: stills looked at; waits on ENG-HUSH. REL-1211 d8087280d: touched set; pagebot copy ready. WHAT'S NEW 0.10.10
  DECIDED by the lead and sent to REL-1211: title 'Deeper into the dark'; 3-6's three lines kept; added "New stage: The Hidden Door. I follow
  the hum the long way round." / "Dark threads and ledges were there all along. Faint glints show me where." / "New stage: Throw the Light. I
  carry a warm glow-bead." (CORRECTED 4:31 PM on REL-1211's code check: the game says threads; the bead is dim while carried) / "I throw it up or across, then follow its light. If I miss, it rolls back to me." (3-8's two drop if it misses).
  4:46 PM: ENG-SLOT STOPPED at its own lock (REPORTED): on fe2eb5148 8-2 and 8-5 MOVED: World 8's fungus-step trunks are laid AFTER the generator
  validates, so the rule saw false slots and the reroll picked other attempts. Everything else green (slotcheck 3264 builds, 32 found/32 listed,
  0 new; test 7/7; validate+world1 identical). RULED (A): the rule judges finished stages only (`slots: false` at the reroll call sites; direct
  levels' tests and CI's slotcheck judge built stages); no layout can move; the live game no longer steers rolls off slots. Hard stop moved
  to 5:30 PM (the lead's call). ENG-HUSH done (lock 16 102/102): told to push its final now. Next list: World 8 trunks laid after validation.
  4:47 PM: ENG-HUSH ACCEPTED at 41fc2065ff29777397667bb7f08c3c331b3ed537 (CHECKED: branch head; src vs f55b1115b = dotGuide.ts + dotGuideRoom.test only;
  its first message typed a wrong hash, corrected from git). REPORTED: 3/3, planted 3/3 RED, touched 257/257, lock 16 102/102, 3-8 probe 9/10, 3-6
  7/7. Sent to DIRECT-38 (merge, probe, full trace with the fixed pagebot; the blink line decides) and REL-1211 (its own merge step).
  4:59 PM (the lead's messages typed "5:00 PM": a typed time, a miss): REL-1211 4:53 PM touched set on 8355a74fc 3615 tests, 3601 pass, 10 fail:
  7 inherited, 3 NEW from 3-7, all in CI: levels.test.ts:54 '3-7 flag gap 8050' (walks flags in array order from x 0; 3-7's are in met
  order), stageQuality.test.ts:283 (FORK_POP_0107 builds 3-7 from its NEW row, sprint, not relic_hunt 'Which Fern?': 15 lone builds 8
  reversed), thread.test.ts:219 '3-7 lays one'. CHECKED by the lead in the tests and level37.ts (156d5bb58). RULED: the READS are the engine
  line: ENG-TESTS, the ENG-SLOT session after its final, t-eng-tests from f55b1115b, hard stop 6:15 PM: (1) a loop's flags walked in met
  order from the spawn (flagFurther; levelCheck already does), (2) FORK_POP builds each id from its 0.10.7 row (3-6, 3-7, 3-8 at bdd0b7720),
  (3) thread.test one map of what each direct level lays. The DATA is the levels': in met order 3-7 breaks the flag rule three times
  (3350->800 2550, 6400->9540 3140, last 12300 -> exit 15600 3300): DIRECT-37 adds three flags NOW, re-runs castBots 40 both, traces, lock,
  stills of the new flags; adds its own thread-map line. DIRECT-38 runs the three files on its head now (3-8 will hit (2) and (3)).
  REL-1211 4:54 PM PHASE 2 EARLY WARNING: trial merge of t-direct-38 4b34bc8db into the candidate: 16 conflicted files, 7 expected row
  lists; NOT expected: backdrop.ts (3-7's KINDS map vs 3-8's 'shaft' branch), backdropPiece.ts, lay.ts (flag order vs beadRows),
  threadFixtureStage.ts, the inventory json/CSV (generated: re-emit), the cradle cut webps (binary add/add). RULED: REL-1211 resolves them
  (a merge of two accepted engine heads is the release's job), NOW in a scratch with rerere, tsc + touched + registrycheck + drawcheck 3-7/3-8
  on it, the resolution diff to the lead before phase 2; the cradle bytes that match src/assets/w3-38 kept. REL-1211 4:58 PM: ENG-HUSH
  merged as its own step 3d1c7e466 (257/257 touched). DIRECT-38 4:58 PM: ENG-HUSH in (4b34bc8db); page probe 9/10, blink line missing
  because the probe stood him in soft2's dip (accepted: the real trace decides); wayside 28/28; lines trace running. 9:30 PM: tighter
  (3-7 re-runs its bots); the freeze aimed by 7:15 PM.
  5:01 PM: ENG-SLOT FINAL ACCEPTED at d465c3eb711bfa1b615cbd999ce2ad51833d338c (code e2fc46470). CHECKED by the lead (diff READ): CheckOptions.slots
  (unset = on; slots:false at every generator call site: findValidAttempt, variantAttemptFor, pipeline checkStage x3, w4Normal x2,
  petalPass, w1mix), SLOT.past 38 -> SLOT.walk 60 (MEASURED in RealPlay: <= 60 walked across, >= 70 fell; cleared 1-1 L4's false red), a
  wall at his height at the joint holds him; slotcheck CI job (gates.yml, 25 min cap) + gates.md row. REPORTED: slotcheck 3264 builds,
  32 found / 32 listed, 0 new; lock --layouts 16 102/102 vs f55b1115b; 3-7 at 09c55760f RED 12 slots through directLevel37; tsc 0; bar
  tests 133 results 0 not ok (counts line to follow). Two DOC faults found by the lead, folded into ENG-TESTS (now based on d465c3eb7):
  gates.md has two rows numbered 8d; its row and slotcheck.ts's header still say the generator rerolls a slot away (not true after ruling
  A). Sent: DIRECT-37 merges d465c3eb7 now (validateStage 3-7 [] with the rule on), REL-1211 merges it as its own step (slotcheck in the
  background). Lane look 14 armed 5:28 PM; the 6 PM word to Matt armed 5:48 PM.
  5:03 PM: LANE LOOK 13 done (branches READ: t-eng-slot final d465c3eb7, t-direct-37 156d5bb58 waiting, t-direct-38 5b81ec895 way.3-8 words, release
  bf32e5ddf = ENG-HUSH merged). REL-1211 5:00 PM: rerere on, 16 conflicts recorded in its scratch merge; it runs the BIG 3-8 importer set
  (~75 min) on the trial merge NOW so phase 2 re-runs only deltas; 7:15 PM freeze HOLDS ONLY IF the last hash reaches it by ~6:35 PM
  (after it: merges, lock x2, deltas, castBots 3-7/3-8 s1-12, 3-8's What's New, ~40 min). SENT: DIRECT-37 final by 6:30 (a flags-only diff
  skips the 4 traces; castBots 40, lock and new-flag stills re-run), DIRECT-38 final by 6:35, ENG-TESTS early hash by ~5:50. The lead's
  messages typed "5:04 PM" at 5:03 (a typed time: miss). THE LEAD'S EARLY 3-8 PLAY running on t-direct-38 5b81ec895 (pagebot, REL's fixed
  copy, vite :5238; registrycheck 3-8 PASS, CHECKED): adult Normal upright, kid Easy sideways.
  5:04 PM: ENG-TESTS EARLY HEAD 12cfa4fded73c8b7e27ca0f180c76b3d6e4517f7 [skip ci] on d465c3eb7 (started 4:59 PM, 4 min). CHECKED (diff READ): levels.test
  flagGaps (a stage whose flags carry order: met order from the spawn, each |dx| < 2300, last < 2000 to the exit; else by x as before;
  planted 2400 RED in its own unit test); stageQuality ROWS_0107 (3-6/3-7/3-8 rows from bdd0b7720 put back in STAGE_PLAN for oldStage's
  one build, restored after); thread.test one LAYS map held exactly both settings (TIGHTER: 3-3 was Normal only), planted 3-4 eye pair
  RED; gates.md slotcheck row renumbered 8f, its words and slotcheck.ts's header now true. Asked for proof, not assumption: ROWS_0107
  equals S()'s output then; the fork counts on the RC merge equal f55b1115b's. Sent to DIRECT-37, DIRECT-38, REL-1211 (merge it, not
  d465c3eb7 alone; each level adds its own LAYS line). Messages typed "5:05 PM" at 5:04 (typed time: miss).
  5:06 PM: ENG-TESTS proofs (REPORTED, logs-only on 12cfa4fde): 3-7 at 8355a74fc RED on exactly the three gaps; FORK counts IDENTICAL on f55b1115b,
  its head and its head merged into the RC (12 lone, 5 reversed; 35 of 70). REL-1211 5:05 PM: ENG-SLOT merged as its own step 09f1db76f
  (tsc 0; slotcheck + its 320-file touched set running; reds so far only directLevel37's 12 slots on the old 3-7, expected). PHASE-2
  PRE-SOLVE (local scratch 4fd2534ad, then 0ea2d0ea3 with ENG-SLOT; rerere 15 resolutions; tsc 0): CHECKED by the lead in its --cc log
  (efe11ad94): backdrop.ts three kinds, the shaft's own box first, KINDS for grotto/rootKnot; backdropPiece both draws; lay.ts both;
  threadFixtureStage all five toys; levelCheck options beads + slots; catalog re-emitted = the exact union; 3-8's cradle bytes kept (=
  src/assets/w3-38; no 3-7 code or row points at the other cut). ACCEPTED. Asked: what 3-7's rootKnot and 3-8's shaft each preload on
  the merged code (stageDrawKeys grotto-only).
  5:08 PM: THE LEAD'S EARLY 3-8 PLAY (CHECKED, t-direct-38 5b81ec895, REL's fixed pagebot on vite :5238; logs + stills in
  qa-reports/LEAD-1211/play38-early/): adult Normal upright SHRINE 149.8 s; kid Easy sideways SHRINE 165 s; 0 lives lost, 0 hits, 0 rescues,
  0 page/console errors; cradles 3/3; the BLINK LINE SHOWS (x10945 / x10868: DIRECT-38's probe miss was the probe). FAULT FOUND (engine):
  "Ooh, it's warm." (bead row say = RoomTips.hold) NOT shown at the first pickup (adult never; kid 59.8 s at x8453) while the start card
  waits for a tap and the dark fallback ZONE_LINE.dark "So dark. Follow the fireflies." plays at x1428 (3-8 lays no fireflies: false words).
  No probe checked the hold line (it is not a laid line). RULED: engine line, ENG-BEADLINE (the engine session after ENG-TESTS, branch from
  t-eng-tests, early hash 5:50, hard stop 6:10): the dark fallback silent under a bead room (as ENG-36L's lamp rule), the hold line shown at
  the first hold, proved on the page both ways. DIRECT-38 does NOT work around it; its final page trace after the merge. The 6:35 cut-off
  for 3-8 likely slips ~10-15 min (the release's freeze with it).
  5:11 PM: ENG-TESTS FINAL ACCEPTED 2c04f866c6c2078920524afab1f2833c3d2df201 (code 5884f478f; CHECKED: after 12cfa4fde only stageQuality.test.ts, the 3-8
  row's goal key: its own field-for-field proof caught it; REPORTED 58/58; generateAllLevels no cache, fork counts equal). Sent to REL-1211
  (own merge step) and DIRECT-37. DIRECT-38 (its 5:14 message) on 5b81ec895: its lines trace shows the same two faults + BAR FAIL x3, the
  opening LATE (cradle2 lag 858, "Throw it up!" 1168, "Toss it over first." 1421 px: 6-7 cards in ~3,200 px, ~6 s apart); levels.test
  PASS; thread.test red (map comes with t-eng-tests); stageQuality.test.ts:60 3-8 ESTIMATE typical 91 / fast 74 s (floors 125/95; real bots
  145-165 s quick); t-eng-tests merge conflict levelCheck CheckOptions both-adds. RULED: (1) WORDS (the lead): the hold line becomes ONE card
  "Ooh, it's warm. Put it down! Let it look for us." (the laid bead2 REMOVED); the cradle ONE card "Heavy enough to hold a door. Like me.
  Okay, not like me." (12 words; cradle2 REMOVED): the opening 7 cards -> 5, lines-only, castBots not re-run; (2) ENG-BEADLINE base (A) =
  merge of 2c04f866c + t-direct-38 5b81ec895 (keep both), engine + tests commits only after it, reaches the release INSIDE 3-8's final;
  (3) the time model learns the bead room from measured bot times (added to ENG-BEADLINE, hard stop 6:20 PM; only 3-8 and the bead toys may
  move). 3-8's final ~6:45-6:50.
  5:14 PM: DIRECT-38 words commit d55ae118bb6c3cd195af0c5a526a9e7500e24ab4 CHECKED by diff: dotLinesData say.3-8.bead / say.3-8.cradle as ruled, bead2 and
  cradle2 removed, level38.ts + directLevel38.test only; REPORTED geometry hash (stage less lines) unchanged both settings, 23/23, bots
  10/10 to the shrine. Waits on ENG-BEADLINE. Its message typed "5:20 PM" at 5:14 (told).
  5:15 PM: ENG-BEADLINE EARLY HEAD ca698acf60bd287d3e06bac28d20337477841828 [skip ci] (base 75dc2f887 = 2c04f866c + t-direct-38 5b81ec895, CheckOptions
  keep both). CAUSE (REPORTED, code CHECKED by the lead in the diff): the hold line is a STORY row; the kit's tip sent it bare (this.guide),
  so Tips dropped it as story chatter and the room hush held it on Easy (ENG-36K's fault for laid lines). FIX: a story-row room tip is said
  as the level's own line (sayLaid); every other room tip as before; zoneLineHushed also silent where a bead room's box covers a dark zone.
  beadLine.test 4/4, planted RED both ways. Next: the page proof on d55ae118b's words + 3-6 control, which LIVE rooms have story-row tips,
  touched, lock, then (3) the time model. DIRECT-38 typed a hash ("2f6a07a6b"), corrected to d55ae118b (its own catch).
  REL-1211 5:14 PM: (1) on the trial 3-7 keys only hum-thread (the rootKnot is baked, no sheet), 3-8 only props2 (the shaft baked): a NEW
  merge-only red stageSheets.test #6 "3-7 lists more than it draws: hum-grotto" -> RULED: 3-7's stageSheets row -> ['hum-thread'] as part of
  the resolution (tighter); (2) trial drawcheck 3-7/3-8 PASS (138 s); (3) slotcheck on 09f1db76f: 12 new = 3-7's roof slots, expected;
  (4) CPU: its ENG-SLOT touched run would end ~6:15 and the 3-8 set ~7:15 -> RULED: cut it (logged), merge ENG-TESTS, ONE union set on T3
  (release + SLOT + TESTS + 3-8 tip) alone, ~75-85 min; phase 2 re-runs only the deltas; CI's full suite on the freeze is the whole proof.
  5:20 PM: DIRECT-37 (its 5:19 PM message): merged ENG-SLOT (a982a3928: validateStage 3-7 [] both; the rule RED on 09c55760f's level) and t-eng-tests
  2c04f866c (9a0c03c87); flags at 2500 (island, between the cap pillars), 7300 (roof; at 7700 behind R1's cap pillar), 14500 (river room;
  at 13900 inside the river picture the flag is reached but NOT DRAWN: the picture paints over it). Code head 8774539f2e7c5eaf7bb4f0bceae2cf5274533795.
  REPORTED castBots 40 both on it: every run to the exit, none under 2:00, medians identical (kid 153.7/153.3, adult 149.9/150.3), the
  same 15 named rescues; LAYS '3-7' threads only. STILLS LOOKED AT by the lead: G1 island and G2 roof read well both ways; G3b SIDEWAYS: the
  river picture's RIGHT edge is a HARD vertical line on screen the whole walk from the river to the exit (pre-existing, not from the flags;
  upright clean). RULED: not shipped with a hard edge on the reward view: DIRECT-37 fixes it IN DATA (the left edge's wall treatment, or the
  world ending at the picture's right edge), the bar: no hard edge either way, nothing blocks, >= 2:00, flag rule, castBots only if the exit
  or a floor moves, stills both ways; its choice by 5:40, final by 6:30; STOP if data cannot. Next list: a flag inside a backdrop picture's
  span is not drawn (draw order).
  5:21 PM: ENG-SLOT RED IN ITS ACCEPTED FINAL (its own 111-file run on e2fc46470, REPORTED, checked alone): layoutMemory.test.ts:54 '1-1 variant 12 must
  be beatable': 6 of its 60 rolls (variants 12, 18, 22, 27, 49, 58) fail validateAsJudged ONLY on a walk-under slot at 1-1's finale (e.g.
  layout 142555: x29357, the floor y645 under a 24-deep shelf, walking LEFT). ~10% of LIVE 1-1 rolls carry it (live since before today).
  RULED (A): the test goes back to exactly its meaning on main (slots:false, the finding named in a comment); slotcheck stays the live
  gate; nothing ships looser than main; small head on t-eng-slot, REL merges as its own step. Next list: 1-1's finale chunk. TELL MATT at
  6 PM (a live fault found, how rare, fix next). ENG-BEADLINE: live story-row room tips are 3-8's two only (no live routing moves); its
  touched run = the levelCheck-free subset, the rest rides on REL's phase-2 delta.
  5:23 PM: ENG-SLOT SMALL HEAD ACCEPTED a00c1dd14f97f05f7548c2778d63fa3a8ac7d42d (CHECKED by diff vs d465c3eb7: layoutMemory.test.ts only, slots:false + the
  finding's comment; REPORTED 11/11). REL-1211 merges it as its own step (or folds it into T3 now).
  5:24 PM: ENG-BEADLINE PAGE PROOF (REPORTED, logs at 72fc9a8eb; early head ca698acf6 on t-direct-38 d55ae118b's words): adult Normal upright drip 5.3 s,
  the hold card at 6.1 s x1329; kid Easy sideways drip 5.0 s, hold card 6.2 s x1391; NO firefly line; opening in order (threads 3.0, hold
  6.1, cradle 14.6, "Throw it up!" 23.2, "Toss it over first" 29.4 s); both to the shrine, 0 rescues, 0 page errors; the blink line said;
  3-6 control 7/7 in order. Running: touched subset (50 files), lock 16; then (3) the time model. The lead replays 3-8 on its final.
  5:24 PM: REL-1211 (REPORTED, pushed 17c9efa4b): 09f1db76f run CUT (349 ok, 2 not ok = old 3-7 slots); ENG-TESTS merged as its own step a93ceb0c3
  (tsc 0; the three files 54/58, the 4 reds all the OLD 3-7: slots x2, met-order gaps, LAYS: for DIRECT-37's new head); ENG-SLOT follow-up
  merged 1721bef9f (layoutMemory 11/11); trial T3b 4b5b2081d (rerere replayed all 15; 3-7's stageSheets row; catalog re-emit identical;
  tsc 0; stageSheets 9/9; registrycheck PASS, 7 hand-made levels). THE UNION SET on T3b started 5:24 PM, alone, conc 3, 527 files, ETA
  ~6:40-6:50. The read: freeze ~7:30 PM, full set ~8:45-9:00, the lead's play ~9:15, ready ~9:30 if nothing else breaks.
  5:28 PM: DIRECT-37 CHOICE (2) at 76dca7c58cc96b9bf270f4c2ffb52dfdf2697016: the world ends at the river picture's right edge (width 14400, far floor to it,
  exit 14280 inside it); the 14500 flag gone (last flag 12300, 1980 from the exit); river cards 12500 / 13850, Pokey's 14150 (at the shrine,
  as ruled); a petal row past the edge gone. STILLS LOOKED AT by the lead (e1fc0b09c, fix/stills-end/: H1, H2, H3 sideways, H3 upright):
  ACCEPTED: the glowing river behind him to the shrine, no hard edge either way, the far floor's rock lip at the world's edge reads as a
  cliff. Running: castBots 40 both (the exit moved), the 4 traces (lines moved), the lock; final by 6:15 PM. The lead replays 3-7 on it.
  5:29 PM: LANE LOOK 14 (branches READ): t-direct-37 e1fc0b09c (the river-end stills, LOOKED AT and accepted); t-direct-38 4efb3a52c (report of the
  five cards; waits on ENG-BEADLINE); t-eng-beadline 72fc9a8eb (page proof logs; code diff READ at ca698acf6); release 6f67692ad: the union log
  at its push 332 ok, 0 not ok (CHECKED in the log). Active lanes 4: the engine session (ENG-BEADLINE), DIRECT-37, DIRECT-38, REL-1211.
  Look 15 armed 5:58 PM.
  5:31 PM: ENG-BEADLINE (3) at 8da481fd5481eb8dcc5be3f27cab98b7099b9b56 [skip ci]. CHECKED (diff: stageTime.ts only, +13): TIME.beadPiece 2.0 s per light-only
  ledge and cradle of a bead room, scaled by speed as climbs are. REPORTED: measured from castBots 3-8 s1-4 both settings (kid quickest 151.0 s,
  model without it 90.6, 29 pieces: 2.08 -> 2.0); after: 3-8 typical 148.6 (<= kid 151.0), fast 120.7 (<= adult 146.8); every stage's
  estimate before/after: ONLY 3-8 moved; planted 0 -> RED. Lock 16 and the touched subset running; final after.
  5:33 PM: ENG-SLOT's 111-file run ended (REPORTED): 1094 tests, 1087 pass, 6 fail: layoutMemory (fixed, a00c1dd14) + 5 more in SIX World 4 test files
  (w4Catch, w4Puzzles, w4RealReach, w4Stage46, w4Stages, w4Water) that validate FINISHED 4-1/4-6 rolls outside layouts 1-16 and now meet the
  known live 24-px-shelf slots. RULED: the same (A): those tests judge reachability exactly as on main (slots:false, the finding named),
  tests only, a small head on t-eng-slot, REL merges it as its own step; the engine session also greps for any other test validating
  finished live rolls outside layouts 1-16. THE LEAD'S MISS: ENG-SLOT's touched set was ruled at 4:48 PM as the 109 levelCheck/validate files
  + direct importers of three generator files; these six are among them but their run ended only now (after the final was accepted at 5:01):
  a final accepted before its own bar finished. Rule for the daily close: no engine head is accepted before its touched run's counts line.
  5:37 PM: ENG-SLOT SMALL HEAD 2 ACCEPTED 49edfce3400929095c3ed4a3179293f3bdb0e855 (CHECKED by diff vs a00c1dd14: six World 4 test files only, slots:false at
  their validateStage calls, the two negative asserts stricter); REPORTED 48/49 + 1 standing TODO; its 111-file run's counts 1094/1087/6, all six
  this class. Sweep (REPORTED): no other test validates finished live rolls outside layouts 1-16. REL-1211 merges it as its own step.
  5:43 PM: REL-1211 (its 5:41 PM message, REPORTED): ENG-SLOT follow-up 2 49edfce34 MERGED as its own step = da43d41e1ceb152fdab5a5f43415a84d9610229f (no
  conflicts; outside reference/ only the six W4 files); tsc 0; the six files 49 tests, 48 pass, 0 fail, 1 todo (4-3's standing TODO). Union set on T3b:
  838 ok, 2 not ok so far, both directLevel37 (the old 3-7's slots). Release head da43d41e1 = 3-6 + old 3-7 + What's New + HUSH + SLOT + TESTS +
  SLOT f-ups 1 and 2. Waiting: DIRECT-37 final (~6:15), ENG-BEADLINE final -> DIRECT-38 final, the union set's end (~6:40-6:50).
  5:44 PM: TOLD MATT (the promised 6 PM word, push + session): 9:30 PM still the TARGET for 3-7 + 3-8, tight, not a promise (the read: 3-7 final ~6:15,
  3-8 final ~6:30-6:50, union set ends ~6:45, freeze ~7:30, full set ~8:45-9:00, the lead's play ~9:15). Named: the 3-8 hold card + firefly fix, the
  opening cut to 5 cards (both new card words), 3-8's time estimate, 3-7's three added flags, 3-7's world ending at the river picture; the LIVE
  1-1 / World 4 walk-under slot (~1 in 10 1-1 rolls, live before today, fixed next). Union log at 863 ok, 2 not ok (both the old 3-7, CHECKED).
  5:45 PM: DIRECT-37 (its 5:42 PM message, REPORTED) on 76dca7c58: castBots all to the exit (min 143.8 s; medians kid 148.9/148.5, adult 145.1/145.5;
  15 rescues = 13 R2 + 2 kid crawl), 4 traces PASS (river cards before the exit, lag 178-394), lock 101/102 3-7 only: PASS. RED: stageQuality
  '3-7: typical 124 s' (< 125; the world-end cut took ~1,600 px). RULED: data fix accepted: the tunnel 400 longer (to 13200), so the picture, the
  world end 14800, the exit 14680, the last flag 12700 and the cards all move 400 east; the check is not loosened. Bar again + a still inside the
  longer tunnel. Final ~6:15 PM.
  5:56 PM: ENG-BEADLINE FINAL ACCEPTED 5a98beebe0e2a031401c70f2c1eb6f55f935e651 (code 8da481fd5; tip afa851f02e0f496df264548c765babd2c005bd9f = report cost line).
  CHECKED: nothing outside reference/ after 8da481fd5; the counts lines in its logs: touched subset 538/538, stageTime importers 207/207, lock 16
  102/102 (the new rule met: counts line before acceptance). The rest of its 67 touched rides on REL's phase-2 delta. SENT to DIRECT-38: merge
  afa851f02, then the final bar (tsc, LAYS line, the three files + directLevel38/dotLines/beadLine, page lines trace both ways with the opening
  bar passing, validateStage [] both, registrycheck, drawcheck). THE ENGINE SESSION (ENG-37C, 38C, SLOT, HUSH, TESTS, BEADLINE) ARCHIVED; cost
  $53.11 for the whole session (get_session). Active lanes 3: DIRECT-37, DIRECT-38, REL-1211. REL 5:55 PM: union 1,666 ok, 2 not ok (old 3-7).
  5:58 PM: LANE LOOK 15 (branches READ): t-direct-37 aaf11ca77 [skip ci] = the tunnel change (CHECKED diff: level37.ts only in src; width 14800, exit
  14680, tunnel 13200, river 14000, last flag 12700, cards 12900/14250/14550, two petal rows +400); its stills/traces in that commit are
  76dca7c58's evidence filed; the re-runs on the new world in flight, final ~6:15. t-direct-38 4efb3a52c (merge of afa851f02 not yet pushed;
  told 5:56). Release af9ca24a4: union log 1,723 ok, 2 not ok = the old 3-7 (369, 372), CHECKED in the log. No ruling needed. Look 16 armed +30.
  6:02 PM: DIRECT-38 (6:02 PM, REPORTED): merged afa851f02 clean, tsc 0, LAYS '3-8' threads false / fuses false / eyes true; pushed
  91ec282b4a87de124b72f69879e3e8efc8984b42 [skip ci]. Files 84/85: levels, stageQuality, thread, dotLines green; directLevel38 bots 10/10 to the shrine
  (quickest 149.9 s). ONE RED: beadLine.test.ts:39 holds 3-8's OLD hold words as a literal (ENG-BEADLINE's test, written on the old row; an engine
  miss: its 4/4 was on the old words). RULED: the test reads the words from the row, never a literal; the negative case stays; a planted RED shown;
  DIRECT-38 makes the one test-file change (the engine session is closed). Final page lines trace started 6:01 PM on 91ec282b4.
  6:03 PM: DIRECT-37 FINAL 57864a2e3f071e24c6f1ee5978f0684c986f5493 (level code aaf11ca77; one non-skip push). CHECKED: nothing outside reference/ after
  aaf11ca77; registrycheck 3-7 by the lead on 57864a2e3: 'a hand-made level, its sheets registered'; stills H2 upright (the shrine door, the river
  behind) and H3 sideways (the end card over the river) LOOKED AT; no tunnel still was sent (the lead's play covers it). REPORTED: tsc 0;
  validateStage [] both; 5 files 77/77; castBots 40 all bots both to the exit (min 145.3; medians kid 150.4/149.9, adult 146.6/147.0; 15 named
  rescues); 4 traces ok; lock 101/102 3-7 only. THE LEAD'S PLAY running (pagebot, vite :5237, adult Normal upright + kid Easy sideways ->
  reference/qa-reports/LEAD-1211/play37-final/). Then accept -> REL.
  6:06 PM: DIRECT-38 final code head 04ef821d4d19c58d4db4e4b891489a3d1501198b: CHECKED diff vs 91ec282b4 = beadLine.test.ts only (words from LINES_38.bead,
  a negative assert); registrycheck 3-8 by the lead on it: registered. Its final page trace run 1 (adult Normal upright on 91ec282b4, REPORTED):
  shrine 149.6 s, 0 lives/hits/rescues, hold card 6.1 s, no firefly line, BUT BAR FAIL: "Toss it over first." lag 814 (after the soft dip, before
  pit A) and "Throw it up!" on screen only after the toss stair (x3595 vs cliff 3400): five cards at ~7 s each in short beats. RULED (c), the
  lead's words, lines only (lineSecs 1.2 + 0.32/word, queued back to back): hold -> "Ooh, warm! Put it down. Let it look." (7); cradle -> "Heavy
  enough to hold a door. Unlike me." (8): ~2.2 s sooner for both late cards. Proof: geometry sha unchanged, the files, the 4 traces with the bar
  passing. Geometry (+1,200 px, ~1 h 10) rejected: past the freeze. The 6 PM message named the old two card words: Matt hears the new ones at ship.
  6:08 PM: 3-7 ACCEPTED (57864a2e3). THE LEAD'S PLAY (CHECKED; pagebot on vite :5237 at 57864a2e3; logs and stills in
  reference/qa-reports/LEAD-1211/play37-final/): adult Normal upright SHRINE 146.9 s, kid Easy sideways SHRINE 149.7 s; both 0 lives, 0 hits, 0
  rescues, 0 page/console errors; every line in order (start, first thread, big knot, over the dead end, river + 'I take back...'); no Too/So-dark
  line. Stills LOOKED AT: the knot rope, the dead end from above, the river room both ways, the shrine; the longer tunnel (DIRECT-37's H0 both
  ways, 8c6447857): lit blue rock, mushrooms, a petal: not bare. Rough spots named (engine HUD, not 3-7's): upright Dot hovers over the shrine's
  'The glowworms light the way out.' caption; sideways the score badge overlaps 'Touch the door!'. SENT REL-1211: merge 57864a2e3 for phase 2; wait
  for 3-8's new hash; What's New lines are the lead's. DIRECT-37 ARCHIVED; cost $53.49 (get_session). Active lanes 2: DIRECT-38, REL-1211.
  6:09 PM: REL-1211 PHASE 2a (REPORTED): 3-7 merged 57864a2e3 -> 0a859a1022f99e84c76820bcabb83c10df841cf8 (no conflicts; level37.ts, directLevel37.test.ts,
  thread.test.ts), tsc 0; running registrycheck, the delta's tests (directLevel37, thread, levels, stageQuality), castBots 3-7 s1-12 both. WHAT'S
  NEW (decided 4:29/4:31 PM, re-confirmed): title 'Deeper into the dark'; 3-6 x3, 3-7 x2, 3-8: "New stage: Throw the Light. I carry a warm
  glow-bead." / "I throw it up or across, then follow its light. If I miss, it rolls back to me." Stand as written ('warm' still in the hold card).
  6:15 PM: REL-1211 PHASE 2a GREEN (REPORTED, pushed f44fdb1af) on 0a859a102: registrycheck PASS (6 hand-made levels' sheets, 3-2..3-7); directLevel37 +
  thread + levels + stageQuality 70/70 (the old 3-7's four CI reds gone); castBots 3-7 s1-12 both 108 rows to the shrine, 0 lives/hits/dark.unlit,
  4 rescues all the named R2 miss, none under the floor. Union set still running (next line 6:26). Waiting: 3-8's final.
  6:21 PM: DIRECT-38 FINAL 8c84a38fee6149911ecddf30d2151f0c1154443b (code 6559dd54f0aaeaa9e7af97d245696a0f937f7ca8, one non-skip push). CHECKED: code diff vs
  04ef821d4 = the two cards' words only (dotLinesData + directLevel38.test); nothing outside reference/ after 6559dd54f; registrycheck 3-8 by the lead
  on 8c84a38fe: registered. REPORTED: geometry sha unchanged both (castBots 359/360 stands); tsc 0; 85/85; validateStage [] both; PAGE TRACE 4/4 BAR
  PASS: hold card 6.0-6.1 s, no firefly line, 'Throw it up!' at x3225-3311 (before the cliff 3400), 'Toss it over first.' lag 262-427 (<= 600),
  shrine 149.7-164.8 s, 0 lives/hits/rescues. THE LEAD'S PLAY running (vite :5238 restarted: it had died; adult Normal upright + kid Easy sideways).
  6:25 PM: 3-8 ACCEPTED (8c84a38fe). THE LEAD'S PLAY (CHECKED; pagebot on vite :5238 at 8c84a38fe; reference/qa-reports/LEAD-1211/play38-final/):
  adult Normal upright SHRINE 149.8 s, kid Easy sideways SHRINE 164.9 s; both 0 lives, 0 hits, 0 rescues, 0 page/console errors; lines in order:
  threads 2.9 s, hold 'Ooh, warm! Put it down. Let it look.' 6.1 s, cradle 12.4 s, 'Throw it up!' x3289/3311 (before the cliff 3400), 'Toss it over
  first.' x4077/3921 (lag 427/271), the fern search tip, the blink, the shaft pair, Pokey's out line; no firefly line. Stills LOOKED AT both ways (the
  bead set down, the toss, the throw, the blink, the shaft, the shrine). Rough spot named (as in the early play): upright at the shrine Pokey stands at
  the screen's right edge with the dark below (the world ends 60 px past the exit); not moved tonight (geometry). 'It came back!' unseen (bots never
  miss; RoomTips.roll proven by ENG-38B). SENT REL-1211: merge 8c84a38fe for phase 2b, then deltas, lock x2, castBots 3-8, freeze, full set; freeze
  hash + ETA asked. DIRECT-38 ARCHIVED; cost $54.01 (get_session). Active lanes 1: REL-1211.
  6:28 PM: ENG-FALL STARTED (session_01FhBbYNtio6JQrDyNoiSh5f, t-eng-fall from 0a859a102, Opus high, brief briefs-1211/eng-fall.txt): the 32 live
  walk-under slots (1-1 x3, 4-1 x21, 4-6 x8) fixed where they are laid; plan in 25 min before code; budget 2 h, hard stop 3 h; ships in the NEXT
  release. CORRECTION TO MATT owed (the lead's miss): the 6 PM message said Pokey 'can't get under' a shelf; the truth (ENG-SLOT's RealPlay walks):
  he walks out UNDER a thin shelf and FALLS 700-1900 px. Active lanes 2: REL-1211, ENG-FALL.
  6:29 PM: CORRECTION SENT TO MATT (session text) with the news that 3-7 and 3-8 are both played and accepted. REL-1211 PHASE 2b (REPORTED): 3-8
  merged 8c84a38fe -> 3b7bca69b09477fbb99d5402f13dbc8259e00d65, tsc 0; rerere 14 replayed; 3 new conflicts (dotLinesData, wayside: 3-7 ours / 3-8's
  shortened rows theirs; thread LAYS both lines); catalog 9,637 rows 0 dupes; union 1,953 ok, only the old 3-7's two + R-165.312 TODO. RULED (A):
  freeze ~7:00 after lock x2, castBots 3-7/3-8 s1-12, registrycheck, What's New, the delta's critical files; CI's full suite on the frozen head
  (~70 min) is the whole-tree proof; the 179-file delta runs beside it; any red refreezes. No other t-* CI tonight (ENG-FALL [skip ci] only).
  6:30 PM: LANE LOOK 16 (branches READ): release e211e23f7 (What's New gains 3-8's two lines, [skip ci]); 3-8 merge 3b7bca69b --cc READ by the lead:
  dotLinesData keeps 3-7's rows and 3-8's shortened rows (hold 'Ooh, warm! Put it down. Let it look.', cradle 'Heavy enough to hold a door. Unlike
  me.', way.3-8 Pokey's line); thread LAYS both lines (3-7 threads only; 3-8 eyes only): CHECKED right. ENG-FALL just started (plan ~6:53).
  Look 17 armed +30.
  6:41 PM: ENG-FALL PLAN (6:41 PM, READ): THREE places: (1) W4 protoStage.ts closeGap :5442-5455 runs the higher plank on to the lower (rise ~24 =
  plank height) -> a halfway 24-px step in the gap, planks unmoved (4-1, 4-6 only); (2) 1-1's seam pit gen2/pipeline.ts pitUnder/pitSteps :3582-3595
  puts the pit floor 22-24 under a thin log lip -> floor lifted to a walk-up under the lip's top; (3) catchUnder :2270-2287 cuts the bough around a
  thin log whose bottom is level -> the bough runs on under it. One pure helper beside SLOT. RULED: accepted; (A) engine.ts untouched, STEP_WALK 14
  pinned by a test reading engine.ts:3125; (B) fix the physical band (rise 15-26) after ONE RealPlay rise-18 probe proves the fall; widening the
  RULE is a second step (slotcheck 1-16 with it on the fixed head: 0 or a list; anything outside the three shapes STOPS to the lead, never listed);
  generator fixes first. Every push [skip ci] tonight, the final too. Hard stop 9:28 PM. NEXT LIST (its finding): a soft pit floor ending at a thin
  lip's side at any depth lets him walk off into the hole under the lip (pitHoleFill fills only to earth within PIT_JOIN; 1-1 softFalls sets him back).
  6:44 PM: ENG-FALL rise probe (CHECKED by it in RealPlay, REPORTED): W4 Normal falls from rise 15; Easy and 1-1 from 21 (assist +6): band (14, plank+2].
  REL-1211 PRE-FREEZE (REPORTED, on e211e23f7, pushed 8efd3eb56): lock x2 vs main 99/102, only 3-6/3-7/3-8, run1 == run2; vs REL-1210's lock only 3-7/3-8
  (3-6 byte-for-byte the approved one); registrycheck PASS (7 hand-made); 16 critical files 245/246 + 1 todo; castBots 3-7 s1-12 108 to the shrine, 4
  rescues all R2; castBots 3-8 s1-12 108 to the shrine, 0 rescues, 2 water lives (kid N s8 pit F, child E s4 pit E; both reach the shrine). RULED:
  FREEZE NOW; the two lives are deadly pits doing their job, the same class as DIRECT-38's s1-40 counts (kid N 5, child N 2, child E 4); named in REPORT.
  6:45 PM: REL-1211 FROZEN: f059af149cf5e2236101ce04d4f024e79991cd4b (code e211e23f7; CHECKED: nothing outside reference/ after it). CI candidate run
  48900395973 on head_sha f059af149 (CHECKED via gh api: queued). Four stale lane runs were queued AHEAD of it (t-direct-38 48896973615, t-direct-37
  48894423560, t-eng-beadline 48893397081, t-eng-tests 48886212384: each lane's final, now merged and covered by the release's run): CANCELLED by the
  lead. Green ETA ~8:00-8:15 PM. Beside it: the 179-file delta, drawcheck alone, 6c/6d/6f, step 8's page plays. Then the lead publishes the test link
  and plays the built page; ready for Matt's push ~9:00-9:30.
  7:01 PM: RED ON THE FREEZE. CI 48900395973 job test (3): 'not ok 612 - spread out (Matt, 2026-10-30)' petals.test.ts:55, actual ['3-8: 16780 px
  from 160'] (CHECKED by the lead in the pushed CI log: # tests 834 # pass 833 # fail 1). 3-8 LAYS NO PETALS. RULED: 3-8 lays petals (Matt's rule;
  no exemption, it is no special stage). DIRECT-38 UNARCHIVED: petal rows along the route (~40-50, no stretch over ~1,500 px, none over deadly pits
  or throw-only spots), bar (petals.test, directLevel38, stageQuality, levels, finds, validateStage, pickupCheck, registrycheck, drawcheck, castBots
  s1-12, 2 stills, the whole unit suite if it fits); hard stop ~7:50 PM. REL keeps CI going for every other red (15 success, 1 failure, 15 running);
  refreeze after the fix. Stale lane runs: all four CANCELLED (CHECKED). TOLD MATT (push): the slip, ready ~9:45-10 PM instead of 9:30.
  WHY IT GOT HERE (the lead's miss, for the daily close): DIRECT-38's unit suite was REPORTED partial and the lead accepted its final without the
  whole suite's counts line; REL's union set was cut with 128 files unreached. The same rule as the engine's: no level head accepted before the
  whole unit suite's counts line.
  7:02 PM: REL-1211's hard stop was 9:04 PM (6 h from 3:04); refreeze ~8:20, CI green ~9:30. RULED: REL's stop EXTENDED to 10:00 PM (one owner to the
  end): the 3-8-independent checks on the current freeze NOW, carried to the refreeze only with a diff --stat proving 3-8's data + reports alone; 3-8's
  own (castBots s1-40, drawcheck, pagebot x4, lines trace) on the refreeze; watch CI to green; REPORT/PR-BODY final (if not green by 9:50: pushed
  with CI RUNNING, the lead watches). LANE LOOK 17 (READ): t-eng-fall f08b6606a [skip ci]: the gen2 fixes moved into one pass fallJoints after
  joinPitFloors (CHECKED: pipeline.ts:3542, during laying, BEFORE the roll's validateStage at :4746+, so validation judges the fixed stage);
  walkUnderSlot.known.json EMPTIED (all 32 fixed, REPORTED); walkUnder.test RED on base / GREEN on head (REPORTED); fallScan tool. Look 18 armed +30.
  7:03 PM: SECOND RED ON THE FREEZE: CI 48900395973 gates/gates roadmapcheck: 'src/game/walkUnderSlot.known.json still lists 32 known defects, but no open
  R-item cites it in its Source' FAIL (1) (ENG-SLOT added the list; no row; the lead's miss in accepting it: roadmapcheck runs only in CI's gates).
  RULED: one open ROADMAP row in the lead's words, R-165.488 (Source src/game/walkUnderSlot.known.json; owner ENG-FALL, then the next release), REL
  adds it in the refreeze beside 3-8's petals and runs roadmapcheck to PASS first. The rest of that gates job PASSED (REPORTED: tsc, artcheck, build,
  chunkcheck, knowncheck, generality, coverage, timecheck, clipcheck, kbdcheck).
  7:06 PM: ENG-FALL COUNTS (REPORTED, on f08b6606a1a714e5f30475e65b3c3b0f780373b5): slotcheck 1-16 '3264 builds ... 0 slots found, 0 listed' (known list EMPTY);
  fallScan layouts 1-200 on 1-1/4-1/4-6 both: head 0 rule slots, 0 band joints; BASE 892 rule slots, 1184 band joints (the live fault is far wider than
  1-16's 32); walkUnder.test base RED 2/4, head 4/4. Two more 1-1 base faults found and fixed (Normal L126, Easy L133). STOP (right): lock 97/102,
  8-2 and 8-5 moved too: World 8's fungus columns are laid by the finish AFTER fallJoints, so it lifted pit floors beside bare steps. RULED A:
  fallJoints once on the FINISHED stage (stageGenerator.ts:3006-3007), marks kept off the stage; CONDITION: it runs after the roll's validateStage, so
  validateStage (slots on) over the finished post-fix builds of 1-1/4-1/4-6 layouts 1-16 both settings must be []; lock 99/102 only 1-1/4-1/4-6.
  Hard stop 9:28; by 8:45 it says which bar items move to tomorrow.
  7:11 PM: The roadmap row's id: R-165.488 is TAKEN on the lead branch (REL caught it; the release line stops at .487) -> R-165.698, reserved on the lead
  branch a9be04287 (roadmapcheck rows pass; its size S, not M: the lead's first row failed 'size M doesn't match 2 h'); REL adds the same row on the
  refreeze. CI gates/drawcheck SUCCESS on f059af149 (REPORTED).
  7:13 PM: THIRD RED ON THE FREEZE: CI 48900395973 test (4) rollGuard.test.ts:42 x4 (1085/1089): (A) the slot rule on sampled LIVE rolls outside 1-16: 3-1
  x1 (layout 217225 x397: NEW to the slot class), 4-1 x8, 4-6 x3 (ENG-SLOT's sweep missed this file); (B) 3-8 '92 s for a quick player (needs 120)':
  guardRoll (eraRoll.ts:372-376) takes the inspector's route clock, which does not see the bead room's work. RULED: ENG-QUICK, the engine session
  UNARCHIVED, one head on t-eng-quick from f059af149: (1) the route clock learns the bead room (TIME.beadPiece; only 3-8 moves; >= 120, <= ~146);
  (2) rollGuard judges as on main (slots:false, R-165.698 named); touched counts line before final; lock 102/102; hard stop ~8:00 PM. ENG-FALL told:
  3-1 and the other rolls; fallScan over EVERY live stage; rollGuard with slots ON in its bar. 3-7 kid N s36 (x6022 crawl set-down, 1 rescue): RULED
  KNOWN (DIRECT-37's 6:02 final named s35 x5122 + s36 x6022). REL batch A on f059af149 (REPORTED): castBots 3-6 s1-40 0 rescues; 3-7 s1-40 all to the
  shrine; huntedBots = REL-1210; validate/world1 12 names identical; gait 23/23; castBots.test 29/29; build + chunkcheck + build:store PASS; pagebot
  3-7 x4 to the shrine, 0 errors. THE REFREEZE = DIRECT-38's petals + ENG-QUICK + R-165.698.
- 7:23 PM: REFREEZE PIECE 1 ACCEPTED: DIRECT-38 petals final 37e5ba40a4e161fe198067208ca0814d630c6ad4. CHECKED by the lead: code vs
  8c84a38fe = level38.ts +6 only (40 petals, 19 rows); petals.test 3/3 on 37e5ba40a (the lead's own run, 130 s); the 4 petal stills
  (30/31, both ways) looked at: the petals glow and read in the dark. Sent to REL-1211 (merge now; petals.test + directLevel38 +
  registrycheck 3-8 on the merge while ENG-QUICK runs). DIRECT-38 ARCHIVED, cost $57.66 (whole session, both openings).
  ENG-QUICK (engine session, t-eng-quick on f059af149): code in, tsc 0, before/after quick scan running (REPORTED by its transcript).
- 7:25 PM: ENG-FALL counts (REPORTED): code 8ee4c43f5c00c39b46d65af39935d931e09d9119, branch f8e09024b; lock 16 99/102 (only 1-1/4-1/4-6;
  8-2/8-5 identical: fallJoints now applies the check's held cases); slotcheck 1-16 0; fallScan 1-200 the three stages base 892 rule slots
  / 1184 band joints -> head 0/0; fallWalk 11 joints base 11 fell -> head 0; castBots 1-1 head = base; 4-1 0/40 EVERY tier on BASE too
  (main's state: a finding, its own item). Told: add rollGuard slots ON, fallScan over every live stage (3-1 the proof), the 4-1 finding.
- 7:30 PM: REFREEZE pieces 1 and 3 ON release-0.10.10 (CHECKED by the lead: 0a7c09082 merge = level38.ts +6 only vs f059af149; d4205d9a7 =
  ROADMAP +1 row). REPORTED by REL: petals.test + directLevel38 15/15; registrycheck PASS; roadmapcheck PASS. CI 48900395973 ended failure
  (CHECKED), 3 of 31 jobs red = the three known (REPORTED counts). ENG-QUICK head 7a36c9c9521b8fad745be5d05412945823bfe596 (base f059af149):
  the lead READ the diff (stageTime.ts beadRoomSeconds, the one count; eraRoll.ts variantRoute adds it for MODEL_FAST; guardRoll
  checkRoll(st, { slots: false }) naming R-165.698) and its logs: quick before/after differs ONLY on 3-8, 92 -> 139 on all 10 rolls;
  rollGuard.test 36/36; planted beadPiece 0 RED '92 s ... (needs 120)'. NOT YET ACCEPTED: the touched set and lock 16 counts lines come
  first (today's rule). The slots:false is a HOLD for ENG-FALL, which removes it when it merges (told; in its report by name).
- 7:33 PM: LANE LOOK 18 (all its items done 7:19-7:33). ENG-FALL b748e0305: the lead read fallvalidate-judged (96 finished builds, 1-1/4-1/4-6
  L1-16 both settings, 0 with errors; judged by levelCheck's existing validateAsJudged, 1-1 on its flown arcs: the plain call was the wrong
  call, kept as a log) and fallwalk-head (11 walks, 0 fell). Its stills are not pushed yet (looked at with the report). REL-1211: freeze-1
  drawcheck 48/48 PASS and 3-6/3-7 4/4 PASS (REPORTED); the refreeze lock x2 on 775b3d97f running; REL read ENG-QUICK's diff, trial merge
  clean, waits for the lead's acceptance. Lane look 19 armed for +30 min.
- 7:42 PM: REFREEZE PIECE 2 ACCEPTED: ENG-QUICK code 7a36c9c9521b8fad745be5d05412945823bfe596 (branch 726cce35b adds reference/ only). The
  touched run's counts line CHECKED in its log first (today's rule): 22 files `# tests 267 # pass 267 # fail 0` EXIT 0. REL told: merge now;
  REL's lock x2 on the merged head, byte-compared with the 775b3d97f lock, is the lock proof (ENG-QUICK's own lock 16 still lands to the
  lead); then rollGuard whole, castBots 3-8 s1-12, REFREEZE non-skip + the new CI run id; 3-8's own checks beside CI; CI not green by 9:50
  = push with CI running, the lead watches.
- 7:48 PM: REL merged ENG-QUICK -> ce4e06fc55f4704ba717f67485e6f191caac8486 (CHECKED: outside reference/ only stageTime.ts + eraRoll.ts, identical
  to 7a36c9c95). Refreeze ETA ~8:10 PM (REPORTED). ENG-FALL counts (REPORTED, b748e0305): fallValidate 96 finished builds 0 errors; seedlist
  1-1 PASS 161; tierBots.test 9/9; castBots s1-40 both trees: 1-1 head = base, 4-6 about even. OPEN FINDING: 4-1 EXPERT Normal strands more
  (80 seeds 3 -> 10; middle N 7 -> 7), five of the new ones 'fell back down 8 times' on a plank beside a halfway step (seed 10, 2005-2208
  @4699 beside 2208-2276 @4712). RULED: not a block for ENG-FALL's final tonight (it ships next release); a CONDITION OF ITS MERGE: the trace
  (expert N 4-1 seed 10, head vs base) done first and the bot or the step fixed. Touched set (336 files) running.
- 8:00 PM: REL counts on ce4e06fc5 (REPORTED): rollGuard + petals + directLevel38 51/51; the 775b3d97f lock 99/102 (only 3-6/3-7/3-8), run1 ==
  run2, vs 3b7bca69b only 3-8 'collectibles' (the petals); lock x2 on ce4e06fc5 running; clipcheck PASS (83 known); sayspage CANNOT RUN
  3-6/3-7 (no closing giant: not a pass; pagebot stands in). Refreeze ETA ~8:08. THE LEAD PRE-BUILT the test link from ce4e06fc5 (a worktree;
  build.py: 428 files, 14 new/changed, 12 removed vs the last publish; NOT published: waits for CI green and the refreeze's code = ce4e06fc5).
  Built page boot check (the lead, static server, 3-6/3-7/3-8 both ways): 0 page errors each; stills looked at (a fresh profile shows the
  first-petal coach card on 3-8: the test's fresh profile, not a fault). pagebot 3-8 adult N upright + kid E sideways on ce4e06fc5 running.
- 8:11 PM: THE LEAD'S 3-8 PLAY WITH THE PETALS (pagebot, dev server on ce4e06fc5): adult Normal upright SHRINE 150.0 s, kid Easy sideways
  SHRINE 165.2 s; both 0 lives lost, 0 hits, 0 rescues, 0 page/console errors; every line in order (threads, hold, cradle, throw up, toss,
  blink, shaft pair, Pokey's out line); stills looked at: dark with light pools, the petals glowing along the floors. The built page's 3-8
  start is LIT on a fresh profile, same on dev: 3-8's dark zone starts at x 500 (level38.ts X.dark), past the start; by design, not a fault.
  REL: lock 2 run 1 byte-identical to the pre-ENG-QUICK lock; run 2 cut by REL's container restart, re-running; refreeze after it.
- 8:13 PM: LANE LOOK 19. FREEZE 2 = 4a0c214f02c04599b7a5bcd6bebd784e855402b6 (REL), CI run 48911206870 in progress (CHECKED: created on
  that head). CHECKED by the lead: freeze 2's code = ce4e06fc5 exactly (0 lines outside reference/), and vs freeze 1 only level38.ts,
  stageTime.ts, eraRoll.ts: the pre-built test link IS the release code. REPORTED by REL: castBots 3-8 s1-12 on ce4e06fc5 108 rows to the
  shrine, 0 rescues, 0 hits, 0 unlit, 2 water lives = the known kid N s8 / child E s4; lock run 1 on ce4e06fc5 byte-identical to
  775b3d97f's (ENG-QUICK moves no build). ENG-QUICK DONE: lock 16 base vs head `lock: 102/102 stages unchanged` (CHECKED in its log);
  report final 9ee822d8c; engine session ARCHIVED, cost $64.88 whole session (ENG-37C + ENG-QUICK; ENG-QUICK about $11).
  ENG-FALL report 812f714ec (all but the touched line): the lead looked at three before/after pairs (1-1 N L3 joint sideways, 4-1 N L1
  step sideways, 1-1 E L4 joint upright): the new halfway step on 4-1 is a short stone slab in the stage's own art; the 1-1 joints read
  as ground; no rough spot seen. Its report does not yet carry rollGuard slots ON / fallScan every live stage / the 4-1 OPEN finding /
  the slots:false removal step (asked 7:25 and 7:50): checked at its final. Lane look 20 armed +30 min.
- 8:14 PM: REL REFROZEN 8:12 PM: freeze 2 4a0c214f0, CI candidate.yml 48911206870; green ETA ~9:20-9:30 PM (REPORTED). Lock run 2 re-run
  99/102 (only 3-6/3-7/3-8), run1 == run2, byte-identical to the pre-ENG-QUICK lock (REPORTED). 3-8's own checks on freeze 2 running beside
  CI. So READY FOR PUSH ~9:45-10 PM if CI is green (the lead publishes the pre-built link, plays it, tells Matt). ENG-FALL: its container
  restarted ~8:10 and killed the touched run (1,010+ results, 0 not ok, not counted); re-running 336 files one per process, ETA ~9:15.
  Its report 4f182a29f still lacked rollGuard slots ON and fallScan every live stage: re-sent at priority now (smallest form: rollGuard
  by file; fallScan W1-4 layouts 1-40 + 3-1 layout 217225; anything not reached goes on tomorrow's list).
- 8:30 PM: ENG-FALL 8:32 (REPORTED): rollGuard.test on 8ee4c43f5 slots ON 35/36: 4-1 and 4-6 rolls now PASS; the one red is 3-1 layout
  217225 x397 (a gen2 tower floor ending 4 px short of a 24-deep shelf: not one of its three shapes) -> TOMORROW'S LIST. The merge step
  (remove guardRoll's slots:false) is in its REPORT by name. fallScan W1-4 (41 stages) layouts 1-40 running, counts by ~8:50. Its touched
  set will NOT finish by 9:28 (71/336 files, 0 failed): at 9:20 it sends counts by file; the rest is tomorrow's first job.
- 8:31 PM: REL on freeze 2 (REPORTED): CI 48911206870 all green so far incl. gates (roadmapcheck) and test (3) (petals); test (4) (rollGuard)
  running. 3-8: drawcheck 2/2 PASS; pagebot x4 ALL TO THE SHRINE (adult N up 149.9 / side 149.7, kid E up 164.9, middle E side 193.9), 0 lives,
  0 hits, 0 rescues, 0 errors; lines trace BAR PASS x3. castBots s1-40 360 rows, 359 without a rescue. TWO RULINGS, both KNOWN: (1) middle E
  sideways: Pokey's last line said late at the shrine, after Dot's Easy finish-help took the slot (the lead LOOKED at the end still: Pokey's
  card on screen) = 3-7's pattern; engine item for tomorrow (the Easy finish-help yields to a laid line near the exit). (2) child N s35's
  one shaft rescue = DIRECT-38's named one (already on Next). Water lives = DIRECT-38's s1-40 counts exactly.
- 8:38 PM: REL (REPORTED 8:34): CI 48911206870 23 success, 0 failure, 8 running; the three freeze-1 reds green; REPORT on freeze 2 14f1a3dbd.
  ENG-FALL 8:40 (REPORTED, head 48de2b91c): fallScan every live W1-4 stage (41) layouts 1-40 both settings: base 179 rule slots / 246 band
  joints -> head 10 / 25, ALL ten on 3-1, identical to base. 3-1 (LIVE since 0.10.6, a gen2 tower): a 180 px shelf 24 deep over a floor
  edge at layouts 17-40 (N L25 x504, L26 x397, L31 x906, L32 x842, L34 x698; E L23 x854, L25 x600, L26 x541, L32 x890, L38 x1003) + layout
  217225 x397: its own fix where the tower lays it, TOMORROW. Matt told tonight with the ready word (truth the same hour).
- 8:44 PM: LANE LOOK 20. CI 48911206870 (CHECKED): 29 of 31 jobs completed success, 0 failure; test (1) and test (5) running. ENG-FALL's
  report carries rollGuard slots ON (3-1 the one red), fallScan every live W1-4 stage (only 3-1 left), the 4-1 expert OPEN finding with
  80-seed numbers, the slots:false removal step (REPORTED; the 4-1 and step lines read by the lead in REPORT.md); touched counts at 9:20.
  Lane look 21 armed +30 min.
- 8:50 PM: READY FOR PUSH, TOLD MATT (push + session text). CI 48911206870 completed SUCCESS 31/31 on head_sha
  4a0c214f02c04599b7a5bcd6bebd784e855402b6 (CHECKED). TEST LINK REPUBLISHED by the lead: version 1797040178-7668 (428 files; 14 new/changed,
  12 removed; built from ce4e06fc5 = freeze 2's code); the live file list CHECKED sha256 against the build (all 428 equal but index.html,
  the server's base-style wrapper, as before); build.py --published run in the main checkout (dist-published = this build). The lead
  played these files (built page, 3-6/3-7/3-8 both ways, 0 errors) and 3-8 to the shrine both ways on this code. On Matt's "push": a
  NON-DRAFT PR release-0.10.10 -> main with REL's PR-BODY.md, then the deploy and APK checks (methods/release.md).
- 8:51 PM: REL-1211 END: REPORT.md + PR-BODY.md FINAL at 37845f52621527b2ef8f069f79cae9c7fd595357 (CHECKED: 0 code lines vs 4a0c214f0;
  PR-BODY ends with the attribution and session link; no model ids or private details in it). Suite 5,374 tests, 0 fail, 3 todo (REPORTED).
  The PR on Matt's "push" opens from release-0.10.10 at 37845f526 (code = 4a0c214f0's). THE LEAD'S MISS: the ready text to Matt
  named 3-6 "All Ferns Look Alike" (DIRECT-36's working title); its name is "Grandma's Things". Corrected to Matt the same hour.
- 9:19 PM: ENG-FALL CLOSED. FINAL branch t-eng-fall f1924505d18a2851d3ac88412e074c6b4f5f7064 (CHECKED: origin head; 0 src lines after code
  head 8ee4c43f5c00c39b46d65af39935d931e09d9119, the rest is fallWalk.ts + report/logs, all [skip ci]). Touched set NOT FINISHED (CHECKED in
  logs/touched-perfile.txt): 203 PASS, 0 failed, 133 NOT RUN of 336, each named. REPORT carries (CHECKED, read by the lead): the 4-1 expert
  Normal strandings OPEN (80 seeds 3 -> 10, middle 7 -> 7; trace seed 10 head vs base), 3-1's tower shelf slots (layouts 17-40 + 217225 x397,
  identical on base), the guardRoll slots:false removal step, rollGuard slots ON 35/36 (the red = 3-1 217225). ARCHIVED; cost: get_session
  shows none for this session (not recorded; the other lanes' costs are their own usage). The release does NOT carry ENG-FALL.
  THE NEXT RELEASE'S FIRST JOBS (Next, in order): finish ENG-FALL's 133 files; the 4-1 expert trace; 3-1's tower shelf fix; then merge
  ENG-FALL with the slots:false hold removed and rollGuard green with slots ON. Lane look 22 disabled (its job done here).
  Also archived (housekeeping, all idle, none running): DIRECT-36 (3-6 done; $60.32 as recorded) and nine idle 12-06/12-07 sessions
  (ENG-34A, ENG-34B, ENG-THUMB, ENG-33K, ENG-33I, ENG-33J, DIRECT-33G, ENG-SPLIT31, ENG-33C; their work was replaced or merged then).
  0 lanes open. The PR on Matt's "push" opens from release-0.10.10 at 4e5fa2aba (CHECKED: 0 code lines vs freeze 2 4a0c214f0; the
  last commit only names 3-8 middle Easy's late Pokey line as known in PR-BODY). Nothing else tonight unless Matt says "push".
- 9:20 PM: ENG-FALL's LAST PUSH came after the close: t-eng-fall now 80045379fdc99ed85bf0366ca89503fda509b663 (CHECKED: report + 2 logs only, 0 src/tools
  lines vs f1924505d; code head still 8ee4c43f5). Adds (CHECKED in the logs): the live rolls rollGuard named, fallScan both settings, base
  -> head: 4-1 L72140 2/2 -> 0/0; 4-6 L217225 2/2 -> 0/0, L654936 0/2 -> 0/0, L978723 4/4 -> 0/0. Named NOT DONE: fallScan of every live
  stage at layouts 1-200 (done: W1-4 at 1-40, the three stages at 1-200). It says it stopped every process it started; the session is archived.
- 9:35 PM: MATT 9:34 PM: "you can release the games, the levels. We'll have to also design what level or world 4 is going to be like."
  = his "push". PR #86 OPENED by the lead (NON-DRAFT): release-0.10.10 -> main, head 4e5fa2ababb24487634926453c2abacd0c3f00f4, body =
  REL-1211's PR-BODY.md + Matt's test link line, ending with the lead's session link (CHECKED: draft=false; mergeable true, state clean).
  Matt merges; the lead never merges. After the merge: the three runs on the merge commit, the live title 0.10.10, the APK on Releases
  (methods/release.md). WORLD 4: the lead told Matt 3-9 ("The Prowler's Ring", World 3's finale) is still unbuilt, and asks ONE
  question on how World 4 is designed (its 11-19 outline: WORLD-3-PLAN.md section 5 at 9b3ef69f2; 4-1's bots fail on main, ENG-FALL).
- 9:41 PM: MATT (answer to the World 4 question): "we're going to have to go out, pick the games that we're going to portray, and do
  what we did with level 3, with world 4, before we start building." MATT 9:37 PM: "I don't see a merge link": PR #86 CHECKED open,
  not draft, mergeable clean; the link re-given plainly. WORLD 4 PAIRS written by the lead from the story chapter's beats (not the old
  designs), two games a stage for 4-1..4-9, used games left out: reference/plans/W4-ONE-GAME.md. Matt picks one game a stage, one
  question at a time; then the boards (World 3's way; the first board's cost to Matt before the rest). 3-9 is built first.
- 9:58 PM: PR #86 MERGED BY MATT (GitHub merged_at 02:57:43Z = 9:57 PM ET; CHECKED by the API): merge commit
  db2b3351a66747d12f98b99d6ea5dae50279aa42. 0.10.10 (3-6, 3-7, 3-8) is on main; the deploy checks are running (publish, pages, APK;
  methods/release.md). The 4-1 game question was cut off by this session's worker restart before Matt saw it: asked again.
  3:13 PM: REL-1211 checkpoint 1 (REPORTED, started 3:04 PM): phase 1 merged clean (8355a74fc, 09c55760f into release-0.10.10); tsc 0; registrycheck
  PASS (6 hand-made levels incl. 3-7); directLevel37 12/12; lock vs main running (--intended 3-6,3-7). Told to push [skip ci].
  2:47 PM: DIRECT-38 2:47 PM (REPORTED): fb6e5be0e holds the w3_book words; shaped rooms on 32 ids (a2a3eb8c5: pit G the dip, pit E's third ledge,
  pit H the carry ledge), 25 ledges, 16,290 wide, 10 flags re-spaced; layout tests 9/9; validateStage [] both, rooms on. Unit suite run 1 cut by
  the 30-min background limit at 1,730 (3 reds = the find, fixed); whole suite restarted on fb6e5be0e (~90 min). castBots s1-3 running.
  ENG-37C job 2 EARLY HEAD 4bd4b3bd8 [skip ci] (1:24 PM): levelCheck 3b superset (diff READ by the lead: a ledge under the rope's middle
  cannot join); REPORTED loopToy 23/23, planted exact-44 RED. Sent to DIRECT-37 to merge with generous rope ends. Its 107 importers,
  validate/world1, loopBots, lock, drawcheck running.
  LANE LOOK 6 (1:28 PM, branches READ): DIRECT-37 35cb29c4c: words verbatim in dotLinesData, stage row, clue, way.3-7, wayside comment,
  journal line; the 3-7 paintcheck id off the known list (diff CHECKED). Sent: the lost line replaced (above); its logs/ moved from the repo
  root into its report folder; drawcheck 3-85/3-86 on the merged base and the "Too dark? Stand still" answer still owed. ENG-37C 1:25 PM
  (REPORTED): loopBots 3-86 108/108 0 rescues on job 2; validate/world1 base vs head 38 pass / 12 fail, names identical; a validation lock
  of all 102 stages x 4 layouts x 2 settings (its own addition) running. ENG-38B: lock record + touched in flight (f7230fd4a).
  DIRECT-37 1:39 PM head a7ce3aaac (REPORTED): ENG-37C job 2 merged; R1/R2 200 px in over take-off, 150 over landings; hub knot roll+8; the
  second root's knot on R1 (any catch of R1 lets it down before R2; rolled until he has hung from R1); validateStage [] both; paintcheck
  3-7 --known PASS; drawcheck 3-7 PASS; knot and mouth moved into view from its own stills. castBots r11 40 seeds both: every run to the
  exit, none under 2:00, quick medians kid 149.9 / adult 145.8 s; 22 rescues named: 15 a missed R2 into the Hall where the BOT's route
  (traced at the start, roots rolled) never holds a let-down root; 3 kid crawl roots; (the rest named in its report). RULED 1:40 PM: the 15
  accepted as named only with the recovery PROVEN for a player: directLevel37.test (a) the level check's walk with both roots down
  (Hall -> middle ledge, hub -> roof, Hall spawn -> exit), (b) a real-engine climb up the second root onto the middle ledge to the next flag;
  (b) failing = an engine fault. The bots' route not holding a let-down root: Next (tools).
  1:43 PM head c668ec76d (REPORTED): RECOVERY PROVEN in directLevel37.test both settings: (a) the level check with both roots down: a Hall
  spawn reaches every flag and the exit, only up the let-down roots (rolled: "exit not reachable"); (b) RealPlay from the second root's
  foot: climbs it, steps onto the middle ledge, reaches flag 9. Lost line replaced. drawcheck 3-85 + 3-86 on the merged base PASS. "Too
  dark? Stand still": hushed wherever Dot's lamp covers a dark zone (dotTips.ts:240 zoneLineHushed; 3-7's lamp runs start to end): the
  trace will show it. Owned: read its queue late (1:28 message at 1:40).
  ENG-37C ACCEPTED 1:56 PM: FINAL 46184cb72 (code 4bd4b3bd8; 0 files after it outside its report: CHECKED by diff). REPORTED: loopToy 23/23;
  loopBots 3-86 108/108 0 rescues; lock 102/102; validate/world1 base vs head 38/12 names identical; levelCheck importers 1022/1022 + 70/70;
  validation lock 816/816 byte-identical; drawcheck 3-86 PASS; 3 planted RED. 41 min, $6.24. The session goes on as ENG-38C (not archived).
  Sent DIRECT-37 the final hash.
- 9:59 PM: WORLD 4 PICK (Matt, one question at a time): 4-1 = A Celeste. Matt answered '1' = A. Recorded in W4-ONE-GAME.md.
- 10:00 PM: WORLD 4 PICK (Matt, one question at a time): 4-2 = B Super Mario World. Recorded in W4-ONE-GAME.md.
- 10:03 PM: MATT (instead of answering 4-3): "why we're not having raters go over our list. Each picks a game, debates out which
  one fits better, and creates the directions like we did the last time. It should be a back-and-forth debate between three helpers
  determining which is the best. And then you and I can go through these, but you should only be picking the best aspects of them."
  THE LEAD'S PLAN: DEBATE-W4 (one designer session, three rater subagents: the game / the story and Pokey / the player; three rounds,
  alone, rebut, final vote; 2-1 wins, 1-1-1 goes to Matt) settles 4-3..4-9; 4-1 Celeste and 4-2 Super Mario World stay Matt's picks.
  Then the boards (World 3's way: expert + three pitches + the best-part table + sketches) per stage: BOARD-W4A 4-1 and 4-2 NOW; three
  more board sessions on 4-3..4-9 after the verdict. Briefs: briefs-1211/debate-w4.txt, board-w4.txt. Base main db2b3351a.
  Estimate (World 3: $5.80 and 7-15 min a board): about $6-10 a stage, the debate about $15; about $70-100 for World 4's design.
  Matt and the lead go through the pages; the lead takes only the best parts.
- 10:04 PM: STARTED (Opus high, designer tags, base main db2b3351a): DEBATE-W4 session_01FhBbYMhByxvrL9qdjx1vFx, t-debate-w4
  (budget 45 min, hard stop 1 h 15); BOARD-W4A session_01FhBbYN7XTRwLZrypuQ48AK, t-board-w4a (4-1 Celeste, 4-2 Super Mario World;
  40 min a level, hard stop 1 h a level). 2 lanes open. Lane look armed +30 min.
- 10:05 PM: DEPLOY of 0.10.10 (CHECKED by the API): APK run 48922322094 attempt 1 FAILED at 'Build Android Debug APK': Gradle could
  not resolve kotlin-stdlib 2.2.0, httpmime, commons-io, asm from repo.maven.apache.org: 'Received status code 429 from server: Too
  Many Requests' (the job log). External (Maven Central's rate limit), no file of the diff touches the Android build: ONE re-run of the
  failed job requested (no second). Publish run 48922322099 queued. Lane look 23 (trig_01XGqs4e7wzPioFj1irSWVUn) checks all three.
- 10:07 PM: MATT 10:06 PM: "Stop the goddamn people... They're supposed to look at the fucking list themselves and pick a game
  themselves. You're not supposed to give them the goddamn game. That defeats the whole fucking purpose." STOPPED at once: DEBATE-W4
  and BOARD-W4A interrupted and ARCHIVED (DEBATE-W4 $0.20, had not started a round; BOARD-W4A had not started). Lane look 23 cut to the
  deploy check only. THE LEAD'S MISS: the debate brief handed the raters my two-game pairs and fixed 4-1/4-2; the board brief handed
  each board its game. Matt's process: the raters read THE LIST (his 100 games) themselves, each picks a game, they argue it out, then
  they write the directions. W4-ONE-GAME.md's pairs and briefs-1211 debate-w4.txt / board-w4.txt are WITHDRAWN (nobody is to use them).
  0 lanes open.
- 10:09 PM: MATT 10:07 PM: "You tell them what the fucking story is behind it. They decide it. They pick what they think should be
  based upon what makes the game great." 10:08 PM: "This is how we keep from going into fucking tunnel vision. Thought this is in your
  fucking notes." It was (11-18, LEADER-STANDARD-WORK.md; the 11-12/11-13 idea rounds) and was lost with the 12-03 rewrite: now the first
  standing ruling above. NEW BRIEF briefs-1211/w4-raters.txt: three fresh raters (game / story / player lens), given the World 4 story,
  Matt's 100-game list, the stage rules and the used-games rule ONLY; each lays the story over 4-1..4-9 and picks its own games; rounds:
  alone, debate, vote (2 of 3; a three-way split to Matt and the lead), then each writes the directions for the winners. The lead only
  relays the rounds. Hard stop 2 h 30.
- 10:09 PM: STARTED (Opus high, designer tags, base main db2b3351a, round 1 alone): W4-RATER-1 session_01FhBbYNFf7XFeUQ2i3wzkoC
  t-w4-rater-1 (game); W4-RATER-2 session_01FhBbYNz9jSN37zsF2dHo2m t-w4-rater-2 (story); W4-RATER-3 session_01FhBbYNqmx4S26ct1ompB2z
  t-w4-rater-3 (player). 3 lanes open. The lead relays each round's go with the other two branches, and opens every file.
- 10:16 PM: MATT 10:15 PM: "make sure they use the list. If I get everything that's Donkey Kong Jr., Celeste, Mario, I'm going to be
  furious." Sent verbatim to all three raters at priority now, with what it adds: read the 100 whole first; a shortlist of 4+ list games
  (by number, from 2+ blocks) per stage and why the pick beat them; no pick on fame; the nine spread across the list. Added to the brief.
  The lead checks each round-1 file for the shortlists and list numbers before any go; a file without them goes back.
- 10:22 PM: W4-RATER-3 ROUND 1 (REPORTED 10:21 PM; file READ by the lead: t-w4-rater-3 61e112f52, w4-rater-3.md, docs only): every stage
  has a 4-game shortlist with list numbers from 2+ blocks (CHECKED in the file). BUT it took today's World 4 stage names, directions and
  mechanics (WORLD-MAP.html:223-231) as fixed. Sent to ALL THREE (same words, no game named): Matt's 12-04 rule, pick by "the feel and
  the mood of the story at this point in the game... Not what we have now"; the old stages are not fixed. Rater 3 redoes round 1.
  Its roadmapcheck FAIL (13 'commit not in this history') is the main base lacking lead-branch rows: not its diff (docs only).
- 10:22 PM: APK (CHECKED by the API): run 48922322094 attempt 2 completed SUCCESS; Releases shows v0.10.10-54 "Sloths Adventure v0.10.10
  (Dec 11, 2026)", app-debug.apk 191,877,054 bytes, published 03:09:35Z. Publish run 48922322099 in progress (the tests, then gh-pages).
- 10:28 PM: WORLD 4 ROUND 1 DONE, all three (files READ by the lead: a 4+ game shortlist with list numbers on every stage; beats from
  the story; docs only). Their own picks (list number): R1 game 3e1aee550: 4-1 Ninja Gaiden 14, 4-2 Contra III 34, 4-3 Wonder Boy III 19,
  4-4 Braid 76, 4-5 Shadow Dancer 24, 4-6 Strider 18, 4-7 The Lion King 37, 4-8 Bionic Commando 11, 4-9 Tower Toppler (fav).
  R2 story 62a3cfd9d: Ninja Gaiden 14, Castle of Illusion 26, Braid 76, Bionic Commando 11, Shadow Dancer 24, Ori and the Blind Forest
  84, Sonic 28, Yoshi's Island 44, Tower Toppler. R3 player d29ea983e (revised): Ninja Gaiden 14, Demon's Crest 49, Jungle Hunt 2,
  Tower Toppler, Shadow Dancer 24, Bionic Commando 11, Sonic 28, Kung-Fu Master 4, Super Meat Boy 77. No Mario, Celeste or Donkey Kong
  from any. GO FOR ROUND 2 (the debate) sent to all three with the other two branches; budget 15 min.
- 10:30 PM: ROUND 2 DONE, all three (REPORTED; files on 67b5ef027 / fbe651bea / a0bbafcff): real concessions both ways (Demon's Crest
  vs Wonder Boy III at 4-2, Braid's rule stillness vs pace, the eaglets/netting at 4-8, Ori riding her dive's wake). GO FOR ROUND 3 (the
  vote) sent to all three with the other two heads; budget 15 min. The lead counts: 2 of 3 wins, a three-way split to Matt and the lead.
- 10:34 PM ROUND 3 COUNTED by the lead from the three files (CHECKED: R1 e3d083191, R2 213e0a704, R3 ec0091c70, each Round 3 section read).
  Settled: 4-1 Ninja Gaiden 14 (3/3); 4-3 Braid 76 (R2+R3); 4-4 Bionic Commando 11 (R2+R3); 4-5 Shadow Dancer 24 (3/3); 4-6 Ori BF 84 (R1+R2);
  4-7 Sonic 28 (3/3); 4-8 Kung-Fu Master 4 (R2+R3); 4-9 Tower Toppler (3/3; KFM can no longer be its fallback). No game wins twice.
  4-2 THREE-WAY SPLIT (R1 Wonder Boy III 19 / R2 Demon's Crest 49 / R3 Ori 84); Ori won 4-6, so 4-2 is Wonder Boy III or Demon's Crest:
  to Matt with each side's case. Jungle Hunt (2) won no stage. GO FOR ROUND 4 (directions a-f + a 390x844 sketch per stage) sent to all
  three at priority now: the eight settled stages first; 4-2 when Matt answers, else each writes its own vote, half a page. Budget 1 h;
  hard stop of the raters 2 h 30 from their start. Deploy 0.10.10: APK run SUCCESS (CHECKED); Publish run 48922322099 still running.
- 10:37 PM MATT DECIDED 4-2: Wonder Boy III (19) (asked between the two left after Ori won 4-6). Sent to all three raters: write 4-2 in
  full, a-f + sketch, in the same round 4 budget. WORLD 4's NINE: 4-1 Ninja Gaiden 14, 4-2 Wonder Boy III 19, 4-3 Braid 76, 4-4 Bionic
  Commando 11, 4-5 Shadow Dancer 24, 4-6 Ori BF 84, 4-7 Sonic 28, 4-8 Kung-Fu Master 4, 4-9 Tower Toppler. Lane look 24 set for 11:05 PM.
- 10:43 PM ROUND 4 DONE, all three ACCEPTED by the lead (CHECKED: each file's nine a-f sections listed, each set of nine 390x844 PNGs
  looked at on one sheet): R1 e446f902b (after one send-back: 4-2 in full, three sketches' labels unreadable, fixed), R3 6dfb79e4f,
  R2 06057c367. Files reference/design/v2/w4-directions-rater-N.md + w4-sketches/rater-N/. All three play Dot's horn line in 4-1's
  last panel; each marks ~5 new Dot lines for approval (the lead decides words, Matt 12-11). 4-9 fallbacks: R1 two faces + tunnels,
  R2 two faces + doors, R3 a two-face spire with Castlevania (7). Matt 10:43 PM: "Looks good". NEXT: the lead takes the best parts
  per stage from the three sets (World 3's board way) and shows Matt with the sketches. Raters idle, wakes off; archived after that.
- 10:53 PM 0.10.10 DEPLOY DONE (above, CHECKED). Matt's test link EnK5 already holds this code (ce4e06fc5 vs db2b3351a: no diff in src,
  public, index.html, package.json, vite.config.ts), so no rebuild. World 4 sketch page for Matt: https://claude.ai/artifact/WVh1d9zQqZEDeySQZMt4z6
  (27 sketches by stage + each rater's line). Three extraction helpers (in-session agents, no picks) are writing a per-stage comparison
  of the three sets to the lead's scratchpad; the lead picks the best parts.
- 11:02 PM WORLD 4 MIX WRITTEN by the lead: reference/design/v2/w4-mix.md (49ed852d6), from the three extractions (each rater's beats,
  distinct ideas, disagreements, needs and risks checked against the code and the story). 11 world rulings, chiefly: 4-D (Dot's netting
  flight, Matt 10-25) sits between 4-5 and 4-6, so 4-5 becomes 'Together' on the soldiers' rope nets BEFORE she is hurt; the Sovereign
  never attacks Pokey before 4-10 (4-6: she fishes, her wake lifts him); no story line plays twice (chapters lose what moves into
  stages); the leaf required from 4-2 (skills.ts); no long single glide (1.35 s); the horn thread 4-1 > 4-4 > 4-8. Six new lines
  APPROVED by the lead (listed in the file). Matt's page: https://claude.ai/artifact/PmoQwr4ok6Znrrs6BwE8WV (nine sketches, tagged parts).
  Raters ARCHIVED (costs R1 $7.10, R2 $8.42, R3 $6.50 = $22.02); lane look 24 disabled (no lanes running). Next for World 4: Matt reads the
  plan; then World 4's piece briefs one level at a time AFTER 3-9 (3-9 first, Matt's order).
- ENG-37B session_01FhBbYKaRPYbseCt5KVXz9j, t-eng-37b from 3aa4ebf5c, high, started 11:14 AM (brief briefs-1211/eng-37b.txt; toy 3-85
  "the door": P3 the hum, P4 the door's glowworms, P6 Dot's help when lost, + the river, river mouth and tunnel wall art). Budget 2 h 15,
  hard stop 3 h. (Five sessions for a few minutes while ENG-36R writes its last log: said here, not hidden.)
  (b) 11:33 AM (REPORTED): 87d453219/2bb2244cb: P3 hum (humPoint.ts pure gain; humPointVoice on the effects bus), P4 needed NO code (one stop
  at the lip wakes all 10, nearest first; riverDoor.test.ts), P6 lostWatch.ts (rung 1 at 22 s Normal / 14 s Easy, rung 2 flies), P7
  Say.beforeX (loopSay.test.ts); painted mouth/tunnel/river wired; doorBots 3-85 132 PASS 0 FAIL; planted 12/12 RED. LOOK (the lead,
  11:35 AM, diff READ): every live path (DotGuide struggle off, helpAllows struggle:lost, conductor humPoint) switches on only for a stage
  that lays places/hum. Asked: a HOW-A-LEVEL-LAYS-IT block for DIRECT-37. Next: stills, touched, generality, lock, drawcheck.
  12:00 (REPORTED): lock 102/102 unchanged; generality PASS; stills 12/12 (not pushed: asked 12:00). Its own find: sideways, Dot's rung-2
  flight not in the still (ruled: a fault if she leaves the screen, not a re-take). LOOK 4 (12:24 PM, its events READ): it sat in a foreground
  wait on a touched run of 373 files (~3 a minute, ending ~2 PM). STOPPED by the lead 12:24 PM: counts as they stand; the rest = one CI run on
  its final code + DIRECT-37's whole-suite run. Then: push stills, fix the sideways flight, drawcheck, report + final hash.
  (c) 12:44 PM: head 5eb99d669 (code d4a026445; WITHOUT [skip ci]: its one CI run). REPORTED: doorBots 132/132, wanderer rung 1 then 2,
  planted 12/12 RED, lock 102/102, drawcheck 3-85 PASS, stills 12 + sideways rung 1/2 re-shot; touched STOPPED 2363 ok, 4 not ok = 1 TODO
  + 3 the same alone on its base. NOT ACCEPTED YET (12:46 PM, diff READ by the lead): its sideways fix (d4a026445/0b96dc0e3) moves EVERY live
  level's pointing help and puzzle nudges (Dot hovers by the thing when her perch has no room, and stops following him): unasked, unseen by
  the lock, no live still. RULED: narrowed to the lost help ('struggle:lost' keys), a test that other pointing lines behave as before (RED
  on its code); the general version to Next with live pictures. And the hum's `reach?` (asked 12:28, missed). 25 min, [skip ci].
  (d) 12:48 PM FINAL 4c58a1f40e (code 1c565c010; [skip ci]). CHECKED by the lead 12:51 PM: diff read (pointBy holds only for 'struggle:lost'
  keys; the no-room branch points only for them; every other pointing line takes the base path; hum {x, y, reach?} through humGain/humAt,
  lay check reach > 200); tsc 0 on the head; the 28 test files that read DotGuide/dotGuidePerch/humPoint/lostWatch 256/256; planted log 2/2
  RED (the old rule; the reach ignored). ACCEPTED and ARCHIVED 12:51 PM; cost $18.74 (get_session). Its lane is free (3 active: REL-1210,
  DIRECT-37, ENG-38B).
- 11:32 AM: ENG-37B GIVEN P7 (XS): the kit's `Say` passes `beforeX` (the engine already honours it, engine.ts:3572), so a 3-7 line west of
  the start waits until he is west of it (a line fires once he is east of its x; 3-7 starts mid-loop). The roof lines use `band` (exists).
  DIRECT-37's brief WRITTEN (briefs-1211/direct37.txt): it merges 37B + 37A finals + the 3-6 release head 5d5c2a2e8 itself; may plan before GO.
- ART DONE (the lead, one HF sandbox 10:24-10:42 AM, ~$0.85 estimated; HF-SPEND.md): 11 pieces in reference/art/hf37/cut/ (README: each
  file and its world size against Pokey), commit 9236948325d8. 3-7: root knot, glowing river, river mouth, tunnel wall, rolled root, let-down
  root. 3-8: glow-bead, cradle dead and lit, light-only ledge, shaft. Re-takes: the tunnel wall (a hole in every take: cropped clean) and the
  shaft (a sloth, then a ladder, painted in: cropped clean). The lead LOOKED at every piece after the clean (background patches and the pale
  outline cleared). Handed out: root pieces -> ENG-37A; the bead -> ENG-38A; river, mouth, tunnel wall -> ENG-37B; cradle, ledge, shaft
  -> ENG-38B (in its brief).
  LANE ORDER: ENG-36R ends -> ENG-37B; DIRECT-36 part 2 ends -> REL-1210 phase 2; ENG-37A ends -> ENG-38B; ENG-37B ends -> DIRECT-37
  (merges 37A + 37B itself); REL-1210 ends -> DIRECT-38 when 38B's merged head lands.

## Next, in order
- FIRST (12-12, the daily close's one change, XS engine job): tools/team/accept.ts <lane-branch> <hash>: refuses the lead's acceptance unless a
  level head has a whole-unit-suite log ending `# fail 0` at that code hash, and an engine head a touched-run log + a lock line. With a planted RED.
- (12-11, REL-1211 on 3-8) Dot's Easy finish-help ('Reach the shrine to finish the stage.') takes the slot from a laid line near the exit
  (Pokey's last line on 3-8 middle E sideways, 3-7's Pokey line too): the finish-help yields when a laid line is within reach of the exit.
- BEFORE ENG-FALL MERGES (R-165.698, next release): trace 4-1 expert Normal seed 10 head vs base (strands 3 -> 10 over 80 seeds beside the
  new halfway steps); fix the bot or the step; then remove guardRoll's `{ slots: false }` hold (ENG-QUICK, tools/inspect/eraRoll.ts) and rollGuard passes slots ON.
- (12-11 evening, the lead) IN FLIGHT: ENG-FALL (R-165.698) fixes the 32 live walk-under slots in layouts 1-16 (1-1, 4-1, 4-6) for the NEXT
  release. Outside layouts 1-16, rollGuard (slots ON) on ENG-FALL's head: 4-1 and 4-6 rolls PASS; 3-1 layout 217225 x397 (a gen2 tower floor
  ending 4 px short of a 24-deep shelf) is NOT reached: its own fix, tomorrow; fallScan W1-4 layouts 1-40 finds 10 more on 3-1 (layouts 17-40,
  listed in ENG-FALL's REPORT), all 3-1. ENG-FALL's touched set finishes tomorrow (75/336 done at 8:40).
  ENG-FALL's finding: a soft pit floor that ends at a thin lip at any depth (same family): its own item if ENG-FALL does not close it tonight.
- HUD (engine line; the lead's 3-7 play 12-11, named not hidden): upright, Dot's card sits over the shrine caption 'The glowworms light the
  way out.'; sideways, the score badge overlaps 'Touch the door!'. 3-8 upright: at the shrine Pokey stands at the screen's right edge with
  dark below (the world ends 60 px past the exit; pre-existing, the camera clamps).
- LIVE 1-1 FINALE walk-under slot (ENG-SLOT 12-11, layoutMemory.test's rolls): ~10% of live 1-1 rolls (6 of 60) carry a 24-deep shelf level with the
  floor near 1-1's end (walking LEFT under it, he falls). Fix the finale chunk (shelf at the floor's height) with World 4's slots; then
  layoutMemory.test judges slots again.
- ENGINE DRAW ORDER (DIRECT-37 found 12-11): a flag inside 3-7's river picture span (12800-14400) is reached but NOT DRAWN: the picture paints
  over it. Flags (and anything he needs to see) must draw over a backdrop picture. Check what else it covers.
- World 8: fungusTrunks (gen2/worlds/w8.ts:334) laid after the generator validates: validation sees a stage he never plays.
- 3-8's shaft (3-82 piece: rise 140, step 150): the child bot's step 117 px up (child N s35, 1 of 80, rescued). Engine line: the youngest tier.
- RealPlay applies the same room hush as the page (sim.said must match the page: 3-8's lines passed tests and never showed).
- LIVE 1-1 Normal layout 3 walk-under slot x28670 (ENG-SLOT, known-listed): falls 606 -> 1739. Fix with World 4's.
- LIVE World 4 walk-under slots (ENG-SLOT found, known-listed 12-11 in src/game/walkUnderSlot.known.json): NINE, 4-1 two in each of
  layouts 1, 3, 4 and 4-6 one in each (corrected 3:44 PM; all nine walked in RealPlay, REPORTED): he walks under a shelf 24-26 deep and falls. Fix the layouts, then the known file shrinks. And the engine question: a shelf under 50 deep is no wall (engine.ts:3012).
0. (12-11, tools) castBots' route is traced once at the start: it never holds a let-down root once down (3-7's R2-miss rescues), and it goes
   down from a thin roof ledge wherever a floor starts under it (DIRECT-37). The engine line re-plans the route on a let-down.
   DAILY CLOSE candidate (the one change): today 5 engine faults surfaced only when a level composed the pieces (the let-down catch, the
   level check's exact-44 join, the bead bot's cradle across a gap, BEAD_LEDGE_IDS 24, the dark-zone rule blind to the bead's light). Each
   toy asserted one message absent, not an EMPTY validateStage list and bots on the level's own geometry. Fix: a piece's toy must lay the
   level's own geometry and pass validateStage [] both settings (the engine card), so the check meets the piece before the level does.
0. Bots (engine line, 12-11): the bead bot never throws the bead DOWN onto a ledge under the lip (3-8's pit G, a dip 60 under both lips, was
   cut for it). A down-throw skill with a toy that fails with it planted off, before a level lays a dip.
0. 3-2 (LIVE), found 12-11 by ENG-38C's exact flight check: in glowHigh-2 (seed 1) a thrown mushroom lights and lands on the high light-only
   ledge, so the room is solved without lifting the light (puzzlePlay.ts lights() counts a flying item). Engine line: prove it in a RealPlay
   run, extend the check's flight-lights rule from the bead to every glowing thing, and fix 3-2's room (or the lead rules the second way fine).
0. Dot (engine line, after 3-7 ships): a pointing help line whose perch has no room for her card hovers by the thing it points at
   and keeps pointing (ENG-37B's d4a026445, narrowed today to the lost help): for every level, with pictures of live stages both ways.
0. Scenery (engine line, after 3-7 ships): a scenery-only sleeping thorn vine row (asleep, never stirs, no hit box) for 3-7's Hall.
0. Bots (engine line): `huntedBots --pebbles` child Easy strands 2 of 3 at the puzzle pebbles (x1607/x1704) since ENG-RAIL 739b3ffd9's
   wait-out-a-sleeping-head (tools only; main 3/3). Logs on release-0.10.10 reference/qa-reports/REL-1210/final/huntedBots-pebbles-*.txt.
0. A CHECK IN CODE (candidate for today's one change): registrycheck (or addlevel.ts) fails when a direct stage still lists its old
   hand-built ids in tools/engine/paintcheck.known.json. 3-2, 3-3, 3-5 and 3-6 each met 'FIXED, still listed' only in the release's CI
   (a re-run each). Until then DIRECT-37/38's briefs carry the step (paintcheck --stages 3-N --known; fixed ids off the list).
0. DONE (REPORTED by ENG-38A, P0 at fa972ef3a): helpRungFlight's liana tests fly a toy (3-84), not 3-8's generated roll; 22/22, planted RED.
0. After 3-6 ships: a REACTION line (a fern's crouch line) waits storyGapMs 8 s behind any card (dotGuide.ts:739): a reaction should land
   while he is still reacting. Engine job; 3-6 avoided it in data (12-10).
1. 3-7: ENG-37A's plan -> half A + ENG-37B half B -> the lead's painted art (HF) -> the merge box, frozen -> DIRECT-37 (the level) ->
   Matt's words for 3-7 (one question, before the level lays them) -> its release. 3-8 and 3-9 next, the same way.
2. Tools: castBots' PASS line must read the rows' dark.unlit (every gap lit 1 s ahead) and fail on it; the live 3-4 has 27/360 runs
   with one: trace them. Then: the dead-time measure (tools/inspect/deadProbe.ts, analyze.ts deadTime) does not count World 3's own actions (crouch searches,
   glowworm waits): the live 3-4 and 3-5 read 15.7 s and 43.8 s longest. Make it count them, then hold World 3 to it.
3. Speed: a reference with the builder's memory profile fitted to the CI pairs (ENG-SPD's follow-up); the wall-clock tests
   meecaMusic.test.ts:25, darkHarness.test.ts:47, stageSheets.test.ts:187, seedListLoad.test.ts:~176.
4. Rail (found by ENG-DRIFT): a lantern between a head's sleep spot and its loop; resetRail snaps.
5. Tools: sayspage for stages without a giant; remove the dead hand-built plans of direct ids (with their dead hint rows, e.g. hint.3-6.search
   'rustling fern' and hint.3-6.dark, protoStage.ts:2673/:2693); 1-1's touch coach checked on the page.
6. Follow-ups carried (detail in the 12-09 archive, "Next" item 6): water per pool at its own surface; deploy.yml test jobs need a time
   limit; 4-7 as played unproven; no climb is bot-proven; 3-3's upright framing; drawcheck time (~19 min); scratch worktrees.

## Scoreboard (levels live / hours per level / dollars per level)
- World 3 levels live: 5 of 9 (3-1, 3-2 in 0.10.6; 3-3 in 0.10.7; 3-4 and 3-5 in 0.10.9, 12-09).
- 3-5: 4 h 06 from the lead's first brief to played at the exit (target 5 h); pieces + level about $55 logged (ENG-35G $17.53,
  ENG-35Z $17.05, DIRECT-35 $19.74+; ENG-35H not logged) + HF $0.73.
- 3-4: pieces about $123 (eight engine lanes, 12-08/09) + DIRECT-34 $41.25 + HF ~$1.35. REL-0109 (both levels) $73.06.
- 3-3: about $375. The trend is down; the target is one sitting of ~2 h for the level itself.
- 3-6 (not live yet): pieces from 10:02 AM (ENG-36F $32.85, 36L $20.29, DQ $30.52, SPD ~$5.6, RAIL n/l, DRIFT $3.14, 36Z $34.99, 36G $10.23),
  the level from 2:00 PM (DIRECT-36 $46.42 so far), its fixes (ENG-36K $13.57, ENG-36R $3.28+ (container restarted; undercounted)), REL-1210
  $6.51 so far, HF ~$1.65: about $209 to 8:30 PM. Hours: 10 h 30 so far, past the 5 h target. Where they went: below.
  (12-11) 3-6 closed at REL-1210 $25.42 and ENG-36R $16.79 (final records); APPROVED by Matt 2:49 PM, merge held for one release with 3-7/3-8.
- 3-7 (accepted 3:03 PM, not live yet): pieces from 10:13 AM (ENG-37A $23.32, ENG-37B $18.74, ENG-37C $6.24), the level GO 12:46 PM to final
  2:57 PM (DIRECT-37 $33.67, archive record; its own reading of $2.20 was stale): about $82 + its share of the release. Hours: 4 h 44 from the
  first piece brief to the lead's play (pieces ran beside 3-6's release); the level itself 2 h 11 from GO (target ~2 h).
- 3-7 + 3-8 (READY FOR PUSH 8:50 PM 12-11, in 0.10.10 with 3-6): about $340 together, about $170 a level; 10 h 37 for both side by side
  (about 5 h 20 a level). Detail and causes: the section below. (The 3-7 line above is its 3:03 PM reading; it reopened for the world-end
  cut and closed at DIRECT-37 $53.49.)

## Where the hours went on 3-7 and 3-8 (12-11 daily close, the lead; the 3-6 page is in archive/status/2026-12-10.md)
- CLOCK: first piece briefs 10:13 AM (ENG-37A) / 10:18 AM (ENG-38A) -> both levels ready for push 8:50 PM: 10 h 37 for TWO levels built side by
  side (about 5 h 20 a level), against Matt's 9:30 PM target told at 10:18 AM (missed by 1 h 20 at the worst estimate given; the slip told
  at 7:00 PM, the same hour it was known).
- DOLLARS (archive records, get_session): ENG-37A $23.32, ENG-37B $18.74, ENG-38A $22.35, ENG-38B $27.82, the shared engine session
  $64.88 (ENG-37C, ENG-38C, ENG-BEADLINE, ENG-QUICK and others), DIRECT-37 $53.49, DIRECT-38 $57.66, REL-1211 $70.70 (also merged 3-6), HF
  ~$0.85: about $340 for 3-7 + 3-8, about $170 a level (3-5 ~$55, 3-4 ~$165, 3-3 ~$375). ENG-FALL (next release's fix) is NOT in this.
- WHERE THE HOURS WENT, by cause:
  1. Engine faults met only when a level composed the pieces (5: the let-down catch, the exact-44 join, the bead bot's cradle across a gap,
     BEAD_LEDGE_IDS 24, the dark rule blind to the bead's light) and a test pinning words as a literal: about 2 h of level rework + ENG-37C/38C.
  2. Release reds a lane should have caught (freeze 1, 7:00 PM): 3-8 had NO petals (accepted without its whole unit suite), a known-list file
     with no roadmap row, rollGuard's slot rule + 3-8's route clock: the refreeze cost about 1 h 50 (7:00 -> 8:50 PM).
  3. 3-8's opening cards too long (late on the page): a second word round, about 40 min.
  4. Container restarts (REL x2, ENG-FALL x1): about 15 min each, plus a lost touched run.
- WHAT WORKED (kept): the next level's pieces ran beside the current one; the level builder merged its own piece heads; words decided by
  the lead (Matt 10:28 AM); art painted early (10:24-10:42 AM); the touched set built by a tool; the lead's pre-built test link (saved
  ~30 min at the end).
- THE ONE CHANGE (for 3-9; a check in code, not a sentence): the lead's acceptance of a head is refused without its counts line. A tool,
  tools/team/accept.ts <lane-branch> <hash> (tomorrow's first engine job, XS): it finds the lane's logs at that code hash and fails unless a
  LEVEL head has a whole-unit-suite log ending `# fail 0` and an ENGINE head has a touched-run log (touched.ts's file list) ending `# fail 0`
  plus a lock line. Today the lead accepted DIRECT-38's petals without it (the miss behind red 1) and then ENG-QUICK with it (no red).
- THE LEAD'S OWN MISSES today: typed times and hashes (caught by the hook); the 6 PM slot description ('can't get under', corrected 6:28);
  two roadmap-row misses (a taken id, a wrong size); accepting a level head on a partial suite; naming 3-6 by its working title to Matt.
