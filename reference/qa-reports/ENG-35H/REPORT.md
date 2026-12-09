# ENG-35H: 3-5's roof-rail hunter (the Old Thorn)

Branch `t-eng-35h` from `t-eng-34` at `c5d66fd1a441e5715cff180764be60b4c1f998a4` (checked free first). Started 3:14 PM ET. Every claim
below is CHECKED by me (ENG-35H) on the run named, with its log in `reference/qa-reports/ENG-35H/logs/`, unless it says REPORTED.

## EXACT NEXT STEP
The piece is done on its toy. Next is THE MERGE with ENG-35G (t-eng-35g), the merge box's job:
1. Keep one `catch?: 'tangle'` line.
2. In `CastPlay.tangled`, call `resetRail(def, s, easy)` (`predators/rail.ts:177`) for every member with `s.rail`.
3. Decide whether 35G's 'lantern' word joins `ways.ts inWorld`'s list (today the 'lure' way is dropped; the rail step reads `fears`
   directly, so the lantern works either way).
4. Re-run railHunter, railFlight and the toy's stills on the merged head, with 35G's tangle in place of the hurt.
Then 3-5's level lays `rails` rows (below).

## What was built (file:line)
- **The kind, on the kit's one state machine** (`src/game/predators/rail.ts`). `stepRail` :229 runs the kit's own phases, stepped by
  castPlay in place of `stepPredator`:
  - `rest`, asleep :254: it drifts its loop and sees nothing.
  - `hunt`, wary at a noise, and the search :268.
  - `tell` :301: the pull-back, through `tellOf`, so TELL_MIN holds.
  - `act` :314: the chase along the rail, and the feeling tip.
  - `recover` :346: after a catch.
