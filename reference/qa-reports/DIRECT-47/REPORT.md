# DIRECT-47 report: 4-7 "Off the Edge", the whole level as data — NOT DONE (waiting on the engine line)

**NEXT STEP (exact):** when the lead names ENG-MOSSBODY's head (session_01FhBbYLSvy7rQeAXh7TqSxR, t-eng-mossbody: the run's body solid,
the bot's fork loop, the vine "fell back down", a flag on a moss run), merge it ONCE into t-direct-47 (one merge commit, every hunk named),
then on that head: tsc; `npx tsx --test src/game/directLevel47.test.ts` (12/12 expected: its one red is the moss flags), levels.test,
w4Runtime; `npx tsx reference/qa-reports/DIRECT-47/reach47.ts`; then `npx tsx tools/inspect/castBots.ts --stage 4-7 --seeds 1-40 --setting
both --par 3 --rows …` (fake, then `--input touch`); the falls draw fix when named, then drawcheck 4-7 alone both ways; the page passes
(trace/: pagebot47.mjs for the lines trace, PB_GAPS=1 frame gaps over the whole width, PB_HEAP=1 heap vs 4-6; a FRESH vite each run, stills
written outside the repo, then copied in); the beat stills retaken (pipe, rock shadow, sideways gorge); the lock vs the fdf87b203 record;
the unit suite on that head. The two tests of the dead old 4-7 builder stay red: the old builder's retirement, the engine line's (the lead, 4:54 PM).

