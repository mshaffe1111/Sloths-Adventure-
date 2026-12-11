# ENG-37C: the let-down root on a catch past its knot; levelCheck 3b's join model (job 2)

Base 4cbd04c4a (ENG-37A final). Branch t-eng-37c. Opus 5.5, high. Start 1:14 PM ET (date). Report 1:55 PM (date). 41 min against the
clock (45 min, +30 for job 2, hard stop 2:40 PM): inside it. Most of it waiting on the levelCheck importer run (~29 min). Times from `TZ=America/New_York date`; one message time (1:25 PM) was typed, not read: the server had 1:21. Told.
Early heads: 34c3e9341 (job 1), 4bd4b3bd8 (job 2). FINAL CODE HEAD: 4bd4b3bd8 (code unchanged since; the final commit adds only this report and logs, without [skip ci]).

## What changed
- `src/game/pieces/letDownPiece.ts:53` `pastKnot(now, knot, roll)`: on the knot or on its far side from the roll (the row's x).
  `:97` his FIRST hanging step on the knot's root lets it down when pastKnot (a catch past the knot); a crossing between two hanging
  steps, either way, still does. Respawn and flag start untouched (`respawn()` unchanged).
- `src/game/levelCheck.ts:908-915` (3b, job 2, the lead's ruling): a rope joins ledge A and B when each END lies over its ledge by AT
  LEAST ROPE_OVERLAP - 8 (any further in), the ledge holding the end and stopping short of the rope's far end (a gap remains). Was:
  each ledge edge exactly 44 +-8 from the end. A superset of the old rule for every rope >= 96 px long.
- Toy 3-86 (`direct/loopHarness.ts:33-38`): root [1200, 2644] (west end 200 in over the west roof, an easy catch; east end 44 over the
  east roof), roll at the WEST roof's lip x 1424, knot 1440 (roll + 16). ENG-37A's had the roll at the east lip 2576, knot 2500.
- `src/game/loopToy.test.ts`: the level check on 3-86 both settings is an EMPTY list (was: one message absent); a 3b model test (ends
  44/38/120/400 over the roof join; 20 and -40 do not); pastKnot both orientations; (a) a catch past the knot lets it down, (c) a catch on
  the roll's side that never crosses does not (both settings); (b) caught on the roll's side: still rolled, then crossing lets it down;
  (d) a respawn on a fresh run: rolled; respawn and flag-resume tests as before. The climb-up test steps onto the roof the root hangs from.

## Proof (logs in `reference/qa-reports/ENG-37C/logs/`)
| bar item | counts line | log |
|---|---|---|
| tsc | `npx tsc --noEmit -p .` exit 0 (no output) | (run inline at each head) |
| loopToy.test.ts (touched: the only test file touched.ts lists, 36R's tool vs 4cbd04c4a) | `# tests 23 # pass 23 # fail 0` EXIT 0 | looptoy-job2.txt (job 1: 22/22, looptoy-fix.txt) |
| PLANTED 1: old crossing-only rule | catch-past-knot test RED normal + easy, `# pass 8 # fail 2` EXIT 1 | planted-1-crossing-only.txt |
| PLANTED 2: toy root 250 in, exact-44 rule (job 1) | empty-list test RED: "rope #1 does not join two ledges; exit platform 7 is not reachable; ..." `# fail 1` | planted-2-root-250-in.txt |
| PLANTED 3: old exact-44 rule, job-2 toy | empty-list + 3b tests RED, `# pass 0 # fail 2` EXIT 1 | planted-3-exact44.txt |
| loopBots 3-86 both settings, seeds 1-12, five bots (job-2 head 4bd4b3bd8) | `loopBots 3-86: 108/108 runs pass (the exit, the goal full, no rescue)`, every row rescues 0 | loopbots.txt, loopbots-rows.jsonl |
| (job-1 head 34c3e9341, root 44 px over the roof) | `106/108`: child Easy 7 walked off the lip (no jump, never hung), middle Easy 11 at the chasm | loopbots-34c3e9341.txt |
| lock vs 4cbd04c4a (--layouts 8), on 4bd4b3bd8 | `lock: 102/102 stages unchanged` (1632 builds) EXIT 0: neither the knot rule nor the 3b model moves a layout | lock-base.txt, lock-head.txt |
| validate + world1, base 4cbd04c4a vs head 4bd4b3bd8 | both `# pass 38 # fail 12`; the 12 fail names IDENTICAL (diff): World 1's "before" checks, inherited | validate-world1-base.txt, validate-world1-head.txt |
| every test importing levelCheck: 93 direct (levelcheck-importers-list.txt) + 13 that reach it indirectly (levelcheck-indirect-list.txt; the 107th is validate.test.ts, above) | direct `# tests 1023 # pass 1022 # fail 0` EXIT 0 (one standing `# TODO`, 4-3's boulder); indirect `# tests 70 # pass 70 # fail 0` EXIT 0 | levelcheck-importers.txt, levelcheck-indirect.txt |
| validation lock (added): validateStage on all 102 live stages x layouts 1-4 x both settings, base vs head | `816/816 builds byte-identical` (cmp), 768 with an empty error list | vallock-summary.txt, vallock-*.jsonl, script vallock.mts.txt |
| drawcheck 3-86 both ways, alone, on 4bd4b3bd8 | `✓ 3-86 port` `✓ 3-86 land` `PASS (68 s)` EXIT 0 | drawcheck-3-86.txt |
| generality | `PASS` EXIT 0 | generality.txt |

## Found, not mine
- 3-7's let-down knots sit on the roll's side (lead, 1:2x PM): under the "far side from the roll" rule a catch past them is the roll's
  side. The lead told DIRECT-37 to put each knot at roll + 8.
- castBots' child walks off a lip at a 44 px root end without jumping (Easy seed 7): what made the exact-44 rule cost rescues.

## Learned
- A toy's test must assert the level check is clean (an empty list), not that one message is absent: the old test hid 4 errors.
- "Past" a knot is defined from the roll, so the roll must lie at the lip he catches FROM; say so in the level card.

Cost: $6.24 (get_session usage.cost_usd at 1:55 PM). No stills: the drawing code is unchanged; only the toy's roll moved to the west lip (drawcheck passes both ways).