- **The rules the step keeps.** The only box that hurts is the tip's touch (`railHurt` :132), only inside `act`, which it enters only out
  of a full tell (core.ts's rule).
  - `hearRail` :148: Easy hears x0.75.
  - `inLight` :105: the eye-light cone.
  - `shortOfLight` :121: it never enters a lantern's reach.
  - `railFaults` :39 and `railY`: the rail. It is a list of points, left to right; the head's y is always the rail's, so it cannot leave it.
  - `checkRail` :83: its fairness, called from `checkPredator` (`core.ts:108`).
  - `resetRail` :177: the catch's reset (below).
  - `POKEY_H` :28 = 89.1: his drawn height, the brief's unit.
- **Data.** `OLD_THORN` (`predators/world3.ts:48`, in `WORLD3` :80). Roster: `predators/roster.ts:12` (habit `seek`) and :31 (World 3's
  cast). Types (`predators/types.ts`): `PredatorDef.catch?: 'tangle'` (the same one line as 35G's) and `rail?: RailDials`, `RailDials`,
  `RailState`, `Post.rail`, `PredatorState.rail`. Also `Enemy.kitRail` and `EnemyType 'oldThorn'` (`types.ts:43`), and `fight.ts:232`
  (no stomp, no knock).
- **The bridge** (`castPlay.ts`):
  - the head stands on its rail :151-153;
  - `railers` :178;
  - the setting is set before anything is heard :202;
  - the step :258;
  - the hurt :268, and every hurt carries its def's catch (`hurts[].catch: 'tangle'`, ENG-35G's hook);
  - hearing :293.
- **The lay row `rails`** (`direct/lay.ts`): `RailRow` :79, `Beat.rails` :136, laid and checked at :216 in lay.ts's style (it throws).
  The checks: two points or more, left to right, inside the world, its loop on the rail, its head on its loop.
- **The art.**
  - `src/game/railArtData.ts`: files, cut sizes, world sizes against Pokey.
  - `src/game/railArt.ts`: loaded through `trackAtlas`. `bakeHead` :38 and `bake` :60 bake each state ONCE as it comes in: the head in
    each mood with its eyes set in its hollows, the open eyes alone, the body tile and its mirror, the tip.
  - `drawBody` :161: tiles along the rail, every other one mirrored.
  - `drawRailHunter` :189: the eye-light cut at the ground, the tip's shadow and the painted tip, the head.
  - `drawRailPulse` :284: the edge band. `railLights` :316: its light in a dark zone's veil, with a rim along its body. `drawRailEyes`
    :340: the open eyes over the veil.
  - Engine: `engine.ts:5032` (warmed at cast start), :8378 (drawn before the animals; skipped in the animal loop :8385), :8683 (its
    lights), :8706 (eyes and band over the veil).
  - Assets: `src/assets/w3-35/` (thorn-head, thorn-eye-open, thorn-eye-shut, thorn-tip, thorn-body). Catalogued: five rows
    `w3-35#thorn-*` in `reference/art/CATALOG-MASTER.csv`, emitted to `src/game/art/inventory/w3.json` (976 -> 981 rows, nothing else changed).
- **The toy 3-91** (`src/game/direct/railHarness.ts`; 3-96 was taken by the thread toy). A rail about 250 px over a floor, two moss
  curtains (lay.ts ferns: stillness.ts Cover), and one lantern (a lure post, `fear: 'lantern'`). It is registered with World 3's toys
  (`threadFixtureStage.ts` TOYS `thorn`, which lays the toy's lure post into its cast). Stills: `tools/engine/thornshoot.mjs`.

## The flown speeds (THE FLIGHT: `src/game/railFlight.test.ts`, RealPlay, the held arrow; railFlight-4.txt)
- **Pokey's real run is 285 px/s** (`physics.ts:17`, flown top 285), not the pitch's 200. A 230 chase is slower than him.
  **The lead's ruling, 3:43 PM:** Normal 300 (a little faster than him), Easy 170 (slower than him).
- **The race:** it sees him moving under it; the next lantern's light is 600 px on.

| setting | chase | tell | he reaches the light | its head behind him | margin | touched |
|---|---|---|---|---|---|---|
| Normal | 300 | 1.00 s | 2.23 s | 267 px | 0.89 s | no |
| Easy | 170 | 1.60 s | 2.23 s | 511 px | 3.00 s | no |
| Normal, the board's 230 (flown beside) | 230 | 1.00 s | 2.23 s | 346 px | 1.51 s | no |

- **Stop in the open mid-race:** the tip finds him. Its shadow shows 0.60 s Normal and 1.00 s Easy before the touch.
- **Into a curtain and let go:** lost (1.57 s / 1.63 s), searched, asleep again (7.10 s / 6.13 s), never touched. On Easy he is hidden
  before its 1.6 s tell ends, so it never chases.
- **The probe is the bot** for this piece: it walks, hides and gets chased, on the real engine, both settings.

## The bar
| # | item | counts line (copied) | log |
|---|---|---|---|
| 1 | rail tests, `src/game/railHunter.test.ts` (moods, rail, losing him, search, tip, fair, Easy, lay, toy cast, the tangle's reset) | `# tests 12 # pass 12 # fail 0` | rail-test-4.txt; after the move to src/game (CI's globs): `# tests 19 # pass 19 # fail 0` with railFlight and ciTests | tests-moved-1.txt |
| 1 | RED on base (the same test file run at c5d66fd1a) | `Cannot find module .../predators/rail.ts` `# pass 0` | rail-test-RED-on-base.txt |
| 1 | planted fault caught (test 1: a 0.3 s shadow, Easy hearing 1.2, a 260 px tip) | in rail-test-4.txt, test 1 ok | rail-test-4.txt |
| 1 | the flight, both settings | `# pass 3 # fail 0` | railFlight-4.txt |
| 2 | the whole suite (CLAUDE.md's command plus predators/*), run at 86138596 | see "The whole suite" below | tests-full-1.txt |
| 2 | predators/*, predatorCasts, predatorRoster, predatorWorld3, lureLay, castPlay, stillness, heroNoise, fight, art/inventory (whole files) | `# tests 111 # pass 111 # fail 0` | tests-pred-2.txt |
| 2 | art tests and rail tests after the art | `# tests 28 # pass 28 # fail 0` | tests-art-1.txt |
| 2 | tsc | clean (no output) at every commit | |
| 2 | generalitycheck (at 86138596) | `PASS` | generality-2.txt |
| 2 | knowncheck (at 86138596) | `PASS` | knowncheck-2.txt |
| 2 | artcheck | `PASS` | artcheck-1.txt |
| 3 | the lock vs c5d66fd1a (16 layouts x both settings) | `lock: wrote 3264 builds of 102 stages` / `lock: 102/102 stages unchanged` | lock-base.txt, lock-check.txt |
| 4 | drawcheck ALONE on the toy (3-91, upright and sideways, 4 spots) | `3-91 port ... 33 counted frames, 63 sites` / `3-91 land ... 32 counted frames, 79 sites` / `PASS (59 s)` | drawcheck-toy.txt |
| 4 | drawcheck ALONE, the gate (24 scenarios x 2) | `played 48 of 48 asked` / `PASS (1127 s)` | drawcheck-gate.txt |
| 4 | clipcheck | `PASS (83 known) (610 s)` | clipcheck-1.txt |
| 5 | stills, real game, 390x844 and 844x390, 2x, both settings | 16 a setting, `no page errors` `EXIT 0` | thornshoot-12.txt, thornshoot-12-easy.txt, pics/ |

Two test lines changed honestly: `predatorCasts.test.ts:23` and `gen2/lureLay.test.ts:36` count the kinds after World 1. A new kind
makes 10 into 11. No test was loosened, skipped or re-pinned.

## Stills (`pics/`, the real game on toy 3-91, Normal and Easy (`-easy`); painted art; 32 pictures)
In order: 1 asleep, 2 wary with its eye-light, 3 the tell, 4 the chase, 5 the tip's shadow, 6 the tip's touch (hp 5 to 4 through the
hurt path: ENG-35G's tangle replaces it at the merge), 7 the edge band asleep, 8 the edge band wary. Each is shot upright 390x844 and
sideways 844x390, at 2x. Logs: thornshoot-12.txt (Normal) and thornshoot-12-easy.txt.
- **Polish check:**
  - The three moods read from across the screen with the sound off: both hollows shut / one amber eye / both amber eyes and the light.
  - The roof-root shows along the roof in its rim light near the head.
  - The tip's shadow is a dark pool ringed in warm light, beating toward the touch, with the painted tip coming down through it.
  - The edge band is a soft COLD blue-violet glow from the head's side: wider and quicker wary than asleep, readable on both
    orientations (the lead's notes, 4:00 and 4:25 PM). Warm is the lanterns' alone.
  - Asleep it is seen in the dark: a faint cold rim round the head and the roof-root (baked once, drawn over the veil; the lead's
    4:25 note).
- **Rough, named plainly:**
  - In the dark the head is a dark painting: it reads by its glow and eyes, not its bark.
  - Sideways, a head hung high sits just under the HUD's progress bar: how high a level hangs its rail is the level's choice.
  - Dot's dark-zone line covers part of each toy still: it is the toy's dark zone, not the piece.
  - The cold rim is lit from ABOVE only (the lead's 4:30 note, put in at 5:09 PM): only the upper edges catch it, soft, fading down
    its height, so it reads as moonlight, not a neon outline. The body's is fainter (0.28) than the head's (0.6 asleep).
  - The Normal stills (no suffix) are the 5:09 PM retake with that rim (thornshoot-13.txt). The `-easy` stills are from 4:44 PM, with
    the rim before it: the only difference is that rim.
  - The drawcheck's four spots on the toy met it asleep, not hunting. Awake it adds about 4 draws a frame: the cone, the tip's slice,
    the shadow's fill and stroke, and the eyes over the veil. Each is a baked picture or a single path.

## What was CUT
Nothing from the brief. Not built (not mine): the tangle itself and the lantern (ENG-35G), the noise rings (35G), dry-leaf ground (35G).

## How a level lays it (the row)
In a beat:
`rails: [{ kind: 'oldThorn', pts: [{ x, y }, ...], at, loop: [x0, x1] }]`
- `pts`: the roof path, left to right. Hang it about 250 px over the floor: the head is 1.5 Pokey tall, and the tip reaches 220 px
  under the rail.
- `at`: where the head starts, asleep.
- `loop`: where it drifts asleep.

Its covers are the beat's `ferns` (or any stillness.ts Cover). Its lanterns are lure posts with `fear: 'lantern'` (ENG-35G's lantern row).
Until that merge, a stage's `proto.cast.lures` lays them. Place lanterns so the race from a tell is won by running: about 600 px or
less ahead of where it can see him (the flown margin 0.89 s Normal at 600 px).

## For the merge (ENG-35G)
- `PredatorDef.catch?: 'tangle'` is the same one line on both branches. Keep one.
- The hunter's own reset on a tangle is `resetRail(def, s, easy)` (`predators/rail.ts:177`): asleep on the nearest point of its loop,
  tip up, no search, a full cool. Call it from `CastPlay.tangled` for every member with `s.rail`.
- `ways.ts inWorld` drops the 'lure' way, because 'lantern' is neither a creature nor a zone kind. The rail step reads `fears`
  directly, so the lantern works either way. 35G's word decides whether `lure` stays on its list.

## Found, not mine
- The board's pitch counted Pokey's run as 200 px/s; it is 285 (`physics.ts:17`).

## Learned
- "Pokey heights" in a brief are his DRAWN height (89.1, the catalog's `pokey_units`), not the 48 px hurt box. Check the unit before
  sizing a reach.
- A dark zone's veil hides anything drawn in the world. A hunter in the dark must be a light (`railLights`) and draw its eyes over the
  veil, as World 3's watcher does.

## The whole suite
- Run: CLAUDE.md's test command plus `src/game/predators/*.test.ts`, on 86138596 in a clean worktree, started 4:36 PM.
- At the push (5:05 PM) it was STILL RUNNING: 1587 top-level results, one `not ok`.
- That one is `ciTests.test.ts` (not ok 717). My two test files sat under `src/game/predators/`, which no workflow runs. Fixed at
  8d21f859 by moving them to `src/game/` (railHunter.test.ts, railFlight.test.ts); ciTests passes there: `# tests 19 # pass 19 # fail 0`
  (tests-moved-1.txt).
- Since 86138596 only `railArt.ts`'s rim alpha, the move and this report changed. The final counts line goes to the lead when the run
  ends (logs/tests-full-1.txt).

## Hours and cost
Started 3:14 PM ET; checkpoint 1 at 3:42 PM; art in at 3:51-4:06 PM; pushed by 5:14 PM: about 2 h against the 2 h budget. Cost:
get_session shows no usage figure for this session, so the cost is not visible to me.