Lane DIRECT-47, branch t-direct-47 from 6fce0a655, fast-forwarded to 99e3ca85d (the lead's (g)). Times Eastern, from `date`.
Started 2:33 PM; plan 2:37 PM; GO 2:41 PM; release FREEZE 2 merged 3:57 PM (af9f5d0d5); t-eng-mossend merged 4:07 PM (bca8adf8a); the
lead's split plan and ruling A laid 4:45 PM (90d2510df); this report 4:55 PM. **2 h 22 m, over the 2 h budget** (hard stop 6:41 PM).
Cost: get_session shows $2.96 (REPORTED; it may lag).

## Head and what is laid
Head c0807cfe8 (+ this report). src/game/direct/level47.ts is a chain: each beat starts where the one before it ends (Marks: every place
by name, read by the tests, the stills and the probes). Width 49,950 (the lead's cap 50,000), height 8,640, 31 flags (20 on floors, 11 on
the moss: ruling A), 52 petals, hearts 1 Normal / 31 Easy (one by every flag on Easy).
| # | Beat | What he does |
|---|---|---|
| 1 | the top | a spur; 4-1's gorge under it: its face behind, the white 150 px down (seen upright and sideways) |
| 2 | the first slide | 7° onto level moss: can't stop, the surprised face; comes to rest; Dot's moss line there |
| 3 | long slopes | three slopes into dips, nothing pressed; lip A |
| 4 | the lips | lip A throws him onto a ledge under it (safe); lip B over 550 (Easy 450): only the leaf; a miss lands on its catch, a vine up the far wall |
| 4b | the leaf gap (turn) | after a dip, 680 (Easy 490), nothing under it: a miss costs a life |
| 5 | two roads | Dot's roads line on the calm flat; 4-40's fork: jump at the lip for the high shelf (3 petals); no jump rides on |
| 6 | the rest pool | a flag, a heart, a fall behind, the panel 'slide.rest' |
| 6b | the high road by leaf (turn) | the fork again: its shelf only with Jump held from just before the lip (proved in the engine); its run-out is the calm flat with Dot's rock line |
| 7 | rocks and spray | 4-41's two rocks, a flagged flat between them; the calm flat where the bar's half (the wayside line) falls; 4-42's lip beside the side fall, the spray lifts the leaf to the high ledge |
| 7b | rocks into a lip, the climb (turn) | a rock, lip D throws him onto a catch 600 down, a vine 1,300 up (1,800 stranded the bots 220 px under its top) |
| 7c | the leaf chain (turn) | a lip over a wide drop, a spray in it lifts the leaf, the ledge past it |
| 7d | back up the mountain (turn) | two vines of 1,300 with a ledge between (the lead's split) |
| 8 | the long one + the pipe (turn) | the longest slide past a tall fall; its lip throws him onto a run that dips into mossPipe's U; the U's lip throws him out |
| 8b | three rocks, the last climb (turn) | a rock, a flagged flat, two rocks 300 apart into lip E; a catch 600 down, a vine 1,300 up |
| 9 | the last lip | the closing slide onto the last floor (the one stop); the shrine at the sheer edge; the sail into the white; no words |

## The words (directLevel47.test holds each verbatim)
- dotLinesData.ts say.4-7.moss / .roads / .rock / .warm, one row each, teach (warm: the lead's words 4:54 PM, "Warm air off the falls! Open your leaf and ride it up.", on the flat between the first two rocks, no height band) (no kit line existed for any: checked slideRocks.ts, mossPiece.ts,
  mossReach.ts, edgeExitPiece.ts; W4Host.tip serves only 4-1's clock rocks). The kit's own warn line MOSS_SETBACK_LINE exists, not laid.
- storyStage.ts 'slide.rest' (Dot, then Pokey) on plate 'w4-day'; stagePlan.ts row 7 S('sprint', 'Off the Edge', …), travel 'down' dropped;
  pokeyJournal.ts '4-7' replaced. Kept: stageClue 'Soft Landing'; way.4-7 (Petal, 'half'): fires on the calm flat after the first rocks.
- None of the old 4-7's hint rows is laid (proto.hints is the three, pinned).
- Said but not laid by me: "Flick up a little before the edge." (x ~40,650, after the bots' deaths at lip E): the engine's help after falls.

## The proof table (logs in logs/ unless named)
| Bar item | Counts line | Log |
|---|---|---|
| tsc | EXIT 0 at every merge and at c0807cfe8 | inline |
| directLevel47.test | 11/12 at 90d2510df; the red: the level check on the 11 moss flags ("checkpoint at x=… is not on a reachable platform"), waiting on ENG-MOSSBODY | directLevel47.txt |
| layDirect's checks, both settings | clean (mossFaults, lipFaults (two roads), slideRockFaults, sprayFaults, edgeExit, panelFaults: layDirect throws on any) | build probe |
| validateStage, both | only the 11 moss-flag errors; other errors [] | inline |
| pickupCheck, both | [] (52 petals) | reach47-*.txt |
| realReach 4-7 at bca8adf8a, both | exit true, missed 0, traps none, dieOnly 0 (before the flags on the moss) | reach47-bca8adf8a.txt |
| piece tests, one process each (99e3/6fce base) | mossSlide 24/24, mossCam 4/4, mossEdge 6/6, mossPipe 4/4, mossRoads 7/7, mossRocks 7/7, mossSpray 4/4, slideBots.test 11/11, mossArt 7/7 | pieces/, named47/ |
| the lock, 16 layouts | bca8adf8a vs the fdf87b203 record: 101/102 unchanged, ONLY 4-7; earlier 7ee43a954 vs the 99e3ca85d record: 101/102, only 4-7 | lock-check-*.txt |
| paintcheck 4-7 (bca8adf8a) | PASS, 32 builds | paintcheck-47-af9f5d0d5.txt |
| registrycheck, knowncheck | registrycheck 4-7: a hand-made level, its sheets registered; knowncheck PASS | registrycheck.txt, knowncheck.txt |
| coveragecheck | FAIL (1) "beat:eaglet nests": the SAME on base 99e3ca85d (inherited) | coveragecheck*.txt |
| castBots 4-7 1-40 both, fake (bca8adf8a, before the plan) | **2/360**: the fork-shelf loop (bot) on ~every run; the fall through a run's rock at lips D/E (engine). Re-run waits on ENG-MOSSBODY | castbots/ |
| castBots 4-7 1-40 both, fake, 78969cc65 (release + mossend + mossbody 1-3, the vines 1,300) | **359/360, none under 2:00**; kid N median 137.7 s (min 137.0), E 155.0; adult N 159.7 / E 166.2; middle 180.7 / 186.1; expert N 170.3; child E 40/40, N 39/40 (s17: caught lip E's vine from the air, jumped left off it near its top, 8 fall-backs: the bot's) | castbots/castbots-fake-78969cc65.txt, trace-child-normal-s17-*.txt |
| … on a86b45133 (vines 1,800) | 260/360: every miss on the 1,800 vines ('no way on' 220 px under the top) -> the vines 1,300 | castbots/castbots-fake-a86b45133.txt |
| slideBots on 4-7 (its own tool runs only toys47.ts; its pass read off the castBots rows: no rescue, no heart, no life) | 347/360 (13 runs one 'other' hit each, middle Easy 9) | castbots/rows-fake-78969cc65.jsonl |
| realReach 4-7, a86b45133, both | exit true, missed 0, traps none, dieOnly 0; pickupCheck [] | reach47-a86b45133.txt |
| 4-7-naming test files (38) | 33 green; towerBots, stageModes and stageQuality ('the lane check': the first old-generator stage with a fork, any world; 25/25, it passes on fdf87b203 and failed on mine) re-found by property; reds: levels.test + w4Runtime flags (the moss-flag piece), w4Runtime warm-air teach (green once the lead's line was laid), w4Runtime 'warm air (4-7) … lost in the mist' and w4LongDrop.test's real-engine test: the old builder's retirement, the engine line's (the lead, 4:54 PM) | named47/, named47b/ |
| unit suite, first run (ea0330058, the first layout) | reds read: artUse nestEmpty, climbTime 4-5, directLevel32 (all the same on base 99e3ca85d: base-*.txt), flowerReach 12 moss rows (fixed by mossend: 5/5 at bca8adf8a), towerBots 4-7 (re-found) | suite run in scratch |
| NOT RUN YET | castBots --input touch, the moss-flag respawn (job 4), drawcheck 4-7, frame gaps, heap vs 4-6, the lines trace, seedlist, the suite on the final head | — |

## Stills (stills-bca8adf8a/, 390x844 and 844x390 at 2x, the adult page bot, sheets included)
Looked at every one. Reads: the spur over the gorge, the surprised slide, Dot's cards, lip B over its catch and vine, both forks, the panel,
the spray beside its fall, the climb, the leaf chain, the long one past the tall fall, the shrine at the edge, the clear card.
**Rough, named:** sideways the top showed no gorge (fixed as data after: the white 150 under the spur; to show in the retakes); the ending's
white reads as grey mist (art, the lead's); the pipe and rock-shadow stills missed their moment (retakes); Dot's roads card and the wayside
card stay up 16-23 s (card life, the engine's); 2 lives lost at lip E in the run (the fall through the rock). The missing spray curtain
over the long one is an art item (the lead's, later): the long one passes a fall painted behind him.

## Found, not mine (each to the lead with its log)
1. A ground end met on a slope froze him (2:44 PM) -> fixed by t-eng-mossend (merged).
2. flowerReach.ts and realReach.ts had no moss -> fixed by t-eng-mossend (merged; reach47 and flowerReach green).
3. A run's body is drawn as rock but not solid: walking left off a catch under a lip he falls through it (castBots, expert s6 x 43073
   y 9239 -> out of the world) -> ENG-MOSSBODY job 1.
4. firsttimer rideMoss reads the fork's inner lip as a lip over a drop, leafs onto the high shelf, then loops off its left end -> job 2.
5. "fell back down from here 8 times" at the vines -> job 3. 6. A flag on a moss run (ruling A) -> job 4.
7. pageSlideBot.mts can't play a whole level; the page bot copied into trace/ (pagebot47.mjs). A vite that has seen file changes stalls the
   page bot before the level starts: start a fresh vite for each page run, write outside the repo.

## Learned (what would have made this level faster)
- Run every test file that names the stage BEFORE the bots: levels.test's flag rule (2,300 px) and the old-id pins shaped the layout and
  were found two hours in.
- Fly every leaf gap with the bots' own technique (pressed as thrown), not mine: my gaps cleared by 24 px.
- No floor may meet a lip's rock from below unless the rock is solid: check where a walk off each end of each ledge lands.
- A slide level is fast: 2:00 needs ~25 s of climbs or rests on top of the slides; plan the time before the width.
