# Status (one page; rewritten, never appended). Lead: session_01FhBbYNaMzqjyr4Y3Ldjhke. Written 12-03 9:11 PM ET.

Rules: `reference/RULES.md`. Marks below: CHECKED = the lead saw it himself; REPORTED = a helper said so.

## THE OPEN QUESTION (Matt, 12-03 7:05 PM): keep adding to the new engine, or make levels directly?
- CHECKED in git history by the lead: the hand way (`src/game/protoStage.ts`, HAND_STAGES) made World 1 overnight 10-23/24, World 3's
  nine levels on 10-24, World 4's nine on 10-25. They are what players have today for 3-1..3-9, 4-1..4-9, 5-1..5-5. The new engine
  (gen2) started 10-28; in five weeks it has 18 levels, every one a remake of a level that already existed.
- The lead's answer to Matt: the "more engine makes every level faster" promise has not come true in the record. Recommended: finish
  3-1 (hours from done, REPORTED), start NO new engine work, and settle it by a clocked trial on 3-2: bring the hand-built 3-2 that is
  live today up to Matt's bar directly, one builder, one sitting, against READY-32's list of what the engine path still needs.
- CHECKED by the lead 7:13 PM (logs `reference/qa-reports/lead/hand-w3-bots/`): the bot players on the live hand-built levels
  (main d64312fb, layouts 1-6, kid/child/expert, both settings). They finish 3-2, 3-5 and 3-8 (Easy 6 of 6; Normal kid 3 of 6,
  child and expert 5-6 of 6) with many deaths (the expert drowns about 7 times a run on 3-2). They finish 0 of 6 on 3-3, 3-4, 3-6,
  3-7 and 3-9: the exit stays locked or he needs rescue. NOT traced: whether that is the level or a bot that was never taught
  that level's task. So the direct way was fast, and what it made is not proven fair. The trial has to count the polish too.
- MATT 7:19 PM: "I have played the whole game and beat the whole game. So every level is beatable." So the 0-of-6 levels above
  are the bots not knowing those levels' tasks, not broken levels.
- THE LEAD'S CALL (told Matt about 7:19 PM; his to overrule): 3-1 finishes on the engine. After 3-1 NO level is remade into the engine;
  a level is improved directly. 3-2 is first, Friday, clock on, one builder, from the live hand-built 3-2.
- MATT 7:20 PM, WHY the remake began: "the game was too repetitive. I wanted to make it so that every level was unique."
  So the job per level is: make it unique, directly in that level. (The lead's read: a level maker produces sameness; unique
  levels each needed new pieces in the shared maker, so nothing was reused.)
