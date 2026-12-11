# DIRECT-37: 3-7 "The Hidden Door", the whole level as data

**Start 12:22 PM ET (read and plan; plan sent 12:27). GO 12:46 PM. Frozen level head e4f3903d7 at 2:41 PM: 115 MINUTES against my 2 h.
Then 3 every-stage checks met in rows/tests (0bdbd93f6, 2:53), the logs and this report: report 2:56 PM ET.** Cost: get_session read
cost_usd $2.20 at 1:5x PM (its own figure; the lead's ledger has the real one). Opus 5.5, high. Final head: the commit that adds this report, on 0bdbd93f6 (its hash in my message to the lead).
Base: t-eng-37b 5eb99d669 + ENG-37A 4cbd04c4a (two engine-row both-add conflicts, ruled keep-both) + 3-6 release 5d5c2a2e8 + ENG-37B
4c58a1f40 + ENG-37C 4bd4b3bd8 and its accepted final 46184cb72. Every claim is CHECKED by me on the head its log names, unless REPORTED.

## What was laid (direct/level37.ts, its registry line, directLevel37.test.ts, the text rows)
A loop round the hub, ~15,000 px of path. West to east: the Thread Stair (dark ledges 1350/1100, dark threads, glints) and the nook (600, a
heart) at x 100-1100; the first dark thread (island 1100-1500); the Root Crawl (six islands, seven required roots over soft water); the
hub, spawn 8650 in front of the big knot (two awake glowworms over it); the Sleeping Hall to the chasm (10400-10780, soft water); the far
ledge (1300) with the mouth at its lip (10950, an awake glowworm over it); the tunnel to 12800 (the waking line on its first 1,000 px); the
river picture from the tunnel's end (middle 13600); the exit 15600. The roof (850) from the stair's top east: a walk over the crawl
(ditches), root R1 over the hub (200 px in over the roof), the middle ledge (9300-10000), root R2 over the Hall's end, the east ledge over
the chasm, a dark thread down to the far ledge. Two let-down roots, both down on any catch of R1 (ENG-37C): the hub's (roll 7924, knot
7932) and the middle ledge's (roll 10024, knot on R1 at 9400): a missed roof catch is one climb. 12 flags in met order. Hum (11150, 1230),
reach 4500. Six places with the brief's words (the dead end's "Through the big hall", the lead's fix). Text rows: stagePlan, stageClue,
way.3-7, the wayside list comment, pokeyJournal 3-7 (the lead's ruling), stageSheets 3-7 + W3_CAP_STAGES, the old 3-7's fixed paintcheck id
off paintcheck.known.json.

## Counts (copied from the logs in logs/ beside this report; each log names its head)
- tsc 0; registrycheck 3-7 "a hand-made level, its sheets registered" (final-registry.txt, and after 0bdbd93f6); validateStage 3-7 []
  both settings and directLevel37.test.ts 12/12 (test37-final.txt, e4f3903d7).
- Focused every-stage and text tests (focused-final.txt, e4f3903d7): 85/88; the 3 reds were mine, met in 0bdbd93f6 (focused-fix.txt 26/26):
  stageSheets "3-7 lists more than it draws: w3-caps" (row fixed); wayside.test held the OLD 3-7 line /bell/ (now /humming/); stagePlanGoals
  UI-22 floor "named >= 5" counted 3-7, which names no count now (floor 4, said in its comment: the lead may overrule).
- castBots 3-7 seeds 1-40 both settings (bots-final.txt, 4503b8e80; e4f3903d7 differs by say.river2's x only, the lead's ruling): every run
  to the exit, none under 2:00. kid N 35/40 med 156.4 (min 152.2) / kid E 40/40 med 155.4 / adult N 40/40 med 152.3 (min 150.9) / adult E
  40/40 med 152.8 / child N 37/40 med 282.6 / child E 33/40 med 226.7 / middle N 37/40 med 180.1 / middle E 37/40 med 175.2 / expert N 39/40
  med 165.2. 0 strands. 22 rescues of 360, named (bots-final-rescues.txt): 20 a missed R2 catch into the Hall (castBots' route holds no
  let-down root), 2 kid N set down 3x on crawl roots.
- The R2-miss recovery, proven for a player (directLevel37.test.ts, both settings): level check with both roots down, a Hall spawn reaches
  every flag and the exit; with the crawl's roots cut, still the exit, only up the let-down roots (rolled: not reached); real engine: from
  the Hall at the second root's foot he climbs it, steps onto the middle ledge, takes flag 9.
- Wanderer (ENG-37B's, on 3-7: wanderer-3-7.txt): 8/8 heard rung 1 then rung 2 toward the dead end, both settings.
- Hum gains (hum-gains.txt): spawn N 0.146 / E 0.196; on R1 over the hub N 0.115 / E 0.155; mouth N 0.687 / E 0.927; nook 0.
- seedlist: 3-7 is not a listed stage (one hand-made layout): "no listed stage", as 3-6.
- paintcheck 3-7 --known PASS, 0 known ids seen (final-paintcheck.txt); its old id off the list; knowncheck PASS.
- The lock vs my merged base 3c7d36349 (lock-check-final.txt, e4f3903d7): "lock: 101/102 stages unchanged", only 3-7 moved (intended),
  EXIT 0 (0bdbd93f6 after it changes no build: a sheet row and tests).
- drawcheck 3-7 alone, port and land: PASS (drawcheck-3-7-final.txt, 4503b8e80; notes only, shrunkOver2_5x <= 3, fails over 32). Toys
  3-85 + 3-86 on the merged base: PASS both ways (drawcheck-toys.txt).
- Lines trace, 4 runs (trace/, e4f3903d7, frozen worktree: adult N upright fresh + lessons off, kid E sideways fresh + lessons off): in
  every run ok: start (at the spawn), first thread (west, lag 467-484), big knot (roof, 12-81), over the dead end (roof, 61-85), river 1
  (260-363), river 2 (481-564). MISSING in every run, both ruled: the dead-end pair (these bots go west first and never enter the Hall; the
  page probe deadend.txt, e4f3903d7's twin 4503b8e80, saw "Dead end. Lovely." then "The humming's coming..." in order at x 10361, upright
  and sideways, both settings, no page errors) and Pokey's line (it plays at the shrine in the exit's line wait, the lead's ruling).
  "Too dark? Stand still..." and "So dark. Follow the fireflies.": 0 times in all 4.
- Unit suite (units.txt, on 9e5c8fdf7, the first laid version, started 12:58 PM): still running at 2:56 PM: 2,918 tests read, every red read: flowerReach (a
  petal at x 10600 on that first version; green on the final: flowerReach-2ad6df1a2.txt, focused-final.txt) and R-165.312 (marked TODO).
  Its w3Puzzles, wayside, stagePlanGoals and stageSheets reds were found and met by the focused run (above). Its whole count is the
  release's full run; I did not wait for it.

## Stills (stills/, upright 390x844 and sideways 844x390 at 2x, e4f3903d7; each shot's line in logs/stills.txt)
01a hub + knot + start line, 01b hub knot, 02a dead-end line, 02b dead end with the mouth across, 03 root crawl, 04a first thread's glints,
04b first thread in Dot's light + her line, 05 thread stair, 06a fork, 06b nook heart, 07a roof walk, 07b roof lip, rolled root, 07c the root
letting down, 07d over the hub + the knot line, 08a over the dead end + her line, 08b east ledge + thread down, 08c the far side of the dead
end, 09a the mouth, 09b/09c the tunnel waking/awake, 09d river line, 09e her second river card, 10 the card. stills-deadend/: the probe.

## Rough, plainly
- The Hall has NO sleeping vines (no scenery-only thorn row exists; the lead's ruling): it reads as a plain wide hall.
- UPRIGHT, the mouth is not on screen from the Hall's end (the view is ~440 world px wide; the mouth ~670 px across). Sideways it is (02b).
- Pokey's last line shows at the shrine in the exit's line wait, not before it (ruled). Upright, her second river card plays just past the
  river picture's end (09e), over plain cave.
- "So dark. Follow the fireflies." (dotTips.ts:210, the plain dark-zone line; the lamp hushes only the sleeping-light kind, :240) shows in
  stills 05 and 06b, where the stills harness stands him straight into the stair's dark band; never in a trace. An engine question.
- Upright, under the far ledge the lower half of the screen is plain dark earth (08c, 09a-c).
- Walking off the roof's east lip before catching R1 drops him to the hub with both roots rolled (the west loop again); a catch from the
  ledge cannot miss that way (R1 hangs 200 px in over the ledge).

## Found (not mine)
- castBots' route never holds a let-down root (traced at the start, rolled): the cause of the 20 R2-miss rescues (the lead filed it).
- castBots' route goes down from a thin ledge wherever a floor starts under it, not at its lip (bots paced the east ledge: r3, r4).
- The P2 let-down could not let down on a catch at a root joined 44 px over its lip (found 1:0x PM; ENG-37C fixed it and the join rule).

## Tests replaced (each named)
- w3Puzzles.test.ts "3-7 in play: beside the right fern nothing says so..." (the old relic hunt through the loader) -> "3-7 in play is the
  hidden door" (the direct level, no puzzle room, no relic, one river door). Its other 3-7 rows build the OLD 3-7 (buildProtoStage), pass.
- wayside.test.ts's 3-7 assertion /bell/ -> /humming/ (the brief's new way.3-7).
- stagePlanGoals.test.ts UI-22's floor 5 -> 4 (3-7 no longer names a count).
- directLevel37.test.ts's bots case allows a rescue only for the named R2 miss (the lead's 1:40 ruling, the recovery proven above).

## Learned
- Run stills and page traces from a FROZEN worktree of the head: vite reloads the page on any edit, and my first trace was void.
- Read the message queue after every step: a ruling waited 11 minutes. Take every time from date: I typed one once.
- On a loop, check each root's end against the level check's join and each knot against the catch side before the bots.
- Lay a line pair where Dot's queue shows each card (a card stays ~5.7 s, ~1,150-1,300 px at a walk), not 3-6's spacing.
- Run the every-stage text and sheet tests (stageSheets, wayside, stagePlanGoals) right after the text rows, not at the end.
- Rule proposals for level.md: (1) a river/backdrop picture starts where the tunnel wall ends (its hard edge hidden); (2) a direct level's
  last two cards are laid >= 1,150 px apart and the exit >= 1 card past the last; (3) the stills and traces run from a frozen worktree.

## fix (12-11, after the release check: the roof walk's ditches)
**Un-archived 3:30 PM ET (the lead's brief direct37-fix.txt). The cut ee0fbf787 (3:46 PM); then the flags and the river's edge (REL-1211's
CI reds and the lead's look, 5:00-5:27 PM), then the tunnel 400 longer (stageQuality), level code aaf11ca77. Final: the commit adding this section (no [skip ci]), 6:02 PM ET. From
un-archive 3:30 PM: about 2 h 35 min (budget 1 h 15, hard stop was 5:27 PM; the lead extended for REL-1211's reds).**
- THE FAULT (the lead's, CHECKED in RealPlay on 09c55760f): the roof walk's six ditches were 40 deep in a 40-thin shelf, so in a ditch his
  feet sat at the next shelf's bottom, and walking on with no jump took him out UNDER the shelf, ~750 px down to the crawl, both settings
  (castBots kid N s36 'fell back 3x' x7476, kid N s7 310 s). My probe on 09c55760f: 24/24 fall (fix/walk37-before.txt).
- TRIED FIRST (the brief): the shelves 80 deep (da068cfb6). It played (24/24 held in the ditch, one hop out: fix/walk37.txt), but the painter
  draws a ledge 50+ deep as GROUND and the ditch then read as a dark shaft to the crawl (fix/stills-80deep-rejected/ vs
  stills-before-09c55760f/). 48 and 49 deep still fell 24/24. I stopped and reported: the painter's slab line and the engine's wall line
  are the same 50 px, so a ditch in a thin shelf is never safe in this engine.
- THE LEAD'S RULING (C): CUT THE SIX DITCHES. The roof walk is one plain 40-thin dark shelf 524-7900 at 850 (ee0fbf787; level37.ts only:
  X.ditches, DITCH and the ROOF_DEEP try gone; nothing else moved). The lead names the cut to Matt.
- Proof on ee0fbf787: roof walk probe east and west, no jump, both settings: feet 850..850, 0 frames off (fix/walk37-roof.txt). tsc 0;
  registrycheck 3-7 PASS; directLevel37 12/12 with validateStage [] both (fix/checks-cut.txt). castBots 40 all bots both (fix/bots-cut.txt):
  every run to the exit, none under 2:00; medians kid 153.7/153.3 (min 150.8), adult 149.9/150.3 (min 148.6), child 295.0/225.1, middle
  178.1/174.8, expert 163.2 (min 155.9); 15 rescues = 13 R2 miss + kid N s35 x5122 + kid N s36 x6022 (crawl roots; s36's roof fall gone,
  s7 no longer slow). Nothing new at the stair's top. Stills: fix/stills-cut/ (the roof walk close and from the crawl, both ways): a plain
  slab shelf. The 4 traces (fix/trace-cut/): in every run the start, first thread, big knot, over the dead end and both river
  cards ok; the dead-end pair (west-first bots) and Pokey's (the shrine) as ruled before; Too-dark and So-dark 0. The lock vs 09c55760f
  (fix/lock-check-cut.txt): "lock: 101/102 stages unchanged", 3-7 only (platforms, glints: the cut), EXIT 0.
- ENG-SLOT d465c3eb7 merged (a982a3928): tsc 0, validateStage 3-7 [] both, walkUnderSlot + directLevel37 19/19; the rule RED on
  09c55760f's level ("walk-under slot at x=7240", fix/eng-slot-red-on-09c55760f.txt). t-eng-tests FINAL 2c04f866c merged (9a0c03c87);
  thread.test's LAYS map holds 3-7: threads, no fuse, no eye pair.
- THE FLAG RULE IN MET ORDER (REL-1211's levels.test read, the lead 5:00 PM): three gaps were over (3350->800, 6400->9540, the last 3300
  from the exit). Flags added: 2500 on the 2400-2600 island (between the roots' cap pillars, its Easy heart 50 past it; at 2450 the flag
  hid behind a pillar), 7300 on the roof (at 7700 it hid behind R1's cap pillar), and one in the river room. FOUND (engine, the lead's
  list): a flag INSIDE the river door's picture is in the stage and reached but NOT DRAWN, the picture paints over it (13900:
  fix/stills-flags-rejected/). directLevel37.test holds the met-order gaps (each < 2300 from the spawn, the last < 2000 to the exit).
- THE RIVER'S RIGHT EDGE (the lead's look, 5:21 PM: a hard picture edge on screen for the whole walk to the exit): the world now ENDS at the
  picture's right edge (width 14400, the far floor to it, the exit 14280 inside it); the river-room flag is then not needed (12300 is 1980
  from the exit); the river cards at 12500 / 13850, Pokey's at 14150 (the shrine, as ruled); a petal row past the edge gone. Stills
  fix/stills-end/ (both ways): no hard picture edge; the shrine draws over the picture; at the very end only the far floor's rock lip.
- THE TYPICAL-PLAYER FLOOR (stageQuality.test, every stage >= 125 s): the world end left 3-7 at 124 s; the tunnel runs 400 px longer
  (13200), the river picture, the world end (14800) and the exit (14680) with it; the last flag 12700 (1980 from the exit); river cards
  12900 / 14250, Pokey's 14550.
- FINAL PROOF on aaf11ca77 (fix/*-final*): tsc 0; registrycheck 3-7 PASS; validateStage 3-7 [] both; levels + stageQuality + thread +
  directLevel37 + walkUnderSlot 77/77 (fix/tests-final.txt). castBots 40 all bots both (fix/bots-final.txt): every run to the exit, none under
  2:00 (min 145.3); medians kid 150.4/149.9, adult 146.6/147.0, child 283.6/218.1, middle 173.3/170.2, expert 158.8; 15 rescues = 13 R2
  miss + kid N s35 x5122 + kid N s36 x6022. The 4 traces (fix/trace-final/): start, first thread, big knot, over the dead end, river 1
  (lag 189-284) and river 2 (396-399) ok; the dead-end pair (west-first bots; the page probe saw it) and Pokey's (the shrine) as ruled;
  Too-dark and So-dark 0. The lock vs 09c55760f (fix/lock-check-final.txt): 101/102 unchanged, only 3-7, EXIT 0. Stills
  (fix/stills-final/, both ways): the island flag between the pillars, the roof flag, the river room's middle, by the shrine and at the
  world's edge (no hard picture edge), the card.
- Learned: a long level's last room needs its picture to reach the world's end (or a wall over its edge); a flag inside a backdrop's span
  must be checked in a still (it can be painted over); and the met-order flag rule is checked in the level's own test from day one.
