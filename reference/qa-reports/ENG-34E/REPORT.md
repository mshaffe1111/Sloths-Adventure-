# ENG-34E: the builder's phrase check + the plain bots (new player, careful player, both with the child's thumb) on 3-4's toys

**NEXT STEP:** the lead's review of head d5d12f400 (code) + this report; then the merge into the 3-4 pieces line with 34C/34D (both their tests pass on a scratch merge). Nothing of the brief is open. The lead's follow-ups, not mine: the help ladder past 1-1 (Dot after 3 put-backs at one piece: the liana's 22 running, the creep's 4 running).

Branch t-eng-34e from fc3980127. Every commit [skip ci]. Every claim CHECKED by me (ENG-34E) unless marked. Logs: `logs/` beside this file.
Rulings by the lead on the way (9:43, 9:51, 9:55, 10:04, 10:09, 10:11, 10:13, 10:18, 10:20, 10:25, 10:27 PM ET, 12-08) are named where they apply.

## What changed (file:line)
- `src/game/phraseCheck.ts` (new, engine, pure): `phraseFaults`, called by `src/game/direct/lay.ts` right after `layBar` (throws by name).
  - **Every note on its beat**: each note of each phrase (crept, walked, a hum climb's grab and knots) is reached at full pace by a sloth who
    sets off ON the ONE no later than its beat (+33 ms) and inside its bars. Paces `REACH`: run 285, creep 85, catch 0.4 s, knots a beat.
    A note it cannot place (never met, a change of root, no floor to catch a root from) is a fault: it never credits.
  - **0b, a crept note is met only hanging** (natural approaches): refused if a standing body on a floor within `STAND_SHORT` (half his body,
    `narrowBank.ts BODY_W`/2, + a frame of his run: 31.5 px) of its line meets it, or a floor under its root ends, on its approach, within the
    ON-TIME running jump's flight (`flightShort` = `REACH.carry`, flown over every phase: 69.2 px Normal / 55.3 Easy, + a frame).
    A late or double-jump scramble past it is not refused: it earns a soft note.
  - **No hazard he can fail by design** ahead of a ledge within (bars + 1) x bar at a full run (liana, pad/cap row, soft-water gap, fall gap).
  - **No rule 0** (a comment says why): a floor under the root moved the child's walk-off, it did not end it.
- **The put-back field (3 lines):** a ledge row may name `putBack: [{x0, x1}]`, the stretches ahead where a put-back to it is the INTENT; a
  hazard there is allowed and the bots' put-back share leaves it apart. A name outside the phrase's reach is refused as stale.
  `putBackFaults(DIRECT_LEVELS)`: TOYS ONLY: a shipped stage that names one is refused (a registry test, planted).
- `src/game/direct/lay.ts`: the import; `Beat.ledges` takes `putBack`; `checked` ledges; `phraseFaults` after `layBar`.
- `src/game/direct/barHarness.ts`: ONE data field, the 'start' ledge names the pool `putBack` (no geometry; the pit row shares it).
- `src/game/threadFixtureStage.ts` (shared with 34C/34D; every line): `import { STAND_SHORT }`; a comment line on HUM_TOY; new `humToyWater`
  (the far bank starts at `HUM_TOY.water[1]` or a standing reach past the last creep note: Normal 2500 unchanged, Easy 2529.0); in
  `humToyLayout`: `water = humToyWater(setting)` on its const line, beat A floor `x1: water[0]` (= 1700, as before), creep floor
  `x0: water[1]`, creep softWater `x0: water[0], x1: water[1]`. Everything else as at fc3980127.
- `tools/inspect/plainBots.ts` (+ `.test.ts`, a line in `tools/engine/rolled.units.json`), `tools/engine/creepshoot.mjs` (the still).
- Not touched: thread.ts, firsttimer.ts, phrase.ts, barRows.ts, hum.test.ts, any stage.

## The toys this took (the lead asked for one short list)
1. **fc3980127's creep** (water from the ledge's lip, x 1700). Fell: the child (25% late presses on Easy) walked off the lip; careful child
   Easy seed 3 set back on 'creep' 4 times running. Taught: nothing about the toy; it is the one that ships (see 6).
2. **Floor run under the root to the first note** (6ebf82223). Fell: KEEP THE BEAT 60/160: the bots walked into note 1 ON FOOT. Taught:
   rule 0b, a crept note is met only hanging.
3. **Creep tails 10 px over the root / tail y 598** (trial, never kept). Fell: thread.ts's 40 px rule; hum.test:210's 'touch'; 59/160.
   Taught: change where the floor ends, not the threads.
