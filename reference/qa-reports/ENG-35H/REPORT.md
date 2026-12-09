# ENG-35H: 3-5's roof-rail hunter (the Old Thorn)

Branch `t-eng-35h` from `t-eng-34` at `c5d66fd1a441e5715cff180764be60b4c1f998a4`. Started 3:14 PM ET. (DRAFT: filled in as the bar runs.)

## EXACT NEXT STEP
(written at the push)

## What was built (file:line)
- **The kind, on the one state machine** (`src/game/predators/rail.ts`): `stepRail` :208 runs the kit's own phases (`rest` asleep :233, `hunt`
  wary and the search :247, `tell` :280, `act` the chase and the feeling tip :293, `recover` after a catch :325), and castPlay steps it
  in place of `stepPredator`. Its tell goes through `tellOf` (TELL_MIN holds), and the only box that hurts is the tip's touch inside
  `act` (`railHurt` :129), entered only out of a full tell. `hearRail` :145 (Easy x0.75), `inLight` :102 (the eye-light cone),
  `shortOfLight` :118 (it never enters a lantern's reach), `railFaults`/`railY` :36/:50, `checkRail` :80 (its fairness, called from
  `checkPredator`, `core.ts:108`).
- **Data**: `OLD_THORN` `predators/world3.ts:48` (Pitch 3's numbers) and in `WORLD3` :78; roster `predators/roster.ts` (habit `seek`,
  World 3's cast). Types: `PredatorDef.catch?: 'tangle'` and `rail?: RailDials` `predators/types.ts:131/:133`, `RailDials` :144,
  `RailState` :162, `Post.rail` :249, `PredatorState.rail` :309; `Enemy.kitRail`, `EnemyType 'oldThorn'` (`types.ts`); `fight.ts` TRAITS.
- **The bridge** (`castPlay.ts`): the head stands on its rail :151-153, `railers` :178, the setting set before anything is heard :202,
  `stepRail` :258, `railHurt` and the catch raised on the hurt :268-269 (`hurts[].catch: 'tangle'`), `hearRail` :293.
- **The lay row** `rails` (`direct/lay.ts`): `RailRow` :79, `Beat.rails` :136, laid and checked :216 (two points or more, left to
  right, in the world, its loop on the rail, its head on its loop; throws in lay.ts's style).
- **The art** (`src/game/railArt.ts`): `drawRailHunter` :126 (body along the rail, eye-light cut at the ground, tip and its shadow,
  head by mood, the tell's pull-back), `drawRailPulse` :208 (the edge pulse), `railLights` :249 (its eye-light is light in a dark
  zone's veil), `drawRailEyes` :264 (open eyes over the veil). Engine: `engine.ts:8376` (drawn before the animals; skipped in the
  animal loop :8383), :8681 (its lights), :8704 (eyes and pulse over the veil). The cone and each head are baked once.
- **The toy** 3-91 (`direct/railHarness.ts`; 3-96 is the thread toy's): a rail over a floor, two moss curtains, one lantern (a lure
  post `fear: 'lantern'`), registered with World 3's toys (`threadFixtureStage.ts` TOYS `thorn`). Stills: `tools/engine/thornshoot.mjs`.
