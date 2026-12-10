# ENG-34B THE HUM THREAD: report (the second builder, taking over at checkpoint 1)

Branch t-eng-34b, base 06e936dac. Checkpoint 1 (bbe7ee211) was the first builder's, accepted by the lead. This session: the merge of
ENG-34A's phrase API (50b25b735), the hum rewired onto it, the bots' KEEP THE BEAT, the pictures and the bar. Head: see the last commit
(this report is in it). NEXT STEP if I stop: nothing open in the brief; the lead's calls are under "For the lead".

## Round 2 (after the lead's 11:16/11:18 AM messages, which reached me at 12:14 PM): the merge of 34A's accepted head and the skip ruling
- **Merge 0855d93a1** (34A's 8a215f1a2 + its BAR_SKILL), on head 6163e4bb. Conflicts: lay.ts (34A's lines taken, my hum line kept in the
  tempo comment) and firsttimer.ts (both skill blocks kept, side by side). **My stand-in ledges row is DELETED** (its import, Beat row,
  list, push and ledgeFaults call): there is one `ledges` row, 34A's, checked by layBar. lay.ts keeps one change of mine over 34A's:
  checkThreads is handed `{ ledges, tempo }`. The toy lays with its setting (threadFixtureStage.ts buildThreadFixtureStage; hum.test).