4. **Floor ending a standing reach short of note 1** (dea7feea9). Fell: 117/160: a running jump off its lip flies into note 1. Taught: a
   reach has a flight.
5. **Floor ending a running jump's flight short** (7bdfc7f81, single press incl. forgiveness frames, 116.5 px). Fell: 158/160: the child's
   late DOUBLE jump flew 142-186 px. Flying every jump gave 338 / 411 px, more than the whole count-in. Taught: rule 0 was wrong: the
   walk-off follows the child's lip aim wherever the lip is.
6. **fc3980127's creep again, Easy's far bank a standing reach past its last note** (d5d12f400). Rule 0 removed; 0b on the natural
   approaches; the put-back rule recast to the share. PASSED: KEEP THE BEAT 160/160, the child 20% / 38.5% set back at 'creep'.

## Proof table
All on the code head d5d12f400 unless named. Logs in `logs/`.

| bar item | counts line | log |
|---|---|---|
| The check RED on its base | at fc3980127 there is no phraseCheck: every plant below lays (the check is new) | n/a |
| The check, whole | phraseCheck.test `# tests 12 # pass 12 # fail 0` | phraseCheck.txt |
| GREEN on both toys | `the toys: hum normal: laid; bar normal: laid; bar pit normal: laid; hum easy: laid; bar easy: laid; bar pit easy: laid` | phraseCheck.txt |
| PLANT a note a beat too far (each setting) | `the note of the thread at x 2221, beat 6 is reached 6.65 s ... due at 5.70 s: 0.95 s late, 81 px too far` (Easy x 2311: 1.10 s, 94 px) | phraseCheck.txt |
| PLANT the first note late (count-in cut to a beat) | `x 1979, beat 1 is reached 3.68 s ... due at 0.95 s: 2.73 s late` (Easy 4.28 vs 1.10) | phraseCheck.txt |
| PLANT a cap row in a phrase's reach | `a cap row at x 1300, 1500, 1700 lies within its phrase's reach in time (2 bars at a full run: 1625 px, to x 2245)` (Easy 1881, 2501) | phraseCheck.txt |
| PLANT soft-water / fall gap unnamed; a stale name | `a soft-water gap at x 1000-1080 ...`, pit row `a fall gap at x 1000-1080 ...`, `its put-back stretch x 5000-5080 is not ahead of it ...: a stale name, refused`, both settings | phraseCheck.txt |
| PLANT 0b standing (floor to the note), 0b on-time flight (dea7feea9's floor end) | `x 1979, beat 4: a crept note is met only hanging ...; a standing body on the floor at y 770 (x 0-1979) reaches it`; `... an on-time running lip jump from the floor ending at x 1948 under its root flies 69 px before he holds (32 px to the note)` (Easy 55 px), both settings | phraseCheck.txt |
| putBack TOYS ONLY | `the registry (3-2, 3-3): no putBack`; PLANT `direct level x-planted (layout 1, normal): the listening ledge 'start' names a put-back stretch: putBack is for toys only` | phraseCheck.txt |
| FLOWN (InputEngine, real engine): run reach, stand overhang, catch, creep, climb, carry | run 1564.8/3932.3 px vs reach 1624.5/4061.3 (Normal), 1813.8/4549.2 vs 1881/4702.5 (Easy); stand 14.73-14.89 px past an end (half body 22); catch 0.267/0.200 s (credited 0.4); creep notes flown 2.763-3.063 s then 0.950 x5 vs credited 3.682, 0.950 x5 (Easy 3.513-3.813, 1.100 vs 4.282, 1.100); climb 0, 0.950 x3 = credited; carry `the most 69.2 px` Normal, `55.3` Easy (= REACH.carry) | phraseCheck.txt |
| barBots' seeds 1-16 still green | `bar toy, 144 runs: exit 144, lives 0, leap 0, drips 0, sunk 0; counted: late 1, catch 54, short 10`; plants `dripWait off ... drips 12`, `in-step ... with inStep sunk 0 (late 8); planted off sunk 127` (34A's own numbers) | touched3.txt |
| THE BOTS, 16 seeds x 2 toys x 2 settings, no rescue | new player: `exit 16, rescues 0, lives 0, still spans 0` on all four (bar splashes 128 / 115); careful: the same (bar 20 / 0); new child: the same (bar 255 / 174, hum 4 / 10); careful child: the same (bar 59 / 31, hum 4 / 10) | hum-thread-phrase-phraseCheck-plainBots.txt |
| Per phrase (fail if > half) | new child 'creep' Normal `set back 4 of 20 attempts (20.0%), the longest run 1`, Easy `10 of 26 (38.5%), longest 2`; careful child Normal 20.0% (1), Easy 38.5% (4); runs of 3+ listed: `careful child player, hum easy seed 3: 4 running onto 'creep'`; adults: none onto a phrase's ledge; bar 'start': named only | same |
| THE GUARD (8 s) and its plant | no span in any run; PLANT `bar x 1519: nothing changed for 235 s from 5 s (on the ground; PLANT: stands for good)`, hum `x 333 ... 236.7 s`, both settings | same |
| hum, thread, phrase, phraseCheck, plainBots whole | `# tests 56 # pass 56 # fail 0`; KEEP THE BEAT `160/160 ... worst creep note 73.1 ms` | same |
| 34C humSound / 34D humReplay on scratch merges | `# tests 2 # pass 2 # fail 0` / `# tests 9 # pass 9 # fail 0` (34D's own head alone: 9/9) | scratch-34c-humSound.txt, scratch-34d-humReplay.txt |
| Every test importing lay.ts / firsttimer.ts / barBots.ts that touches a direct level (25 files) | `# tests 319 # pass 319 # fail 0` EXIT 0 (barRows, barBots, padRide, directLevel32/33, eyes, frogLine, gait x7, w3Teach32, darkBots, lureBots, rootBots, castBots, firsttimer, gaitBare, gaitBots, gaitLearn, travelBots, ciTests; the five hum files are the 56 above) (on daa857665: `# tests 365 # pass 365 # fail 0`) | touched3.txt, touched-daa857665.txt |
| tsc | `npx tsc --noEmit -p .` clean | |
| generalitycheck | `generality check: 91 engine files (309 exempt under the engine folders), 26 literals, 26 known` PASS | |
| The lock vs fc3980127 | base `lock: wrote 3264 builds of 102 stages` EXIT 0; head d5d12f400 `lock: 102/102 stages unchanged` EXIT 0 (also on 186332b40) | lock-base.txt, lock-head.txt |
| The still | stills/hang-note1-{upright,sideways}.png, Normal, real page, no page errors | |

**Polish check (the still), named plainly:** sideways shows him hanging at the first creep thread, the ledge's lip behind him and the water
under him, Dot's card tapped away. Upright cannot show the lip: it is 279 px behind him, wider than the upright view. The threads read
faint: ENG-34B's code-drawn stand-in until the painted thread.

## Found, not mine / for the lead
- **Liana, the new player (old piece, the lead's engine follow-up: the help ladder past 1-1):** at the bar toy's liana 2 a player who does
  not read the swing is set down up to **22 times running (Normal seed 8), 12 (Easy seed 14)**; the careful player 1. The new child: 22
  (Normal seed 13), 12 at liana 1 (Easy seed 9). Not a phrase; not changed.
- **The child's walk-off** (castBots FT_CHILD_EASY presses 25% of lip jumps late): it follows the lip wherever it is (toys 1-5). Held now by
  the put-back share (under half at every phrase: 20% / 38.5% at 'creep'); runs of 3+ are LISTED for the help ladder: careful child, hum
  toy, Easy seed 3, 4 running onto 'creep'.
- **Fixed in my own bot on the way (named, not hidden):** the new player's first liana let-go (0.3-1.6 s) never reached Easy's forward
  swing (3 of 16 Easy runs looped liana 2; now drawn over one whole swing); the child's lip aim was skipped between two looks (pressed on
  the next look now); a put-back now clears a pending aim.
- **34C/34D:** 34C's `humSound.test.ts:103` uses `HUM_TOY.water[0] + 300` (x 2000, over the water: unchanged on the final toy). 34D's
  humReplay uses no water x; its two reds on toys 4-5 came from my toy and are gone on the final one (9/9).
- **Slip:** commit c789e3811's Claude-Session trailer carries the lead's session id, not mine (not rewritten, the lead's word).
- **Message stamps:** two early messages to the lead (10:16, 10:21) carried estimated times that ran ahead of the clock; corrected at 10:17.

## Learned
- A bot that "knows nothing" still has numbers, and a number can be a bias: the new player's first let-go window never reached Easy's
  forward swing. And a flown reach has a PHASE: the on-time carry was 51.8 px at one lip and 69.2 at another (9.5 px a frame).
- Before moving a toy to cure a bot's failure, find where the failure comes from: the child's walk-off followed its LIP AIM, so every lip
  moved it and none ended it (four geometries). Fix the measure (the put-back share), not the floor.

## Hours and cost
Started 9:35 PM ET (session created 02:34 UTC), report 11:02 PM ET: about 1.5 hours (started 9:35 PM). The six toys of the creep (above) took about 40 minutes of it. get_session gives no dollar figure; not known to me (Opus 5.5 high).
