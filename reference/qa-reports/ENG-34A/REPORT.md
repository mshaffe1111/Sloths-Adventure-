# ENG-34A THE BEAT IN A DIRECT LEVEL: report (the second builder, taking over at CHECKPOINT 1)

Branch t-eng-34a, base 50b25b735 (CHECKPOINT 1, accepted). Pushed heads:
- 8a215f1a, the rows (ACCEPTED by the lead 11:16 AM);
- 0855d93a, the bots (ENG-34B-2 merges this one);
- d37517744, the splash ruling (ACCEPTED);
- c25492ded, inStep narrowed to bar pads (padRide.test red on d37517744, green again);
- then this report.
Every commit [skip ci]. Proof logs: the scratchpad runs are quoted line for line below (CHECKED = I ran it; REPORTED = someone else did).

## What changed (file:line)
- `src/game/direct/lay.ts:116-132` `DirectLayout.tempo` and four rows on a beat: `lianas`, `drips`, `caps`, `ledges`.
  `:233` lays them all through `barRows.ts layBar` and throws on any fault, by name. `layDirect(config, L, setting?)`: a layout with a
  tempo must be given its setting (Easy stretches the bar); `direct/registry.ts` passes it.
- `src/game/barRows.ts` (new) has the rows, the engine records they become, and `layBar`:
  - lianas: swingSetup is run AT LAY (the engine's own fit to neighbours), then layTempo (swing = bar, phase = lock), so the swing that
    is judged is the swing that is played;
  - drips: a pod down no vine (podfall.ts): podFaults, its clock in the level, a floor that stays under it;
  - lit caps: a beat pad with the new flag `Pad.bar`, held to brickFair (a shiver of PAD_FAIR.shiver or more, a safe spell to cross
    the run at the pond's pace);
  - ledges: ledgeFaults (phrase.ts);
  - any row with no tempo is refused.
- `src/game/ride.ts:142` `Pad.bar`, a beat pad that keeps the stage bar. `breathAim.ts:42` never aims it at a put-back.
  `tempo.ts:160-163` holds it to the bar as it holds a snap stone. A breathing pad (no flag) is still refused.
- `src/game/phrase.ts:125` `BarRun.during(t)`: the ledge whose phrase is counting in or playing. This is an addition; the CHECKPOINT 1
  shape 34B reads is unchanged.
- `src/game/engine.ts` softFall, the lead's ruling: on Easy, a soft fall while a phrase counts in or plays puts him at the middle of
  ITS ledge and runs `bar.putBack` and `respawnPieces`. Outside a phrase nothing changes.
- `src/game/engine.ts:6199` `splashToLedge`, the lead's second ruling (11:16 AM), called at `:3120` (teaching pool) and `:3133`
  (teaching river): on both settings, a soft-water splash while a phrase counts in or plays puts him on its ledge's middle. The view
  cuts there and the same hooks run. Outside a phrase the splash is unchanged (back to its `back` spot).
- `src/game/direct/barHarness.ts` (new, a harness: generalitycheck exempts it) is the bar's toy direct level, id 3-93, tempo 4/4 at 2.85 s:
  - a listening ledge with a one-bar phrase, and a small soft pool just past it for the phrase tests;
  - every other row laid past where any phrase can still be playing at a full run (see "Found" below);
  - two lianas at the proven placement (165 px out, 410 long, foot at floor height) over soft water;
  - two drips half a period apart;
  - three lit caps at the pond's proven numbers (130 px wide, 70 px of water between, 34 px under the bank) over soft water;
  - `pit` variant: no water, for the soft-fall row.
- `tools/inspect/firsttimer.ts`, one new block plus one condition:
  - `BAR_SKILL` (:292). `dripWait` (:6441, its own block, hooked at :3597 beside gaitWait): he flies his own run (groundStep, his thumb's
    lag from a stand). If that run would put him in a drip's column during its fall (±0.15 s), he stands once the column is within his
    stop (frontStandPx), then goes once it has fallen. Inside a column with a fall to come he walks out with his steer held.
  - `inStep` (:5979, one condition in padRead's WAIT-FOR-THE-RISE): on a pad that keeps the bar (`Pad.bar`, a lit cap) in step with
    the next, the next one's shiver is his own, so he does not wait it out. Bar pads only. It first read every beat pad, and that
    turned padRide.test's waitRise plant red on 2-2 (child Normal seed 1: 6 lives with the skill, 6 without). 2-2's breathing rows
    are turned to meet him just risen, and their wait is tuned to that.
- `tools/inspect/barBots.ts` (new) counts misses by cause: leap, catch, sunk, late, short, drips. `onCap` (`:36`) is the in-step case:
  the bot is set on the first cap just before the row shivers. `barBots.test.ts` (new) is in `tools/engine/rolled.units.json`.
- `tools/engine/barBoot.ts` and `barshoot.mjs` (new) take the stills.

## Proof table (each new row red on the base, green after)
| bar item | base 50b25b735 | after (d37517744 unless named) | log |
|---|---|---|---|
| rows on the toy (barRows.test.ts: tempo, lianas, drips, lit caps, each row's check, the phrase restart, the soft fall, the splash) | `# pass 0 # fail 7` (CHECKED; the splash test came later and has no bar there either) | `# pass 8 # fail 0` (CHECKED) | red.txt; touched.txt |
| plant: splashToLedge's ledge read removed | n/a | red: "normal: back on its ledge's middle (x 880)" (CHECKED) | inline run |
| plant: the softFall ledge line removed | n/a | red: "back on its ledge (x 850)" (CHECKED) | inline run |
| plant: breathAim's `Pad.bar` skip removed | n/a | LIT CAPS red (CHECKED) | inline run |
| bar cap accepted / breathing pad refused / an off-beat cap refused (tempoFaults) | breathing refusal only | all three, both settings (CHECKED) | barRows.test 4 |
| phrase restart on a respawn lands on the next ONE; no drift over 3 min (phrase ONE = drum beatOf 0 = liana at its lock, vineClock = game time, 20+ phrases a setting) | red (no bar) | green, both settings (CHECKED) | barRows.test 6 |
| bots, every bot, both settings, seeds 1-16 (144 runs) | toy lays no liana (`held 0`) and rescues (adult/child seeds 1-2) (CHECKED) | `exit 144, lives 0, leap 0, drips 0, sunk 0; counted: late 1, catch 54, short 10` (CHECKED) | barBots.test 1 |
| plant: dripWait off | n/a | `72 runs: drips 12` (CHECKED) | barBots.test 2 |
| the in-step case, 144 runs; plant: inStep off | n/a | `with inStep sunk 0 (late 8); planted off sunk 127` (CHECKED) | barBots.test 3 |
| npx tsc --noEmit -p . | n/a | EXIT 0 (CHECKED, 0855d93a and d37517744) | tsc.txt |
| generalitycheck | n/a | `91 engine files ..., 26 literals, 26 known PASS` (CHECKED, 0855d93a and d37517744) | gen.txt |
| timecheck | n/a | `157 commits, 14 files, ..., 126 stamps PASS` (CHECKED, before this report; run again on the report) | time.txt |
| the lock (16 layouts, both settings) | `lock: wrote 3264 builds of 102 stages EXIT 0` (CHECKED) | `lock: 102/102 stages unchanged` EXIT 0 (CHECKED on 0855d93a; 3-2 and 3-3 unchanged. d37517744 changes no layout: the engine's splash, the harness, the bot tools) | lock-head.txt |
| the lock on c25492ded | `lock: wrote 3264 builds of 102 stages` (base) | `lock: 102/102 stages unchanged` EXIT 0 (CHECKED) | lock-head3.txt |
| the src files that import firsttimer or the pad code, on c25492ded (directLevel33, eagleGlance, eyes, firstTimerBot, frogLine, gaitTime, lureBots, rootBots, teachSpoken, thread, tipBand, w6Stages, ride, rideLay, carryRule, pieceHook, barRows) | n/a | `# tests 154 # pass 154 # fail 0` EXIT 0 (CHECKED) | ftsrc.txt |
| the tests the splash change touches (soft water, direct levels, tempo, phrase, gait, thread, flood, follow, river) | n/a | `# tests 312 # pass 312 # fail 0` EXIT 0 (CHECKED, clean worktree at d37517744; 31 files incl. barRows, phrase, breathAim, tempo, drumEngine, tempoResume, ride, directLevel32/33, thread, eyes, frogLine, gait x10, flood, follow, river, safeRiverPreload, puzzleCamera, ciTests, w2Arc21, tempoToy, oneMargin) | touched.txt |
| whole unit suite (CLAUDE.md's glob: every src test importing what I touched, engine.ts included) | n/a | RUNNING on 0855d93a (no `not ok` in the first 2,553 results); filled in on the next push | units.txt |
| tools/inspect/*.test.ts on d37517744 | n/a | `# tests 350 # pass 348 # fail 1` EXIT 1 (CHECKED): padRide.test's waitRise plant on 2-2, MINE (inStep read every beat pad). On the base the file is 27/27 (CHECKED). Fixed in c25492ded: padRide.test 27/27, barBots.test 3/3 unchanged (CHECKED) | inspect2.txt, padride-base.txt, padride-head.txt |
| tools/inspect/*.test.ts on c25492ded (every firsttimer importer: tierBots calibration, padRide, snapRide, tempoToys, gaitBots, castBots...) | n/a | `# tests 350 # pass 349 # fail 0 # todo 1` EXIT 0 (CHECKED, clean worktree; padRide 27/27, tierBots' 200-run calibration replay included) | inspect3.txt |
| drawcheck | NOT RUN: no draw code changed. Caps draw through the pad piece's existing lily, drips through fieldPlay's existing pod | | |

How the bots' numbers read (barBots counts by cause; soft water costs nothing):
- leap: a let-go off a liana that came down in the water. 0.
- catch: a jump for a liana that never held it. 54, free: kid and adult cannot stand and wait at a lip, by design (lianaWait). This is
  ENG-34E's to judge on a real level over real water.
- sunk: he stood on a cap through its shiver (SUNK_STOOD 0.4 s or more) and it went dark under him: the beat misread. Base 7 at the
  first count; 0 with inStep.
- late: he came down on a cap with its shiver nearly spent and it went dark before he was off. 1 on the toy. The traced one is the
  expert holding a jump about 0.9 s (a glide, past its own drawn-hold range of 0.701 s) from cap 2, landing on cap 3 at the shiver's
  end. 8 in the in-step case: tier bots crossing the whole row inside one shiver. Counted, not judged.
- short: every cap lit and a hop fell short. 10, tier-thumb fumbles. The traced one is the middle bot's own mid-air second press
  (the habit the 2-2 pond code names).
- drips: a drip found him. Base 15; 0 with dripWait.
- My 11:15 AM message counted 2 'leap' misses. Both were a miscount: a catch at the liana's foot snaps him 61 px, and the old
  detector read that as a splash. Splashes are now read exactly, by landing on a soft water's `back` spot.

## Pictures (reference/qa-reports/ENG-34A/stills/, Normal, upright 390x844 and sideways 844x390 at 2x; page built = laid: SAME)
1 the ledge and the liana on ONE, 2 at the lip with the liana out, 3 the drip's tell, 4 the drip falling, 5-7 the caps lit, shivering
and dark. Rough spots, named, not hidden:
- the caps are drawn as LILY PADS (the pad piece's stand-in) and their dark beat as a ripple. They do not read as lit caps until
  painted (Hugging Face, the lead's call).
- the drip is the kapok pod stand-in. Hung 360 px up, it starts right under the HUD's progress bar sideways, so a level should hang
  its drips lower than the toy does.
- in the 'shiver' still Pokey is faded: the shooter's invincibility blink (it pins him invincible), not the game.

## Found, not mine
- A PHRASE IS A SPAN OF TIME, so with the splash ruling any soft-water miss while it plays goes back to the ledge, however far on he is.
  On the first toy (a 4-bar phrase over both lianas) kid and adult on Normal looped liana 1 again and again into rescues: 24 and 16
  over 16 seeds, where they had 0. The cure is on the level side. It is now ENG-34E's job (the lead, plans/3-4-PIECES.md): no hazard he
  can fail by design within a phrase's reach in time, unless the data names the ledge put-back as the intent.
- The expert's ~0.9 s held jump on a cap hop is past its drawn-hold range. Something in the bot stretches the hold; not chased here.
- RealPlay stubs `loseLife` (it records `died`), so a test's lost life goes through `respawnAtCheckpoint` directly.
- `ciTests`: a new tools test must be a line in `tools/engine/rolled.units.json`, or ciTests fails.

## Learned
- Count a miss by cause before fixing anything: 2 of the "let-go" misses were a detector reading a catch's snap as a splash.
- One clock makes a row of caps shiver together. Any skill that waits for "the next one to settle" waits out its own floor.
- A toy's layout can stop exercising a skill when anything upstream moves (the in-step plant read 0 after the re-lay). Prove a skill on
  a case that puts the bot in the spot (barRun `onCap`), not only on a run-through.

## Hours and cost
Taken over at 11:03 AM ET (session start, get_session), report at REPORT_TIME ET. get_session shows no dollar cost for this session;
cost is not known to me.