- MATT 7:23 PM: the repetition was ALL THREE (the stretches between, the look, the ideas), "which is why we ended up
  incorporating some of my favorite games and the greatest games' moments": Frogger, Tower Toppler, Smurfs, "a whole list".
  The lists (CHECKED, on release-0.10.6): `reference/plans/INSPIRED-BY.md` (his favourites + his 84 ideas, each with its game and
  its world), `reference/plans/PLATFORMER-100.md` (his 100 side-scrollers, a pick list), `reference/plans/WORLD-MAP.html`.
  THE DIRECT WAY: a level's page names its 2-3 moments from those lists; one builder builds them INSIDE that level, our own
  rainforest version, never a recreation; a later level copies and changes, nothing shared.
  ASKED MATT about 7:24 PM, not answered: A one hand-made layout per level (lead's pick) / B a few, picked at random / C a fresh
  layout every play (today's way; the proven-layout lists exist because of it).
- DIRECT-32 STARTED 7:41 PM (session_01FhBbYNop8NgdW9j5zKeviz, Fable high, base origin/t-build-32 b99d45439, branch
  t-direct-32; brief `reference/handoffs/briefs-1203/direct32.txt`). ONE hand-made layout of 3-2 from its design page
  (`reference/design/3-2.md` on origin/t-design-31-32), one file, a small registry hook, no roller/kit/seed list/lock. Target 2 h,
  hard stop 4 h (11:41 PM). Checkpoints: (a) mechanics + hook + beats, (b) beats 0-5 playable, (c) whole level + bots, (d) final.
  Checkpoint (a) at 7:48 PM, REPORTED (the lead read it, ran nothing): its clock started 7:43 PM; every mechanic is plain stage
  data the engine plays; the hook is `src/game/direct/registry.ts` consulted first in stageGenerator.ts generateStageOn; all 12
  beats laid out by x. RULED: keep the design's seconds at the engine's real creep (85 px/s, not the design's 120), so shorter
  roots; ferns stand where stopping is the right move; the den's patches stay fixed.
  Checkpoints (b)+(c) at 8:01 PM, 18 MINUTES on its clock (REPORTED): the whole level playable, t-direct-32 775f866a3.
  CHECKED by the lead: the diff is 6 files / 550 lines (src/game/direct/level32.ts, lay.ts, registry.ts, the test, 7 lines in
  stageGenerator.ts, 2 in easyMode.ts); the bots' log shows 9 of 9 reach the shrine, 158-282 s, 0 lives lost; two upright stills
  opened (beat 1 teach, beat 5 first prowler: both read). NOT yet: sideways stills, the lead's own play, build, drawcheck.
  RULED: glow pools under prowlers agreed; root ends must sit in rock before the final stills; use the empty lower screen if the
  level's data can; fly the patch crossing at 85 px/s; then the playable page for the lead.
  LEVEL FINISHED at 37 minutes on its clock (REPORTED 8:20 PM, t-direct-32 e0fccb34c; its report is on the branch).
  CHECKED BY THE LEAD by 8:33 PM ET: opened all 42 stills; PLAYED e0fccb34c in the real dev page with real key presses
  (the lead's script, scratchpad/play/play.mjs): Normal upright to STAGE CLEARED, 3:40 on the card, 61/63 petals, 3 hits, 0
  lives; Easy sideways to the exit, 201 s, 0 hits. REPORTED: its test 14/14, bots 9/9, vite build, drawcheck 3-2, paintcheck.
  SENT BACK: (1) the root-length ruling was not applied (the den root took 40 s, the combine 34 s in the lead's play); (2) root
  ends still stop in mid-air: end them in rock the level lays; (3) whose rule keeps Dot's "Can't see you" up ~14 s.
  Still running there: the whole suite on its head against the base's red list. THEN: the lead replays both settings both ways,
  and it goes on Matt's link (`python3 tools/testlink/build.py`, the Artifact tool, HANDOFF.md section 6).
  Known and named: upright, the bottom 40% of the screen is black in the dark beats (the camera's rule); on Easy a lit patch
  can still cost a heart if he keeps creeping (the design said never; holding still saves him).
  9:11 PM ET: MATT STOPS THE TEAM AT 10:30 PM TONIGHT (said in this session 9:02 PM); wind-down armed for 10:18 PM. Matt moved the lead
  to Fable medium at 9:06 PM. The builder applied the rulings (9b8801171: roots by seconds, a glow-cap at each root end since
  rock could not be drawn from level data, the world lowered) and pushed again (096b8cb70). The lead REPLAYED 9b8801171:
  Normal upright exit 183 s 3 hits, Easy sideways exit 188 s 3 hits, Normal sideways exit 156 s 2 hits, 0 lives lost in each.
  OPEN: in beat 7 letting go at root A's end is a hit within a second on BOTH settings (lit = true); asked whether the landing
  is lit. The test link BUILDS from 9b8801171 (417 files, scratchpad/d32build) but is NOT PUBLISHED: wait for the builder's (d),
  replay its head, rebuild, publish to https://claude.ai/artifact/EnK5hmtGubQeKhKEdgignb (artifact slug
  6f9a6a43-ac66-4d58-a876-d14b7a84d968; fresh machine: publish_files mode replace in two calls of at most 256 files).
  The lead started it WITHOUT waiting for Matt's layout answer: one layout is the first step under A or B. Design pages for
  3-1..3-9 and the hidden stage exist (t-design-31-32, t-design-33-35, t-design-36-39).
- 3-1's OWN ROUTE IS RE-DECIDED FRI 9 AM (with the yes/no owed to Matt): finish it on the engine (still needs the thorn-bed lay
  fix pipeline.ts:3128-3146 where a bank on ONE side is read as a walled hollow, the pacing tool on a down stage, the red table,
  the lock, one list rebuild, the full set) OR freeze one of its proven layouts as a direct level and fix it by hand. DIRECT-32's
  hours decide. Until then: no new engine job for 3-1; ENG-DROP-a and READY-31-a finish what they are running.
- HELD until Matt decides: ENG-ROUTE-a (the pacing tool on down stages and root creeps). Brief not sent.

## Scoreboard
- Levels live on the new maker: World 1 and World 2 except 2-8 (REPORTED by the old handover; the lead has not counted them yet).
- World 3: 0 live. 3-1 in release work since 11-23.
- Hours and dollars per level: no true totals. The last measure is 11-27 (2-6: 37 h / $399; 2-7: 31 h / $393; 2-8: 22 h / $237;
  3-1: 26 h / $259 before its build), and work went on for a week after it. A fresh measure is owed with the first clocked level.

## Promised to Matt
- FRI 12-04 9 AM ET: yes or no on the 1 PM time below.
- FRI 12-04 1 PM ET: release 0.10.6 (3-1) ready for his "push". UNLIKELY (told Matt 6:48 PM): the suite had never been run in
  full on the 3-1 line; shard 1 of 6 alone shows 12 reds (CHECKED: the lead counted them in the pushed log).
- FRI 12-04 noon ET: the World 3 page: which levels can be built from finished pieces, what is missing, the team setup.
- MON 12-07 6 PM ET: the decision point: 3-1 live, World 3's missing-piece list, one level built with the clock on and its real
  hours and cost.
- NOT promised any more: 3-2 on his link Fri 6 PM (told 12-03 6:12 PM); the stump fix on his link tonight (tomorrow morning).

## Lanes (4 at most)
1. ENG-DROP-a session_01FhBbYLz2ymKMLKnT8mGAMu (Opus xhigh). Branch t-eng-dropair 1b8ed4ea6; the fix is 758e6caaf (REPORTED: its
   flights pass; 3-1's registration shows only the speed check missing). 7:04 PM: told to finish in its own session (no hand-over):
   the lock in halves vs 519b26859, the 6-shard suite, 3-1's yield and finish probe. One report at the end; a moved stage at once.
   Found, not fixed: World 3 Normal reuses the level-jump limit 143; real flights at help 0 land 139 (30 fps) / 129 (25 fps).
2. READY-31-a session_01FhBbYJZERRfYE8Jp56p4Eh (Opus high). Base release-0.10.6 0721eec5e, branch t-ready-31. The suite's red list;
   the dark-bot tests lay 3-1 as listed; World 3 art at drawn size and 3-1 into the speed check; a before/after pair for the lead.
   7:04 PM REPORTED: rootBots 3/3 on 484e5e86a (pushed 66112e1c8). Owed: the red table for shards 2-6, drawcheck alone.
3. DIRECT-32 session_01FhBbYNop8NgdW9j5zKeviz (see the open question above). (READY-32 session_01FhBbYMrCyMbdduA8uvceYK: done 7:22 PM, $1.90 this turn, archived by the lead after a fresh look.) t-build-32 b99d45439, report
   Its report: `reference/qa-reports/READY-32/REPORT.md` on t-build-32 b99d45439 (CHECKED: the lead opened it).
4. PERCH-e session_01FhBbYM6QhtHnXRguchd4nj: FROZEN 8:20 PM ET. Code 6b0455673, branch t-eng-perch-e e82844137. CHECKED by the lead:
   its pushed full-suite log ends `# tests 4595 # pass 4592 # fail 0 # todo 3` EXIT 0; the before/after sheet (earlier).
   REPORTED: lock 102/102 unchanged, seedlist 1-4 PASS, drawcheck PASS, paintcheck PASS. $22.14. Its turn was still ending at the
   lead's look: archive after a fresh get_session shows idle. To land: its REPORT's step-3 recipe for the catalog conflicts.
- Idle, not archived: REL-0106 session_01FhBbYMi3aZjUgJfEFzVQDJ (its record says unpushed work; its three heads ARE on the remote,
  CHECKED: release-0.10.6 0721eec5e, t-rel-0106-w3scope 519b26859, t-rel-0106-notes 51860c6bb). About 100 older idle sessions.

## What stands between 3-1 and the live game
- Jump-down gap (lane 1): ENG-DROP-a's shape RULED GO 6:39 PM: one FLOWN table for a single down a drop over 20 px, read by the
  builder's gap check and the judge; gapFor's value untouched; every stage's lock identical. My first bar (credit inside gapFor
  from maxGap) was wrong: it would have moved 1-1 and 1-3 and credited more than he can do on Normal (REPORTED, with flights).
- Speed check (lane 2): R-165.649 was measured at the wrong screen scale; at the check's own measure 3-1's worst is 18 of 32
  (REPORTED). RULED: no resize; 3-1 and 3-1-sky are in limits.json (CHECKED on de0033a02); drawcheck alone still to run.
- The suite on 0721eec5e, shard 1 of 6 (CHECKED in the log): rootBots 356; sporeBots 367-373; towerBeds 377 (draft row, fix
  ruled); w3Sig31t 439; rollGuard 605 ('7 s for a quick player, needs 100' on every sampled 3-1 roll); stageModes 655.
  RULED: let all 6 shards finish; no edits; one table by class OLD-FACT / REAL / UNKNOWN; trace rollGuard and rootBots first.
- THORN BEDS, class REAL (found 7:38 PM ET): on EVERY listed 3-1 layout (600 of 600 beds, REPORTED by READY-31-a's count; the lead
  opened the still `reference/qa-reports/READY-31-a/stills/thornbed-list1-normal-up.jpg` on t-ready-31 54be1b980) the brambles
  sit across a gap with no painted ledge under most of them. w3Thorns.test.ts:121 and :150 are red on 0721eec5e. READY-31-a is
  traced it (REPORTED, t-ready-31 8d9744a44): since 4bd21a48a (11-30) made 3-1's own thorn gaps hurt, a gap with a stone bank on
  ONE side takes pipeline.ts:3128-3146's walled-hollow branch and gets no ledges; 3-1's beds have floated since they were first
  laid. Nothing edited. Must be fixed before 3-1 ships, by either route.
- darkHarness's 12 pinned roll hashes: RULED removed (a snapshot of a left-behind base; the lock owns roll movement), only if every
  test that plays the toy is green first.
- Then: one release session merges lanes 1 and 2, rebuilds 3-1's layouts once, runs the full set. The lead plays it. Matt pushes.
- In the candidate already: the cave entrance at 3-1's start as a data row (CHECKED: stills, lock part diff 101/102 unchanged),
  What's New 'Down into the dark'; the world scope 'normal-w3' on 519b26859 (REPORTED: the 'flown' miss gone).

## 3-2 on the engine path: what it would still take (READY-32's final report, 7:22 PM; REPORTED, the lead read the report)
0 of 12 layouts clean on either setting. Engine: E1 the empty second root den (growPlan), E2 the pacing tool skips a root creep,
E3 a hurting thing in the teach stretch 6 of 16, E4 Easy lays Normal's 8 ocelots. Kit: A the dark shelves strand him, B a climb
with no floor (also bites 3-3, 3-6..3-9), D1 the new climbs miss the teach, D2 the dark empty stretch, D3 the root's look.
Registration: speed check, layout list, flown scope, and the ocelot's art not preloaded. The kit base 498acd501 is itself not
green: about 20 test files red, nearly all 3-1's tests since it was listed. 2.5 helper hours to find this, nothing fixed.
THIS IS THE ENGINE SIDE OF THE COMPARISON for the clocked direct 3-2.

## Next (in order)
1. 3-1 to the live game (above).
2. Friday: every remaining World 3 level through the readiness checks; one list of every missing piece for the world.
3. The engine line (Fable, high) clears that list; World 3 is then READY and frozen.
4. A tool that refuses to start a level whose world is not READY (RULES rule 2).
5. The first clocked level; hours and dollars to Matt.
6. After 0.10.6: take the process checks that guard the old paperwork (roadmapcheck, timecheck) out of CI; move the retired
   files into `reference/archive/`; land this page, RULES.md and the cards on every working line.

## Held, not landed
The wall band trim d581d2576 (breaks listed 3-1 seeds 4 and 7); the intro rise work cca4cf441 (9 false Easy refusals).
4-2's pillar strip and 10-1's post (named for those worlds' own passes).

## The lead's own misses (12-03)
Typed a time before reading the clock (fixed next commit). Three commits outside the commit script. A brief that named a branch
that already existed (corrected by message in two minutes; now: check the name is free before starting a helper).
Showed Matt the 11-27 measure as if it were the total. Tonight: typed times a few minutes ahead of the clock in this page and in
commit titles (page fixed; from now every time on this page comes from `date` and commit titles carry no time).
