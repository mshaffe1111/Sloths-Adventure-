# ENG-33C: 3-3's pieces READY (t-eng-33b brought up to main 0.10.6). Branch t-eng-33c from cd75daf6d

**EXACT NEXT STEP (at 6:29 PM ET Sun 12-06): NONE for ENG-33C: FINAL. Every job of ONE candidate run is green on the code head: run 47708853264 on 34c13cfa0 (19 of 19, seedlists (1) included). THE PIECES ARE FROZEN AT 34c13cfa0. Later commits on this branch are docs only (reference/qa-reports/ENG-33C/). ENG-33D (the giant sleeps lying down; one body over several stretches) is a NEW branch, t-eng-33d from 34c13cfa0, with its own report and the UPDATED pieces page: reference/qa-reports/ENG-33D/PIECES.md there replaces the page below once that branch is green.**
CHECKED = I ran it and the counts line is copied from the named log (reference/qa-reports/ENG-33C/logs/, or GitHub's run by id).
REPORTED = someone else's word, or read in code and not run. The level builder's page is the second half: "HOW 3-3 USES THE PIECES".

## What changed (file:line on the merge 34c13cfa0)
- **The merge** `git merge --no-ff 2c2a49d65` into cd75daf6d: 274 files from main, 4 conflicts, no rebase, no force-push.
  - `src/game/glow.ts`, `src/game/glow.test.ts`, `tools/perf/glowcompare.mjs`: main's shipped version (86b251d3a) taken whole. Main's
    glow.ts is 33b's plus one function (`glow.ts:64 glowScaleNow`, used by `zoneArt.ts:196`).
  - **33b's callers needed no hand edit:** after the merge `scenery.ts` (`:2611`, `:2622`, `:2644`, `:2655`, `:2658`), `envPlants.ts`
    (`:49`) and `zoneArt.ts` are byte-equal to main's (`git diff 2c2a49d65 --numstat` prints nothing for each), and engine.ts's two glow
    lines (`:7789 glowView(ctx, dpr * this.zoom)`, `:7801 glowView(null)`) are the same on both sides. `gaitDraw.ts` draws no glow. CHECKED.
  - `.github/workflows/gates.yml:176`: main's line (it has `tools/difficulty/darkChannel.test.ts`, the time caps, `!cancelled()`) plus
    33b's one addition, `tools/inspect/gaitBots.test.ts`. A set compare of the two sides' lists showed exactly those two differences;
    no check either side runs was dropped. CHECKED. (33b added no gates row for the toy rows' draw check: it is run by hand, below.)
- No engine, piece, level or art change beyond the merge.

## Proof
| Bar item | Result | Counts line and log |
|---|---|---|
| `npx tsc --noEmit -p .` on 34c13cfa0 | CHECKED | no output, EXIT 0 |
| the whole test file of the pieces and of what the merge joined (32 files: gait, gaitDraw, gaitRow, gaitFlight, gaitCamera, frogLine, thread, eyes, glow, glowSky, pieceHook, stillness, the nine camera files, directLevel32, w3Teach32, chasePiece, pacerBehindBanks, runnerLiana, sovereign, vineSnake, chaseBots, gaitBots, firsttimer, ciTests), clean worktree | CHECKED | "# tests 295 # suites 0 # pass 294 # fail 0 # cancelled 0 # skipped 0 # todo 1", EXIT 0, pieces-tests-34c13cfa0.txt. The todo is main's own (chaseBots "OPEN, todo ... ENG-B4"), not a piece's |
| generalitycheck | CHECKED | "generality check: 90 engine files (309 exempt under the engine folders), 26 literals, 26 known" PASS |
| the lock vs main 2c2a49d65 (its record made here from a clean worktree of main: "lock: wrote 3264 builds of 102 stages"), two runs in two clean worktrees of 34c13cfa0 | CHECKED: CHANGED 0 | each "lock: 102/102 stages unchanged", EXIT 0 (5:27 PM ET), lock-run1.txt, lock-run2.txt. The three record files are byte-identical (`cmp`): no shipped stage moved, and 3-3's own entry (still its rolled layout) did not move either |
| the WHOLE draw check, ALONE (nothing else running), both ways, 34c13cfa0 | CHECKED | "played 48 of 48 asked (scenario x orientation)", "PASS (1113 s ...)", EXIT 0, 48 ticks. Worst spots: shrunkOver2_5x 17.63 (limit 32) and drawImageCalls 383.22 (400) at 4-1 sideways; fillStrokeCalls 1320 (1800) at 3-1-sky sideways; drawImageScreens 6.9 (7.5) at 3-1-sky upright; clips 14 (19); gradients 1 (2). drawcheck-WHOLE-34c13cfa0.txt |
| the draw check on the toy rows, ALONE, both ways: the giant's row (3-94 lent slot 3-3 by `PERF_BOOT=/tools/engine/gaitBoot.ts`), 3-95, 3-96 | CHECKED | "played 6 of 6 asked (scenario x orientation)", "PASS (143 s ...)", EXIT 0. The giant's row: shrunkOver2_5x upright 0.00, sideways 10.00 (limit 32); fillStrokeCalls 546.75 / 978.56 (1800); drawImageCalls 60.57 / 97.00 (400). drawcheck-toys-34c13cfa0.txt |
| GitHub, run 47708853264 (Candidate) on 34c13cfa0: the six test shards | CHECKED (gh api: jobs, then each job's log) | test (1) "# tests 798 # pass 798 # fail 0" 21 min; (2) "846 / 845 / 0, todo 1" 33 min; (3) "822 / 822 / 0" 10 min; (4) "898 / 898 / 0" 29 min; (5) "698 / 697 / 0, todo 1" 27 min; (6) "787 / 786 / 0, todo 1" 27 min. Sum 4849 tests, 4846 pass, 0 fail, 3 todo. Main's publish run 47594012523: 4760 / 4757 / 0 / 3. So +89 tests, the same 3 todos. K6's whole unit suite, never finished on Saturday, has run whole |
| the same run: every gates job but seedlists (1) | CHECKED | gates success 14 min; drawcheck success 20 min; paintcheck (0) (1) (2) success 6 / 9 / 10 min; rolled success 34 min; seedplan success 1 min; seedlists (2) (3) (4) (5) (6) success 15 / 12 / 9 / 5 / 8 min |
| the same run: seedlists (1) (3-1's list) | CHECKED (gh api) | success, 72 min (finished 6:28 PM ET). The run: "completed success", 19 of 19 jobs success |
| the giant's 20 stills shot again on 34c13cfa0 (it draws; main brought 274 files) | CHECKED, three looked at by me beside 33B's | "PASS: 20 stills, normal", EXIT 0, gaitshoot-34c13cfa0.txt. The frogs in its prints sideways, the look-back upright (eased out), the wall broken: the same picture as 33B's stills. Four kept in stills/ |
| the HOW page is enough and its limits are real: its recipe laid from the page alone (a giant walking LEFT, a closing and wall, a frog line, two threads, a fuse, an eye pair, a walker), then 23 limits planted once each | CHECKED | 25 lines, each "ok": the recipe "LAID"; every plant refused in the words the page promises; and the one thing the page says is NOT checked (a wall 300 px from its last footfall) "LAID". EXIT 0, how-page-limits-34c13cfa0.txt (the script: how-check.ts.txt) |

## Inherited (the same on main's record), named
No red to name. Main's record runs 47583347278 (release-0.10.6, 70bf3a485) and 47594012523 (main, 2c2a49d65) are green on every job (CHECKED, gh api), and so is every finished job here. The 3 todo tests are main's own (the same count there).

## Found, not mine
- **`on: 'cue'` has no sender.** A fuse and a frog line's scatter can each wait for another piece's cue (`thread.ts:212 lightFuse`,
  `frogLine.ts:209 scatterFrogs`), and nothing in the game calls either (grep: only their tests). If 3-3 wants the giant's closing or
  its stamp to light a thread or send the frogs off, that is an engine job (the gait piece sending the cue), not level data. The HOW
  page tells the builder not to use it. CHECKED by grep.
- `candidate.yml` cancels the run in progress on every push to the branch. A docs-only push (a report, a log) would have killed
  seedlists (1) about 100 minutes in, so my docs-only commits carry `[skip ci]` (checked: no new run, the old one kept running).
  The frozen head is therefore the CODE head; the branch head after it differs only under reference/qa-reports/ENG-33C/.
- Once 3-3 is listed as a direct level, `tools/engine/gaitBoot.ts` refuses to lend the giant's toy the slot 3-3 (it throws: "lend the
  toy a slot no direct level plays"): the toy's stills and its draw check then need another slot id (`__GAIT_SLOT`, `DRAWCHECK_SCENARIOS`).
- `node tools/timecheck.mjs` cannot run in a cloud container ("a shallow clone: blame needs the full history"); CI runs it.
- The wall's place against the closing's last footfall is not checked by the lay (planted: a wall 300 px off is laid). A check
  would be one line in `checkGait`; I did not add it (no new work on a frozen piece without your word).

## Learned
- Push the merge the minute tsc is clean: GitHub's full set (40 min for all but one job) runs beside the local proof, not after it.
- Start the lock's two check runs with `--check <main's record>` while main's record is still being written: the file is read at
  the end. Three runs side by side took 11 minutes; one after another would have been 30.
- Prove a how-to page by laying its recipe from the page alone, the other way round from the toy (here a giant walking left).

## Hours and cost
GO 5:08 PM ET Sun 12-06. Merge pushed 5:14 PM; local proof done 5:49 PM; step-2 checkpoint 5:52 PM. get_session at 5:53 PM: cost_usd 5.99. FINAL 6:29 PM ET: 1 h 21 min from GO, of which the last 36 min were the wait for seedlists (1) (spent on ENG-33D). get_session at 6:29 PM: cost_usd 8.59 for the whole session, ENG-33D's first half hour included.

---

# HOW 3-3 USES THE PIECES (the level builder's page; file:line on t-eng-33c)

A direct level is ONE data file. Copy the shape of `src/game/direct/level32.ts`: export a `DirectLevel` (`direct/lay.ts:110`: an id and
`layouts: [{ normal, easy }]`, each a `DirectLayout`, `lay.ts:99`) and add ONE line to `direct/registry.ts:11 DIRECT_LEVELS`. A layout is
a list of `Beat`s (`lay.ts:76`); a beat carries the rows below beside its floors, dark, says and flags. `layDirect` (`lay.ts:113`) THROWS,
in words, on any row the checks refuse (`lay.ts:179-187`), so a bad number fails the build with its reason. Heights are the y of a
floor's TOP (y grows downward); x and sizes in world px; times in seconds. Pokey stands 89.1 px (`gait.ts:43`).

**The worked example is the giant's toy row, `src/game/direct/gaitHarness.ts` (79 lines): read it first.** It lays a giant he follows, one
that walks toward him, the closing and its wall, three threads and a frog line on the giant's beat. Every number in it is flown and
bot-proven on both settings; a number you change is yours to prove on the level.

## 1. The giant: `giants: Giant[]` on a beat (`lay.ts:69`, `:87`; the fields are `GaitDef`, `gait.ts:107`)
| Field | Unit | What it is, and the limit a check enforces (`checkGait`, `gait.ts:476`) |
|---|---|---|
| `beat` | name | The footfall beat it writes; threads and frogs with the same name move on its steps. One creature = one name on every stretch. Two giants on one name whose stretches overlap are refused (`gaitsFaults`, `gait.ts:531`); a giant and a `walkers` row on one name are refused (`lay.ts:185`). |
| `x`, `floor`, `dir` | px, y, 1 or -1 | Where its lead foot stands as the stretch starts, the floor it walks, its way. |
| `stride` | px | Its body moves this far each footfall. `4 * stride` may not be over how tall it stands (445.5 px unset: stride 111 at most). Toy: 84. |
| `far` | px | How far it walks before it marks time (feet still fall, in place). A whole number of strides or it is refused. |
| `tall` | px | Optional. Unset: 5 x Pokey, 445.5 (`gait.ts:45`). Leave it unset. |
| `from`, `to` | px | HIS stretch: it sets off when he first passes `from`; its script ends when he is past `to`. Not equal. |
| `band` | [top y, bottom y] | Optional: he is heard only with his feet in this band (a ledge over it is a safe place to watch from). |
| `firmEvery` / `prints` | count / [{x, y}] | The firm prints he is knocked back to and respawns on. Unset: every 2nd of its own prints. Toy: `firmEvery: 2`. |
| `trail` | whole strides | Prints already on the floor behind its starting stance (it walked in). The frogs' first seats. Toy: 6. |
| `normal`, `easy` | `GaitSet` (`gait.ts:69`) | One setting's numbers, next table. |
| `closing` | optional | The end of the story, section 2. |

`GaitSet` (toy's proven sets: `gaitHarness.ts:35 NORMAL`, `:39 EASY`):
| Field | Limit enforced | Toy Normal / Easy |
|---|---|---|
| `stepS` s between footfalls | 0.6 or more | 0.8 / 0.9 |
| `announce` s its head lifts before a stop | 0 .. `stepS` | 0.5 / 0.8 |
| `grace` s after a stop begins before it listens | above 0 | 0.5 / 1.0 |
| `tell` s its head is turned before the stamp | 0.5 or more | 0.5 / 0.8 |
| `shut` s before a stop's end the listening ends | 0 or more | 0.2 / 0.3 |
| `shadow` s a foot's shadow shows on its print before it lands | 0.6 .. `stepS` | 0.6 / 0.9 |
| `spare` misses forgiven a stretch (a rumble, the threads flash) | whole, 0 or more | 1 / 1 |
| `after` s it stands after a stamp | above 0 | 1 / 1.2 |
| `beats: [{ steps, stop, kind?, half? }]` the script, run round and round | `steps` whole, 1 or more; `stop` 0 or more s; a stop above 0 must be at least `grace + shut + 0.1` | see the file |
| `hold` s he must be still in the closing | needed with a `closing`, above 0 | 6 / 4 |

`kind`: `'sniff'` (short), `'listen'` (long), `'look'` (its head turns back along its path and the view eases out). `half: true` is the
half-step (a foot lifts and comes down on its own print: the rhythm breaks). **Easy is never harder, enforced:** Easy's `stepS`, `grace`,
`tell`, `announce`, `shut`, `shadow`, `spare` are each at least Normal's, its `hold` at most Normal's, and Easy has no half-step.

**What the level does NOT write, because the piece does it** (`pieces/gaitPiece.ts`): the camera (it asks for its own frame, `:218`;
sideways the view is eased out for its whole height all along, upright only on the look-back, the tell, the stamp and the closing),
each foot's shadow on its print, the knock-back with no heart, his respawn point (the last firm print behind its hindmost foot),
the thud, the shake, and the bots' skill (`tools/inspect/firsttimer.ts:5100 gaitWait`: every bot tier has it).

## 2. The wall its last stamp breaks: `closing` on a `Giant` row (`lay.ts:71`, laid at `:171-175`)
`closing: { sniff, steps, out, wall: { x0, x1, top } }`. The giant runs its `beats` ONCE, stands; he holds still `hold` s (a move only
starts the count again, nothing is taken); it sniffs `sniff` s (above 0), walks `steps` footfalls (whole, 1 or more) and the LAST is the
stamp that breaks the wall; it walks `out` more (whole, 0 or more) and is gone. The lay builds the wall itself: a solid block from
`top` down to the giant's floor between `x0` and `x1` (`style: 'moss_stone'`; a stand-in drawn by `gaitDraw.ts:288 drawWall` until the
painted mud wall lands). On the stamp it is `broken` for good (`gaitPiece.ts:182`): a respawn never rebuilds it. Put the exit past it.
- **Not checked by the lay, so match the toy** (`gaitHarness.ts:28`, `:59-63`): make its beats' footfalls add up to `far` (toy: beats
  `[{ steps: 2, stop: 0 }]`, `far` 2 strides), so it stands at `x + dir * far`; then put `wall.x0` at
  `x + dir * (far + closing.steps * stride)`: the last footfall lands at the wall. Toy: `steps: 4`, `out: 6`, `sniff: 1.6`, the wall
  56 px thick and 420 px tall (over any jump).
  REPORTED from the code; the toy's closing is CHECKED (gaitRow.test "the closing's last footfall is the beat's stamp (weight 2) at the wall").

## 3. The frog line in its prints: `frogLines` on a beat (`lay.ts:94`; `FrogLine`, `frogLine.ts:19`)
`{ beat, prints: [{ x, y }], slots: number[], from?, scatter?: { on: { past: x }, pool: { x, y }, stay? } }`. Scenery: no hit box.
- `beat`: the giant's beat name. `prints`: the seats, and they must BE the giant's prints: build them as the toy does,
  `usedPrints({ x, dir, stride, far }, backPx).map((x) => ({ x, y: floor }))` (`gait.ts:273`; toy `gaitHarness.ts:51`), `backPx` no more
  than `(9 + trail) * stride` at the toy's stride and height (its body's own prints are 9 strides back; the toy: trail 6, 15 strides).
  `seatFaults` (`gaitDraw.ts:39`, run by `lay.ts:186`) refuses, in words: a seat that is not one of its prints or not on its floor; a seat
  further back than the floor it has marked (its body's prints plus `trail`: give it a longer `trail`); seats out of order or one skipped
  (each is exactly 2 strides after the last, the way it walks).
- `slots`: each frog's place, in prints behind the giant's NEWEST print. Whole numbers, no two the same, and each at least
  `rearPrints + 1` (`gaitDraw.ts:32`): **5 or more** at the toy's stride and height, so no frog sits under its hind feet. A number left
  out is a print left empty: Pokey's place ("a frog ahead, a frog behind"; toy `slots: [5, 7]`, the 6th his).
- `from`: the index in `prints` of the print it stands on at the start: `prints.indexOf(x - dir * stride)` (toy `:54`). Every frog needs
  a print: `from - (largest slot)` is 0 or more (`checkFrogLine`, `frogLine.ts:193`).
- `scatter`: `on: { past: x }` sends the line to `pool` when the giant's landing reaches x; `stay` frogs (0 .. the count) keep the line.
  `on: 'cue'` exists but NO piece in the game sends that cue today: do not use it.
- What they do by themselves: one hop for each NEW print, freeze in its stop, a bounce on a stamp, and the line is back on its first
  seats only when the giant itself starts over.

## 4. The glowworm thread: `threads` on a beat (`lay.ts:89`; `Thread`, `thread.ts:23`) and `fuses` (`lay.ts:90`; `Fuse`, `thread.ts:57`)
`{ x, top, bottom, look: 'dark' | 'lit' | 'gold', knots?, hang?, climb?, beat?, fuse?, to?, needsLight? }`
- `top`: where his climb tops out (the ledge it hangs beside); `bottom`: its tail's end. `bottom - top` is 40 px or more (enforced).
- `beat: { foot: '<the giant's beat name>' }`: it swings on every footfall, harder on a stamp, flashes on a spared miss, and hangs dead
  still in a stop (at rest 0.6 s after the giant stops). Or `beat: { clock: '<id>' }` with that clock in `DirectLayout.clocks`
  (`lay.ts:106`; a clock the layout does not have is refused). Unset: it hangs still. The swing is drawn only: a climb's line never moves.
- `climb: true`: it IS a climbing vine (his usual climb; the lay adds the vine). `knots`: drawn hand-holds.
- A fuse: `fuses: [{ id, x, y, speed, easy?, on }]`. `speed` px/s above 0; `easy` 1 or more (Easy lights sooner, never later);
  `on: 'start'`, or `{ near: px }` (he comes that near its point), or `{ near, still: s }` (he holds still that long near it). `'cue'`
  has no sender in the game today: do not use it. A thread names its fuse with `fuse: '<id>'` (a name with no fuse is refused) and turns
  `to` ('lit' unset, or 'gold') as the light passes. `needsLight: true` (only a `dark`, `climb` thread on a fuse; else refused): he
  cannot take it until the light has reached all of it; the bots wait behind the light (`firsttimer.ts:287 THREAD_SKILL`).
- A lit thread is a light in the dark: 96 px round its middle and each end (`thread.ts:83`). REPORTED from the code.
- Toy: three lit threads on the giant's beat, `gaitHarness.ts:72`; every look, a climb, a fuse and `needsLight`: `threadFixtureStage.ts:51-74`.

## 5. The amber eye pair: `eyes` on a beat (`lay.ts:92`; `EyePair`, `eyes.ts:16`)
`{ x, y, w?, depth?, pose?: 'open' | 'half' | 'shut', every?, offset?, appear?, leave?: { near, dx, dy?, secs? } }`. Scenery far back:
no hit box, and NO check in the lay, so these are yours to look at. Unset it is 24 px wide and scrolls at half his ground's speed
(`eyes.ts:38`), so on screen it drifts up to a quarter of a screen either side of `x`: lay it over open DARK backdrop that wide (the
picture's dark patch shows as a rim on a lit wall). `every` s between blinks (3.4 unset, 0 never); `appear`: not there until he is
within this many px, then it opens; `leave`: within `near` px it narrows and slides `dx`, `dy` px away and is gone.
Toy: `threadFixtureStage.ts:56` (half shut, blinking) and `:75` (opens as he comes, slides away).

## 6. A walker with no body: `walkers` on a beat (`lay.ts:96`; `BeatScript`, `beatScript.ts:15`)
For a beat that is heard and not seen ("far off, something shifts its weight": the threads swing once). `{ beat, prints: number[],
from?, every, easy?, moves: [{ steps: n } | { stop: s } | { stamp: true } | { half: true } | { rumble: true }], loop? }`. `every` above 0;
`easy` 1 or more; its moves may not walk off the end of `prints` (`checkBeatScript`, `beatScript.ts:47`). Its `beat` name must NOT be a
giant's: one writer a beat. Toy: `threadFixtureStage.ts:103`.

## 7. The toy rows (what "proven" looks like; none is a stage of the game)
| Row | What is on it | Tests | See it |
|---|---|---|---|
| 3-94 the giant | follow, under, closing + wall, 3 threads and 2 frogs on its beat | `src/game/gaitRow.test.ts`, `gaitFlight.test.ts`, `gaitCamera.test.ts`, `gaitDraw.test.ts`, `gait.test.ts`, `tools/inspect/gaitBots.test.ts` | stills `reference/qa-reports/ENG-33B/stills/`; shoot again: `node tools/engine/gaitshoot.mjs <out dir> <slot> [normal\|easy]` (the slot is a stage id that is NOT a direct level: 3-3 today, another once 3-3 is listed) |
| 3-95 the frog line | a bodiless walker, 4 frogs, the scatter | `src/game/frogLine.test.ts` | DEV page `?fixture=frogs`; `node tools/engine/frogshoot.mjs <out dir>` |
| 3-96 thread + eyes | every look, a climb, a fuse, `needsLight`, two eye pairs | `src/game/thread.test.ts`, `eyes.test.ts` | DEV page `?fixture=thread`; `node tools/engine/threadshoot.mjs <out dir>` |

## 8. Yours to prove on the level (no lay check covers these)
- **Its pace against his.** The toy's giant gains 84 px a footfall (105 px/s Normal, 93 Easy) and every bot tier follows it with no
  miss and no foot on him. A different `stride` or `stepS` has not been flown: run the bots on the level.
- **Room.** It is 445 px tall and about 700 px long; the toy's floor is at y 770 in a world 1400 high. The view never looks past the
  world's top, so a low roof or a short world cuts its back off upright. Upright, as it walks he sees its legs and belly, not its head
  (33B's "rough, named"): he reads the stop from the footfalls, the frogs and the threads, so give every stretch a thread or the frogs.
- **Where he is in the line.** A frog 5 prints back is about 840 px behind its newest print at stride 84: with `slots: [5, 7]` his
  place (6) is two upright screens behind its head.
- **The eye pair's backdrop** (section 5) and **the wall's place** (section 2).
- The giant's body, head, prints, shadow, wall and rubble are code stand-ins until the painted giant lands: not the level's to fix.
- When 3-3 becomes a direct level its own lock entry moves (it is 3-3's old rolled layout today): expected, name it; no other stage may.
