# ENG-45B: the tool faults 4-5 meets (climbTime's knot wait, the Dot-explains walker), and the caught lines

Engine line, Opus 5.5 high. Base e989a850b (ENG-45A's accepted head). Branch t-eng-45b. Code head **f247561b7**.
The lead's jobs: (a) and (b) from the brief; (b) widened to the lead's option 1 at 12:47 PM ET (a third red, the chimes, found behind
the knot red); (c) the caught lines, added by the lead the same hour. Everything below CHECKED by me unless it says REPORTED.

## What changed (file:line on f247561b7)

| job | where | what |
|---|---|---|
| (a) | `src/game/stageTime.ts:316-321` | new `playedKnotSeconds(stage, P)` = `knotSeconds(knotsOf(stage), P.easy)`: the one place every time model takes his wait at Dot's knots. Used at `stageTime.ts:182` (played ascent), `:226` (any other stage), `:282` (the chain model), no change in value there |
| (a) | `src/game/climbTime.ts:32-39` | `modelPlayed` (a laid climb) = route + **playedKnotSeconds** + fights. Cause CHECKED: it was route + fights only (`climbTime.ts:33-35` on e989a850b), while `stageTime.ts:182` added the knots, so 4-5 read 145.3 s modelled and 121.3 s as played (24.0 s = its knots) |
| (a) test | `src/game/stageTimeNets.test.ts` last test | toy 4-51 (one knot): modelPlayed - routeSeconds - fights = Dot's wait, Normal 2.6 s and Easy 1.7 s (from DOT_HELP / DOT_HELP_EASY, not the function), and modelPlayed = modelStage. (Not in climbTime.test.ts: importing the headless page there breaks its "outside a browser" tests 1-2, seen and reverted) |
| (b) | `src/game/w4Runtime.test.ts` `rideToKnot` (above the Dot-explains test) | rides a net to a knot on it as a player does: stood on the floor he takes that net from, `netBot.ts goTo` to (the knot's middle, his feet at its ground), hangs still; asserts he is on the net, under the knot (`w4Kit.ts underKnot`) and `stillOnNet` |
| (b) | `src/game/w4Runtime.test.ts` Dot-explains test | route branch (ordered flags): the walker rides the net before judging a piece whose first is a mesh knot. Hints-only branch (no ordered flags: 4-5, CHECKED, its 10 flags have no `order`): a rider on the real engine goes to each piece's first in the order met, stands on its floor 7 s (a gust's cycle, as the walker does) or rides the net for a mesh knot; a piece is explained if a laid hint fires there OR the engine said its words (the lead's option 1) |
| (b) | `tools/inspect/netBot.ts:135` | `goTo` exported (one word and its comment); nothing else in netBot changed |
| (c) | `src/game/w4Play.ts:139-141, 484-488` | the caught lines pass `{ story: true }` (Dot's names her: `'Dot'`) |
| (c) | `src/game/engine.ts:10939-10943` (the W4 host's `tip`) | a story tip goes to the guide as `GuideOpts { who, laid: true }`: story kind, the 60 s wait (`dotLines.ts:205`, TEACH_WAIT_MS). Cause CHECKED: Pokey's went as a race's end (story, RACE_END_WAIT_MS 9 s, `dotLines.ts:184,205`), Dot's with no `who` as classified information (GUIDE.waitMs.info 9 s, `dotGuide.ts:152`). No queue rule changed |
| (c) test | `src/game/netCaughtRow.test.ts` last two tests | the real engine on the caught toy 4-54 and the real queue as the phone runs it (GuideQueue readDone, FADE_K, DotSay on the setting's default help), the engine's lines through `engineGuideLine` with the options it handed over (as DotGuide.tsx). A 20 s story card is put up as he sets off to her (after the knot's own card has gone); his lines are said while it is up. Normal and Easy |

## Proof (logs in this folder)

Scratch merge = DIRECT-45's head fdcffbb45 (e989a850b is its ancestor). After the fix: **e104f200b** = fdcffbb45 merged with t-eng-45b.

| bar item | counts line (copied from the log) | log |
|---|---|---|
| (a) RED on the merge, before | climbTime.test.ts `# pass 4` `# fail 1`: "4-5: the time model reads 145.3 s, as played 121.3 s" | red-a-climbTime-on-fdcffbb45.txt |
| (a) GREEN on the merge, after | climbTime.test.ts `# pass 5` `# fail 0`; stageTimeNets.test.ts (the 4-51 test) `# pass 5` `# fail 0`; stageQuality.test.ts `# pass 26` `# fail 0` | green-climbTime-, green-stageTimeNets-, green-stageQuality-on-merge-e104f200b.txt |
| (a) plant: the term dropped from modelPlayed | climbTime `# pass 4` `# fail 1` (145.3 vs 121.3); stageTimeNets `# pass 4` `# fail 1` ("Normal: ... is the knot's wait: 0 vs 2.6") | plant-a-climbTime.txt, plant-a-stageTimeNets.txt |
| (b) RED on the merge, before | w4Runtime.test.ts `# pass 14` `# fail 1`: '4-5: nothing says "tied\|knot" before the first of knots at (2640, 3430)' | red-b-w4Runtime-on-fdcffbb45.txt |
| (b) the knot part alone uncovered the chimes | `# pass 14` `# fail 1`: '4-5: nothing says "chime\|wind" before the first of chimes at (11440, 2580)' (the engine does say it there: "Hear the chimes? ...", w4Play.ts:447) | after-b-w4Runtime-on-fdcffbb45+ee4452c5e-chimes-red.txt |
| (b) GREEN on the merge, after (option 1) | w4Runtime.test.ts `# pass 15` `# fail 0` (also on e989a850b: `# pass 15` `# fail 0`) | green-w4Runtime-on-merge-e104f200b.txt, after-b-w4Runtime-on-base+rider.txt |
| (b) plant: the net knot gets no tip (w4Play.ts, `&& !k.mesh`) | `# pass 14` `# fail 1`: the knots line again | plant-b2-knot.txt (plant-b-w4Runtime.txt: the same before option 1) |
| (b) plant: the chime tip off | all stages: `# pass 13` `# fail 2` (4-2 first, the route branch, and the chimes' own test); the test narrowed to 4-5 (scratch copy only): `# pass 0` `# fail 1` "4-5: nothing says chime\|wind", control (chime on) `# pass 1` `# fail 0` | plant-b3-chime.txt, plant-b4-chime-4-5-only.txt, control-b4-chime-4-5-only.txt |
| (c) RED on e989a850b, before | netCaughtRow.test.ts `# pass 5` `# fail 2`: Normal and Easy "Pokey's 'Hold still.' was never said: dropped behind the card" | red-c-netCaughtRow-on-e989a850b.txt |
| (c) GREEN after | on the merge `# pass 7` `# fail 0`; netKnotTeach `# pass 6` `# fail 0`, storySeen `# pass 13` `# fail 0` (the f247561b7 tree) | green-netCaughtRow-on-merge-e104f200b.txt, after-c-*.txt |
| (c) plant: the call sites without `{ story: true }` (the old kinds) | `# pass 5` `# fail 2`, the same two lines | plant-c-caught-kind.txt |
| no stage id, world number or seed in engine code | `generality check: 103 engine files (310 exempt under the engine folders), 26 literals, 26 known` `PASS` | generality-f247561b7.txt |
| `npx tsc --noEmit -p .` on the code head | first line `# tsc on head f247561b7...`, no output, `EXIT 0` | tsc-f247561b7.txt |
| touched, accept form (`tools/team/touched.ts e989a850b`, its whole list as `# file` lines) | first line `# touched f247561b7329e713894bd8c236ec291c39a2e1a6 base e989a850b90558f0e0df86e889c988e5ba517030`; `# 68 test files`; `# tests 511` `# pass 510` `# fail 0` `# todo 1` (the boulder todo, already on the base) | touched-f247561b7.txt |
| lock, 16 layouts x both settings | record on e989a850b `lock: wrote 3264 builds of 102 stages`; check on f247561b7 `lock: 102/102 stages unchanged` | lock-record-e989a850b.txt, lock-base-e989a850b.json, lock-check-f247561b7.txt |

Nothing draws differently (no drawcheck: no drawing code changed). Lines Dot and Pokey say: same words, now a story line's kind and wait.

## Found, not mine
- (c) With the fix the caught lines come once the card up has had its **reading time** (dotGuide.ts's rule for a level's own lines:
  `laid` ranks over a story aside and waits for it to be read), not after its whole hold. In the toy the 20 s card gave way at 3.6 s
  and his line came at once. Never dropped, once each, his first. If you want them strictly after the whole card, that is the queue's
  rule, another lane's.
- (c) On Normal on e989a850b the caught lines were dropped too, not only on Easy: the toy's own knot card ("Tied too high for you!") held
  12 s, and Tips' busy window (dotGuide.ts:838, BUSY_WINDOW_MS 30 s) then held the next cards; the 9 s waits ran out behind them.
- `laid` was named for "a line the stage's data lays at a place". The caught lines are the kit's, said at any snag knot; they now ride that
  path (rank, wait, read rule). Fine for 4-5's story; a kit story line of its own kind would be the queue lane's call.

## Learned
- An assertion loop stops at the first red: a fixed red can uncover the next one in the same test. Run the test on the merge after the fix
  before calling the item done (here the chimes sat behind the knot).
- A test that judges by laid hints cannot see the kit's own lines; anything the kit says must be heard on the real engine.

## Time and cost
Session created 12:37 PM ET (get_session); the brief read at 12:39 PM; this report at 1:24 PM ET: about 47 minutes of the 1 h budget (hard
stop 3:04 PM after the lead's +40 min). get_session reports no cost figure for this session.