- **A SKIPPED KNOT IS A NOTE** (the lead's ruling): thread.ts `HumHow` gains 'skip'; HumNote's comment says the choice: `t` is the
  moment he left it behind (the start of the step he caught the climb above it in), `due` its beat nearest that, `off` = t - due as for any
  note; the verdict is SOFT whatever the timing. pieces/threadPiece.ts: at a grab, each knot at or under his paws is played as a skip (after
  the grab). So a phrase always completes once its last note is behind him, the tally is told, never clean, no gold.
- Test (hum.test 'a SKIPPED knot'): caught in the air with his paws between the lowest knot and the next: `hum skip (normal): grab true,
  skip1 soft, knot2 soft, knot3 soft; told 1/4` (Easy the same); exactly one skip, timed at the catch; told once, not clean, no gold.
  PLANT (the piece's play() drops skips): `PLANT (no skip): grab, knot2, knot3; told 0`.
- **Round 2's checks** (CHECKED, clean worktree on 6163e4bb; logs/round2/): tsc clean; generalitycheck PASS (26 literals, 26 known);
  hum.test `pass 11 fail 0` (the bot proof unchanged: `KEEP THE BEAT: 160/160 ... worst 73.1 ms`, the same plants); thread 18/18; phrase
  10/10; barRows 7/7; barBots 3/3; every importer of firsttimer.ts, lay.ts, thread/threadPiece/toy/phrase, plus barRows: **51 files,
  `pass 596 fail 1`**; the lock vs base 06e936dac: `lock: 102/102 stages unchanged`, EXIT 0. drawcheck and the stills were not re-run (no
  drawing changed in round 2; the stills are of 99b5e4dd).
- **The 1 fail is INHERITED from 34A's 0855d93a1, not mine:** tools/inspect/padRide.test.ts #24 `planted: with waitRise off, 2-2 costs the
  child on Normal more lives...`: `on child normal seed 1: shrine, rescues 0, lives 6; off ... lives 6` (the plant no longer bites). Run
  alone: on 0855d93a1 by itself `# fail 1` (same numbers); on 8a215f1a2 `# pass 1`; on my round-1 head (before the merge) the whole file
  was 27/27. So 0855d93a1 (BAR_SKILL; likely `inStep` in the pad read, since the plant turns waitRise off) made the waitRise plant
  stop biting on 2-2. 34A's to fix; I did not touch it.

## What changed (round 1)
- **Merge** 50b25b735 (ENG-34A checkpoint 1: phrase.ts StageBar on PieceHost.bar, GeneratedStage.ledges), clean, nothing newer.
- **The hum's phrases ARE 34A's listening ledges.** thread.ts: `HumPhrase` deleted; `note.phrase` names a ledge id; checkThreads takes
  `{ ledges, tempo }` and names a missing ledge. pieces/threadPiece.ts `stepHum`: a try is the ledge's `PhraseRead.run` (host.bar): a new
  run is a new tally and arms the score again; the score plays while host.bar reads `listening` and he is still (the piece's own ledge
  test, ON_LEDGE, is deleted). The judge stays BAR-RELATIVE (the lead's ruling: noteDue on the stage's bar, any bar).
- **lay.ts**: a Beat row `ledges?: ListeningLedge[]` into GeneratedStage.ledges, checked by 34A's `ledgeFaults` (the lay throws). This is a
  STAND-IN for 34A's own ledge row (34A owns the new rows): at the merge, 34A's row wins. stageGenerator.ts: `humPhrases` deleted.
- **The toy** (threadFixtureStage.ts humToyLayout): the creep gets a COUNT-IN: its first thread 4 beats of his creep from the root's end
  (a bar and a beat after his ONE); the water and root 180 px longer (water 1700-2500, root 1656-2544); ledges `creep` 4 bars, `climb` 2.
  With the old spacing (first thread a beat from the root's end) a bot that caught the root anywhere past its end had already passed it.
- **The bots' KEEP THE BEAT** (tools/inspect/firsttimer.ts `HUM_SKILL`, its own block by THREAD_SKILL; `humHold` by fuseHold; 2 lines in
  pad(); no other code touched): hanging on a rope with a phrase's thread ahead on his creep, he stays still until the moment his steady
  creep (ropeSpeed) brings his middle to that thread on its beat of the bar, then creeps on; set off, he is not stopped again unless he
  stops 3+ steps (a thumb slip), and then he times the next thread. At a knotted hum climb of a phrase (within HUM_CLIMB_NEAR 240 px, on
  its floor) he walks into grab reach (no jump at it), stands, and presses up on its beat. `HUM_SKILL.rush` (s) is the plant: he sets off
  that long after his moment. On a stage with no hum thread `humHold` returns before it acts and draws no random number.
- **tools/engine/humshoot.mjs**: the stills below, on the real page, played with the keys on a stepped clock.
- hum.test.ts: the toy's beats follow the count-in; one assertion that the piece's try is host.bar's run; the bot proof (below).

## Proof (CHECKED by me unless marked; logs in reference/qa-reports/ENG-34B/logs/)
| Bar item | Counts line | Where |
|---|---|---|
| Red on the base | base 06e936dac: hum.test `# tests 1 # pass 0 # fail 1` (SyntaxError: thread.ts does not provide HUM) | logs/hum-base.txt |
| Contact, judge, window, climb, phrase, score (+ the judge's PLANT) | hum.test `# tests 10 # pass 10 # fail 0`; `hum judge (normal) ... set off -16.7 ms from ONE -> true -16.7 ms x6`; half a beat out `soft 483.3 ms x6`; Easy `true 0.0 ms x6` / `soft 533.3 ms x6`; `PLANT (window 1 s): the rushed creep reads true true true true true true` | logs/hum.txt |
| The bot skill, seeds 1-16, both settings | `KEEP THE BEAT: 160/160 runs reach the shrine unrescued with both phrases CLEAN (creep 6/6, climb 4/4); the clean tries' worst creep note 73.1 ms off its beat` (ADULT, KID, CHILD, MIDDLE, EXPERT x Normal, Easy x 16) | logs/hum.txt |
| Its plants | `PLANT (keepBeat off): 4/40 runs play the creep clean` (by luck); `PLANT (rush half a beat, normal): 120/120 creep notes SOFT`; easy `120/120` | logs/hum.txt |
| Skill red before it (seeds 1-3, ADULT+KID) | creep clean 0/12 (each creep steady, on no beat: e.g. `s-724 x6`) | probe, this session (not kept) |
| 34A's API unharmed | phrase.test `# tests 10 # pass 10 # fail 0` | logs/imp-summary.txt |
| Old threads unchanged | thread.test `# tests 18 # pass 18 # fail 0` | logs/imp-summary.txt |
| Every test file importing what I touched (firsttimer.ts 41, lay.ts 13, thread/threadPiece/toy/phrase) | 49 files, `pass 586 fail 0` (every file `# fail 0`, EXIT 0; tierBots 9/9 in 330 s: the 200 calibration runs replay exactly; firsttimer.test 18/18; eyes 7/7, frogLine 11/11) | logs/imp-summary.txt |
| tsc | `npx tsc --noEmit -p .` clean | |
| The lock (no stage moves), base 06e936dac vs head | base `lock: wrote 3264 builds of 102 stages`; head 62ff7726's code (99b5e4dd): `lock: 102/102 stages unchanged`, EXIT 0 | logs/lock-base.txt, lock-head.txt |
| generalitycheck | `generality check: 91 engine files (309 exempt under the engine folders), 26 literals, 26 known` PASS | logs/gen.txt |
| drawcheck (alone) | `played 48 of 48 asked (scenario x orientation)` `PASS (1287 s)`, EXIT 0, run alone | logs/drawcheck.txt |

## Pictures (phone size, 2x, upright 400x880 and sideways 880x400, Normal; pics/*-upright.png, *-sideways.png)
Every still is real play judged by the real judge (logs/humshoot.txt: each still's thread states and the last note):
1-asleep (six dark threads, him still at the root's end) · 2-ring (set off half a beat late: `touch soft 467ms`, the ring on a dark
thread) · 3-bead (set off on ONE: `touch true 0ms`, the bead up the first thread, only it woken) · 4-gold (the phrase clean: six gold) ·
5a/5b-score (still on the climb's ledge: asleep, then woken by the score) · 6-climb-knot (grabbed on ONE, a knot's bead, `knot true`) ·
7-climb-gold (the climb clean, gold with its three knots). No page errors.
**Polish check, named plainly:** these are the code-drawn stand-ins until the painted thread (Hugging Face, waiting on Matt's word). The
ring is a thin pale circle and reads faint against a DARK thread (2-ring); the bead is a small pale disc (3-bead, 6-climb-knot): both read
at phone size but are quiet. Gold reads clearly on both orientations. The painted pass should make the ring and bead stronger.

## For the lead
- **lay.ts ledges row**: mine is a stand-in so the toy can lay ledges; take 34A's row at the merge (the shape is phrase.ts ListeningLedge).
- **Found, not mine**: a hum climb caught ABOVE its lowest knot (a jump at it from the side) skips the knots under his paws: they are never
  played, so that phrase's try never completes and no tally is told. For 34D's tally a skipped knot should probably count as SOFT. The bots
  never do it now (they walk in), a person can. Your call.
- 34A's soft fall on Easy (back on ITS ledge, no heart) is 34A's: I did not touch it; the piece's tally resets on the new run either way.

## Learned
- Time a bot's "go" with a half-step tolerance: a bar that is a whole number of steps (Easy: 3.3 s = 99 steps) repeats the same phase
  every bar, so an off-by-a-step pick misses forever (the bot hung on the root until rescued).
- A bot that keeps a beat must also own the APPROACH (catch before the first note, walk to a climb's foot): the tier bots' own steering
  jumps at climbs from 120+ px and catches them above the first knot.

## Hours and cost
About 1.2 hours (session started 11:03 AM ET, report 12:15 PM ET). Cost: get_session gives no dollar figure; not known to me.
