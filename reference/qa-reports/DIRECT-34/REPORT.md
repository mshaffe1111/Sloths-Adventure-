# DIRECT-34: 3-4 "The Humming Glowworms", the whole level as data (report)

**Start 3:31 PM ET, end 5:26 PM ET (12-09): 1.9 h against the 2-hour target** (hard stop 4 h; the lead's revised target "done by ~6:15 PM").
Cost: get_session for this session returns no cost or usage figure (CHECKED 4:20 PM): **not reported here**; it is in the lead's tally.
Branch t-direct-34 from c5d66fd1a (ENG-34Z's frozen head). **Code head 6cac4fcd.** The commit after it is this report.
Every claim is CHECKED by me (DIRECT-34) on 6cac4fcd unless it says otherwise. Logs: `logs/`, stills: `stills/` (2x), probes: `probes/`.

## What it is (src/game/direct/level34.ts, its line in direct/registry.ts, directLevel34.test.ts, the text rows)
- Size and tempo: 22,850 px wide. HUM_TEMPO, a bar of three: 0.95 s a beat on Normal, 1.10 s on Easy.
- The tune: six listening ledges and 19 notes. The tune is played, never named.
- Heights (the lead's ruling B, 4:07 PM):
  - every water stretch is on the grotto floor, L0 2700;
  - UP 1 is phrase 2's knotted climb to the drips' shelf (2410);
  - two short steps lead down to the water floor before phrase 3 (the lead allowed this);
  - UP 2 and UP 3 come after phrase 4, up to the top line (2120);
  - DOWN once: the 580 px fall home in front of the grotto.

| beat | x | what |
|---|---|---|
| 1 the hum | 0-1400 | three lone hum threads (touched, crept past, too high); Dot "Ooh. They hum when you bump them." |
| 2 ledge 'creep' | 1580-1700 | Dot "Stand still. They'll show you the tune."; the score lights; her wings count in |
| 3 phrase 1, the creep | 1700-5200 | a root over a soft pool; notes on 3, 4, 5 (rising), the held note on 7; a plain flag at 3700, past its reach |
| 4 lit caps | 5200-7400 | Dot "Lit ones hold. Dim ones don't."; two caps over a moss dip, a flag at 5900, three caps over soft water |
| 5 'answer', then 'climb' | 7400-9800 | a second creep (its own ledge and score: the lead's length ruling); the knotted climb: grab on 0, knots on 1, 2, rest, 4 (UP 1) |
| 6 drips | 9800-11200 | Dot "Drips! Wait for the plop, then go."; taught on dry rock (a knock), then under a lip; each drip under a stone roof, lit by a glowworm |
| 7 breather | 11200-11300 | a heart, a pool of glow, two steps down to the water floor |
| 8 ledge 'swing' | 11300-15850 | the walked count on 0 and 2; past its reach the still pool (a long creep under lone humming threads), then THE ONE CHAIN over soft water |
| 9 ledge 'together' | 15850-20300 | count 0, 2, a rest, then a creep on 7 and 8 over a soft pool; UP 2, UP 3; past its reach the liana over a moss hollow; Normal-only drips in two lanes, roofed |
| 10 the fall home | 20300-22850 | ledge 'home': Pokey "They were humming it the whole time."; the fall past lit threads in front of the grotto; Pokey "I didn't hurry once.", Dot "That was YOU? I thought it was them." 100 px apart, then 1,600 px of quiet floor to the shrine at 22400 |

**Text rows** (Matt's words verbatim, held in directLevel34.test.ts):
- stagePlan.ts: 'The Humming Glowworms' / 'Stand still and listen. Then creep along to the hum.' Its type is now **sprint** (below).
- stageClue.ts: 'The Last Note'.
- pokeyJournal.ts: Matt's line.
- dotLinesData.ts: hint.3-4.climb removed; way.3-4 untouched.

## The lead's rulings, as laid
1. No liana or cap inside a phrase's reach (phraseCheck; putBack is for toys only): each one sits past the reach.
2. Plain flags only at the cap and liana stretches: 3700, 5900, 13400, 15250, 18300. Every other flag is a listening ledge.
3. The lip drip stays inside phrase 2's reach, backed by the drip proof below.
4. Length comes from the level's own beats: the 'answer' creep and a longer phrase 4.
5. Upright framing.
6. Ruling B: every pool on the water floor.

## The counts (each copied from its log, all on 6cac4fcd)
- **tsc**: exit 0 (`logs/tsc.txt`). **generalitycheck**: PASS.
- **directLevel34.test.ts**: 9/9 (`logs/test-directLevel34.txt`).
  - `phrase check normal: 19 notes on their beats from 6 ledges`; Easy the same.
  - `bots to the shrine: 20/20; the quickest 142.9 s`.
  - **The lip-drip proof**: `KEEP THE BEAT and the drips: 80/80 runs reach the shrine with no drip landing on him`; the plant `PLANT (drip read off): 6/20 runs found by a drip`.
- **castBots 3-4, seeds 1-40, both settings** (`logs/castBots-3-4.txt`): every tier PASS 40/40, 0 rescues, 0 strands, hits 0, lives 0.
  - Medians (min): kid 148.5 (142.9) / 147.8 (143.4); adult 143.2 (143.1) / 144.6 (144.4); middle 170.3 / 166.6; expert 158.8 (146.9); child 261.1 / 207.6.
  - **The quick tiers' median is at least 143.2 s (2:23), min 142.9 s**: the lead's bar is 2:20 / 2:10.
- **plainBots on 3-4** (`logs/plain-*.txt`; new and careful, each also with the child's thumb, seeds 1-8, both settings): 64/64 reach the exit, 0 strands (still spans), 0 rescues.
  - Per-run medians: lives 0, hits 0, drip knocks 0. Splashes per run, median: new 6-9, careful 1-5.
  - The careful player (who stands to read each score) never strands.
  - Worst phrase: the careful child on Easy, 'together', set back 7 of 15 tries (47%, under the 50% loop line), longest run 3. That is listed for the help ladder.
- **The lock vs c5d66fd1a** (`logs/lock-vs-c5d66fd1a.txt`): `lock: 101/102 stages unchanged`, 3-4 intended, EXIT 0. **Only 3-4 moved.**
- **drawcheck, 3-4 alone** (`logs/drawcheck-3-4.txt`): `✓ 3-4 port`, `✓ 3-4 land`, PASS.
- **Upright framing** (`logs/shoot34.txt`, the real page): 16/16 IN VIEW.
  - Upright at 390x844, from every ledge's middle (and the creep ledges' lip): its phrase's first thread is on screen at x 214-346.
  - Sideways at 844x390: the same, 8/8.
- **The lines trace** (ENG-34L's probe, copied in shoot34.mjs): all seven lines are said once, and each bubble is wholly on screen every frame, both shapes. Dot is on screen with her lines; the frames are in the log.
- **Other tests my change reaches**, 20 files (`logs/test-touched.txt`): 297/298. The one red is the known red owned by ENG-GROW (below).

## Stills (stills/, 2x, each upright and sideways)
- Beats: 01-hum-bump, 01-hum-thread, 02-ledge-line, 03-creep-mid, 04-caps-line, 04-caps-dip, 04-caps-water, 06-drips-line, 06-drip-taught-0..2, 06-drip-lip-0..2, 07-breather, 08-chain, 08-chain-swing, 09-floor-swing, 10-top-line, 10-fall-a, 10-fall-b, 10-fall-land, 10-exit-hurry, 10-exit-them-card, 10-exit-them, 10-replay-a, 10-replay-b, 10-card.
- Ledges (score lit, the framing proof): ledge-creep(-lip), ledge-answer(-lip), ledge-climb, ledge-swing, ledge-together, ledge-home.
- **Every pool, upright, with its WATER SURFACE in frame** (the lead's 4:55 PM ask, answered on 6cac4fcd; his look was at b87e0333,
  before the shine over the pools went in). Sheet: `stills/pools-water-surface-upright-sheet.png`, the lower half of each:
  - pool-creep (hanging mid-root);
  - pool-caps (on the first cap);
  - pool-answer (hanging);
  - pool-still (hanging);
  - 08-chain (on the bank before the first liana);
  - pool-together (hanging);
  - ledge-answer-lip and ledge-creep-lip (on the lip).
  In every one the water surface (waterY 2756, its speckled top edge) is IN FRAME, about 60-140 css px under his feet, with the floor's
  edge beside it. **But it is dim**: a faint dotted line on dark blue. Lighting the water's surface is the engine's (sent to the lead, a
  line and this sheet). The pools are not too deep for their ledges: each bank is the grotto floor, 56 px over the water.
- **Sprint**: the HUD's progress bar runs left to right with his x in every still. On 'ascent' the engine gave 3-4 a climb's progress, checkpoints and exit clamp (engine.ts 2268, 2532, 3219-3235); now the flags are plain checkpoints by x. The card reads "Stage 3-4 · The Humming Glowworms", with the find "The Last Note".

## Found and fixed in my data on the way (each one found by a check)
- **The caps' moss dip was under the drown line**: floor 2790, drown at waterY + 20. The plain child bot drowned there on Easy in 5 of 16 runs. Raised to 2760.
- **Upright framing**: 'creep' and 'answer' had their first thread off screen (x 453 and 497 of 390). The ledges are now 120 px wide and each first note is 198 px past the lip.
- **levelCheck**:
  - each root now ends ROPE_OVERLAP over each bank;
  - the petals were over the lengthened pool, so they moved onto the root;
  - the dark gaps needed light;
  - the caps had to sit over waterY - 20, so the water line is 6 px lower.
- **The plan type was 'ascent'**, left from the old sinkhole. The time model read it as "typical 1 s", and the engine treated the level as a climb. It is now 'sprint', as 3-1 is.
- **Pools on higher floors read as black pits upright** (the stage has one water line). Ruling B moved them all to L0.
- **The kid missed phrase 4's root 3 times running** from a lip he ran to (castBots kid normal, seeds 8 and 27; traced with probes/trace34.ts). The pool now starts just past the count, and the root is at Easy's 170 px on both settings.
- **Dot's exit line queued behind Pokey's card** and came up under the replay. The pair is now laid as in 3-3: 100 px apart, then 1,600 px of quiet floor. The cascade's lowest thread no longer hangs into the stone.
- **The drips and lianas could not be seen in the dark.** A glowworm is now awake over each drip column and each liana.

## Rough, said plainly (Polish check)
- The grotto is very dark between its glows. That is the World 3 dark zones' look, but much of the floor reads near-black upright (04-caps-dip, 07-breather).
- Dot often waits low by the climb's thread, partly over the rock at the bottom of the frame (06-drip-*). Her place is dotLight's choice, not mine.
- Dot's exit line still runs into the replay on a slow read (10-replay-a), and she is on screen for 738 of its 1,088 frames.
- On the chain the bank between the still pool and the first liana is only 100 px wide, so it reads as a narrow post (08-chain).
- The time is 2:23 quick, not ~2:40: the lead's floor of 2:20 is met with 3 s to spare.

## For the lead (not mine)
- **KNOWN RED, owned by ENG-GROW (t-eng-grow; the lead's ruling 4:21 PM): stageQuality.test.ts:100 "stages grow"**, missed by 0.2 s.
  World 3's typical median goes from 173.0 s (base) to 180.5 s with 3-4's ruled length. World 4's is 174.3 s, 6.2 s shorter; the line is 6 s.
  The lead's why: the old builder's own World 3 stages already run longer than its World 4. The GROWTH lines from `logs/test-touched.txt`:
  - `GROWTH World 2 -> 3 (gen2 8g+1o -> old 1g+8o): whole 223.7 -> 180.5; gen2 225.4 (8) -> 169.7 (1); old 164.8 (1) -> 181.1 (8)`
  - `GROWTH World 3 -> 4 (old 1g+8o -> old 0g+9o): whole 180.5 -> 174.3 JUDGED; gen2 169.7 (1) -> NaN (0); old 181.1 (8) -> 174.3 (9); line: at most 6 s shorter`
  - `GROWTH World 4 -> 5 (old 0g+9o -> old 2g+7o): whole 174.3 -> 187.5 JUDGED`
  - Base (c5d66fd1a): `GROWTH World 3 -> 4 ... whole 173.0 -> 174.3 JUDGED`.
- Water per pool at its own surface: engine follow-up, on your list.
- The careful child, Easy, 'together': 47% set-backs, a run of 3. For the help ladder.
- The old sinkhole builder (w3Sections.ts buildSinkhole and protoStage.ts's grotto path) can no longer be reached for 3-4. It is the engine line's to delete.

## Learned (what would have made it faster)
1. **Run levelCheck (levels.test's validator) and stageQuality before the first castBots.**
   - Each fault it found took about 5 minutes: root ends, petals over water, lights over gaps, caps under the waterline, and the 'ascent' type.
   - Each cost a full re-run of bots and stills.
   - A level card line: "lay it, then levels.test + stageQuality, then the bots".
2. **The stage has one water line.** Proposed rule: water only on the floor at waterY - 50, and pools never on a raised floor. Ruling B would have been the first layout, not a 45-minute rework.
3. **Never edit src/ while the still probe runs.** Vite reloads the page mid-run. That lost one still run.
4. **The plan should list the checks that stand between the brief and the layout**: the phrase reach, the 2,300 px flags, and no way from a root to a climb. All three bent the design; finding them at the plan saved the build.
5. **A still probe that measures** (framing in screen px, the lines trace, an end-of-level stand) found four rough spots no bot sees: the framing, the dark drips, Dot's queued line and the deep pits. Worth making it a shared tool for every direct level.

## Reopened 7:00 PM 12-09 by the lead: petals.test.ts:55 (Matt's 2026-10-30 rule, at most 2 screens without a petal)
Fix (data only, level34.ts, b6e45cbb): petals where his paws already pass:
- along the still pool's, the answer's and phrase 4's roots;
- on the banks between the cap rows and between the two lianas;
- on the floor after the caps;
- before the together and top ledges.
None on a cap, a ledge or in a swing. stageSheets.ts and the test's `open` list are untouched.
Longest petal-free run: 1,900 px of 2,080 (was 5,460 from 12740), on both settings and layouts 1, 2 and none.
CHECKED on b6e45cbb (logs/fix-petals/):
- petals.test.ts: 3/3.
- directLevel34.test.ts: 9/9.
- Every test file that builds every stage (86 files, grep generateAllLevels|generateStage): tests 764, pass 761, fail 3.
  - stageQuality "stages grow": the known red, ENG-GROW's.
  - stageSheets.test.ts:76: 3-4's preload row, fixed by the release in 1bb8f0e12; left alone as ruled.
  - **thread.test.ts:219, MY MISS since the first build**: "no direct level but 3-3 lays a thread". 3-4 lays its hum threads by design.
    The fix is in the test (hold 3-4 to laying its threads, as 3-3 is held), not in data: left for the lead's ruling.
- castBots 3-4, seeds 1-12, both settings: every tier 12/12, lives 0, hits 0.
- The lock vs 0.10.8 (6cfa973e, recorded there; my head recorded and compared, probes/lockdiff.py): 101/102 unchanged, only 3-4 moved.
  (0.10.8 with 3-4 applied on top does not build: it lacks the 3-4 engine pieces, e.g. phraseCheck.ts, so that check is head against the 0.10.8 record.)
- drawcheck 3-4 alone: PASS, port and land.
- Stills, upright: stills/petals-still-pool-root-upright.png, stills/petals-chain-bank-upright.png.

## Reopened 8:41 PM 12-09 by the lead: the ending lost Matt's words on the page (data only, level34.ts; base release-0.10.9 50c78ed41, a fast-forward of f880f81f)
Found by the lead on the page: Dot's guide shows a card about 5.6 s after the last, and he comes down the fall home at about 245 px/s, so
about 1,370 px a card. My three ending lines were laid inside 20390-20900, with the shrine at 22400: "I didn't hurry once." came late, and
Dot's "That was YOU? I thought it was them." was lost, still queued at the shrine.
Fix (08107bf1), same words, same order, same beats:
- Pokey on the top ledge (20390), Pokey on the grotto floor (21900), Dot (23400): 1,500 px apart; the shrine 1,150 px after hers (24550; 3-5's pair).
- The grotto floor laid longer (width 25000).
- A plain flag at 22600: the shrine is under 2,000 px past the last flag (levels.test). directLevel34.test's plain-flag list holds it, and a new assertion holds the spacing.
- Petals along the floor (longest petal-free run still 1,900 px).
- A lit thread high behind each floor line, so Dot waits in light there.
CHECKED on 08107bf1 (logs/fix-ending/):
- **The page** (the lead's pagebot.mjs, `PB_Q='&lessons=off'`, says34.mts spots, trace.py), every line shown, each first card within 600 px:
  - adult Normal upright: BAR PASS; the ending at x20541, x22115, x23626; shrine reached.
  - kid Easy sideways: BAR PASS; x20486, x22155, x23588; shrine, 0 hits, 0 rescues.
  - child Normal sideways: BAR PASS; x20414, x21904, x23404; shrine, 0 hits, 0 rescues.
- directLevel34, petals, levels.test and stageQuality: # tests 51, # pass 51, # fail 0 (on this base the growth line passes: World 3 -> 4 191.2 -> 224.0).
- castBots 3-4, seeds 1-40, both settings: 9/9 lines PASS 40/40, lives 0, hits 0. Quick medians 150.9-156.4 s.
- drawcheck 3-4 alone: ✓ port, ✓ land, PASS.
- Stills (stills/ending-*-upright.png and -sideways.png): the top line, the fall, the two floor lines, the replay.
  The probe steps between line spots faster than a walk, so each still shows the card before the one laid there. The pace is the page bots' measure above.
- The lock vs 50c78ed41 (recorded on a worktree of it and on 08107bf1, compared by probes/lockdiff.py): 101/102 stages unchanged, moved: 3-4 (checkpoints, collectibles, exitTotemX, platforms, proto.beats, proto.hints, size, threads).
