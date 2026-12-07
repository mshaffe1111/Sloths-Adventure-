# ENG-34A THE BEAT IN A DIRECT LEVEL: report (the second builder, taking over at CHECKPOINT 1)

Branch t-eng-34a, base 50b25b735 (CHECKPOINT 1, accepted), pushed heads 8a215f1a (rows), 0855d93a (bots), then this report.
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
- `src/game/engine.ts:6191-6245` softFall, the lead's ruling: on Easy, a soft fall while a phrase counts in or plays puts him at the
  middle of ITS ledge and runs `bar.putBack` and `respawnPieces`. Outside a phrase nothing changes.
- `src/game/direct/barHarness.ts` (new, a harness: generalitycheck exempts it) is the bar's toy direct level, id 3-93, tempo 4/4 at 2.85 s:
  - a listening ledge;
  - two lianas at the proven placement (165 px out, 410 long, foot at floor height) over soft water;
  - two drips half a period apart;
  - three lit caps at the pond's proven numbers (130 px wide, 70 px of water between, 34 px under the bank) over soft water;
  - `pit` variant: no water, for the soft-fall row.
- `tools/inspect/firsttimer.ts`, one new block plus one condition:
  - `BAR_SKILL` (:292). `dripWait` (:6441, its own block, hooked at :3597 beside gaitWait): he flies his own run (groundStep, his thumb's
    lag from a stand). If that run would put him in a drip's column during its fall (±0.15 s), he stands once the column is within his
    stop (frontStandPx), then goes once it has fallen. Inside a column with a fall to come he walks out with his steer held.
  - `inStep` (:5976, one condition in padRead's WAIT-FOR-THE-RISE): on a beat pad in step with the next one, the next one's shiver is
    his own, so he does not wait it out.
- `tools/inspect/barBots.ts` (new) counts misses by cause: leap, catch, sunk, short, drips. `barBots.test.ts` (new) is in
  `tools/engine/rolled.units.json`.
- `tools/engine/barBoot.ts` and `barshoot.mjs` (new) take the stills.

## Proof table (each new row red on the base, green after)
| bar item | base 50b25b735 | after (0855d93a) | log |
|---|---|---|---|
| rows on the toy (barRows.test.ts: tempo, lianas, drips, lit caps, each row's check, the phrase restart, the soft fall) | `# pass 0 # fail 7` (CHECKED) | `# pass 7 # fail 0` (CHECKED) | scratchpad red.txt; run in the edit tree and again in the clean head |
| plant: the softFall ledge line removed | n/a | red: "back on its ledge (x 850)" (CHECKED) | inline run |
| plant: breathAim's `Pad.bar` skip removed | n/a | LIT CAPS red (CHECKED) | inline run |
| bar cap accepted / breathing pad refused / an off-beat cap refused (tempoFaults) | breathing refusal only | all three, both settings (CHECKED) | barRows.test 4 |
| phrase restart on a respawn lands on the next ONE; no drift over 3 min (phrase ONE = drum beatOf 0 = liana at its lock, vineClock = game time, 20+ phrases a setting) | red (no bar) | green, both settings (CHECKED) | barRows.test 6 |
| bots, every bot, both settings, seeds 1-16 (144 runs) | toy lays no liana (`held 0`) and rescues (adult/child seeds 1-2) (CHECKED) | `exit 144, lives 0, leap 0, drips 0, sunk 0; free: catch 117, short 24` (CHECKED) | barBots.test |
| plant: dripWait off | n/a | `72 runs: drips 10` (CHECKED) | barBots.test 2 |
| plant: inStep off | n/a | `64 runs: sunk 6` (CHECKED) | barBots.test 3 |
| npx tsc --noEmit -p . | n/a | EXIT 0 (CHECKED, clean head) | tsc.txt |
| generalitycheck | n/a | `91 engine files ..., 26 literals, 26 known PASS` (CHECKED) | gen.txt |
| timecheck | n/a | `157 commits, 14 files, ..., 126 stamps PASS` (CHECKED, before this report; run again on the report) | time.txt |
| the lock (16 layouts, both settings) | `lock: wrote 3264 builds of 102 stages EXIT 0` (CHECKED) | `lock: 102/102 stages unchanged` EXIT 0 (CHECKED; 3-2 and 3-3 unchanged) | lock-head.txt |
| whole unit suite (CLAUDE.md's glob: every src test importing what I touched, engine.ts included) | n/a | RUNNING at this commit (no `not ok` in the first 1,545 results); filled in on the next push | units.txt |
| tools/inspect/*.test.ts (every firsttimer importer: tierBots calibration, padRide, snapRide, tempoToys, gaitBots, castBots...) | n/a | queued after the unit suite; filled in on the next push | inspect.txt |
| drawcheck | NOT RUN: no draw code changed. Caps draw through the pad piece's existing lily, drips through fieldPlay's existing pod | | |

How the bots' numbers read (barBots counts by cause; soft water costs nothing):
- leap: a let-go off a liana that came down in the water. 0.
- catch: a jump for a liana that never held it. 117, free: kid and adult cannot stand and wait at a lip, by design (lianaWait). This is
  ENG-34E's to judge on a real level over real water.
- sunk: a cap went dark under him (the beat misread). Base 7 at the first count; 0 with inStep.
- short: every cap lit and a hop fell short. 24, all tier-thumb fumbles; the traced one is the middle bot's own mid-air second press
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
- RealPlay stubs `loseLife` (it records `died`), so a test's lost life goes through `respawnAtCheckpoint` directly.
- Soft WATER (a splash back to `back`) during a phrase is not sent to the ledge. I kept the ruling to softFall; asked the lead at 11:15 AM.

## Learned
- Count a miss by cause before fixing anything: 2 of the "let-go" misses were a detector reading a catch's snap as a splash.
- One clock makes a row of caps shiver together. Any skill that waits for "the next one to settle" waits out its own floor.

## Hours and cost
Taken over at 11:03 AM ET (session start, get_session), report at REPORT_TIME ET. get_session shows no dollar cost for this session;
cost is not known to me.
