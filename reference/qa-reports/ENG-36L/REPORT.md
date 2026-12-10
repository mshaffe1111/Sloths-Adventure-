# ENG-36L: Dot carries the light (3-6's piece 1; any stage may lay it)

Branch `t-eng-36l` from main 717888b01 (forward only, every commit [skip ci]). Engine builder. Report written 10:58 AM ET, Thu 12-10.

**DONE (the lead's acceptance, 11:07 AM ET). Final code head b9408518d; this report's commit follows it.** Counts lines on the final code
(CHECKED by me): tsc EXIT 0; dotLamp.test.ts `# tests 9 # pass 9 # fail 0`; lampBots seeds 1-3: every tier both settings 3/3 to the
door, 0 strands, careful 6/6; drawcheck 3-89 alone both ways `PASS (54 s)`; veil calls with no lamp `sha256 863029bd3c23ba94` (= base);
lock `102/102 stages unchanged` (dcdc3f895; nothing since builds stages); flight.ts byte-identical; related tests `502/502` (43b350a48);
generalitycheck `97 engine files ... 26 known PASS`; artcheck PASS. Logs in `logs/`.

## Redo after the lead's look (10:59 AM ET), done at 11:05 AM ET on b9408518d
1. **Ground glare**: her light now has a floor at his feet (`LAMP.feet` 74 px under her; `lightField.ts` `floorFall`, `FLOOR_FALL`
   {half 60, at 0.35, gone 160}): 60 px under the floor line it is 0.35 of itself, so the light there reads 0.45 against 1.0 at his feet
   (the test checks it is at most half). The up and ahead reach are unchanged. The dark is cut from one baked picture per lamp shape
   (`zoneArt.ts` `fallPic`: the lamp's fall-off times a straight-line gradient, the light query's `floorFall` exactly). The full-light
   test for hazards (`inLampFull`) does not count anything under his floor line. The bots' rim test allows a landing up to 40 px under
   it, where her light is still over half. The pit's far lip still reads 1.0 in the pit still.
2. **Rim moss**: only the painted strip's own rounded end, 72 px before each pit's edge and 6 px over it, with its inner 26 px faded so the
   lip's grass shows behind it (`lampArt.ts` `RIM_END`, `rimEnd`: baked once per side).
Proof after the redo: dotLamp.test.ts `# tests 9 # pass 9 # fail 0`, now also checking that 60 px under his feet is at most half of
his feet (logs/dotLamp-head.txt). lampBots --seeds 1-3: the same as before, every tier to the door, 0 strands, careful 6/6
(logs/lampbots5.txt). drawcheck 3-89 alone, both ways: `PASS (54 s)` EXIT 0 (logs/drawcheck5.txt). The veil-calls hash with no lamp is still
`863029bd3c23ba94`. tsc EXIT 0. New stills: pics/1-light-shape-{upright,sideways}-after, pics/3-pit-rim-{upright,sideways}-after
(logs/shoot5.txt: darkest 0.15, the pit's far lip 1.0).

## The exact next step
**The lead looks at the stills in `pics/`** (both ways up, before/after, both settings) and the open points under "Rough, named" below,
then merges the piece into the engine line. For 3-6's level builder: lay `lamp: { x0 }` on the beat after the doorway (example below),
and lampCheck runs by itself as the level is laid. **ENG-36F** reads `host.lightAt(x, y)` (below) for the fern's glint.

## How a level lays it
One beat row, nothing else in the level (direct/lay.ts `Beat.lamp`): Dot carries the light from `x0` to `x1` (default: the world's end).
```ts
{ name: '2 the doorway', x0: 900, x1: 1600,
  dark: [{ x0: 900, x1: 15600, floor: LOW, glows: [...] }],     // the dark it lights (World 3's glowworm dark, as today)
  lamp: { x0: 1300 },                                             // after the glowworm climbs on: her light from here to the end
}
```
Crumbling shelves are a floor row: `{ x0, x1, y, thin: 30, crumble: true }` (the engine's 'fragile'). As the level is laid, `lampFaults`
(lampCheck.ts) refuses any hazard in the stretch that neither glows on its own (pits, crumbling shelves, a spore cloud with its clocked
light) nor is in her FULL light from his stand 200 px before it (both ways up): e.g. *"the ocelot at x 3420 in Dot's light is neither
glowing on its own nor in her full light 200 px before he reaches it (a blind jump)"*. A dark her light runs through never says the
fallback "Too dark? Stand still..." line (the lamp is its light).

## The light query (for ENG-36F and any piece)
`PieceHost.lightAt(x: number, y: number): number` (stagePiece.types.ts:104; engine.ts:7799): world px in, 0..1 out: exactly what the
veil shows there in the frame last drawn: 1 outside the dark or wholly lit, 1 - strength at its darkest (0.15 in her stretch). It counts
her lamp, his own glow and every other light in the veil's list (glowworms asleep/awake, clocked spores, lanterns, kit, flowers, a woken
sky and its shade, trunks, the pit rims' and shelves' own glows). Pure form: `lightAt(x, y, lights, strength, t, shade?, hero?)` in
`src/game/lightField.ts`; drawDarkness cuts its holes with the same profiles and placement (`HOLE_STOPS`, `placeHole`, `heroLight`).
Read it in a 'glow' draw for this frame's value (in a step it is last frame's); headless it is 1.

## What changed (file:line)
- `src/game/lightField.ts` (new): the light query; the three hole profiles as math ('soft', 'ring', and 'lamp': clear to its shape, gone
  a quarter further out); `placeHole` (a soft light's drift, unchanged), `heroLight`.
- `src/game/dotLamp.ts` (new): the shape (upright 220/120/320/280, sideways 360/160/200/220 from her, Easy x1.25), as one oval whose box
  is exactly those reaches; her place (over his front shoulder; on a vine one step up it, or down when he climbs down; under a root one
  step along it); `stepLamp` with a hard leash of 130 px from his middle; `lampLight` (her oval in the veil); `inLampFull`.
- `src/game/lampCheck.ts` (new): `lampHazards`, `selfGlows` (the one rule the draw and the check share), `pitsIn`, `seenBefore`, `lampFaults`.
- `src/game/lampArt.ts` (new) + `src/assets/w3-36/{rim-moss,crumble-shelf,glowworm}.webp` (the lead's cut, ccr-30301e37-pzupmq 7ea379be3):
  baked once at 2x drawn size (rim 30 px, shelf 50 px world).
- `src/game/pieces/lampPiece.ts` (new), registered last in `pieces/index.ts:36`: steps the lamp; `veil` (her oval + each rim's and whole
  shelf's own soft glow, culled to the view; caps the veil at 0.85); `dotLight` (Dot rests at her lamp; `DotLight.lamp` on); draws the
  painted rim moss and crumbling shelves ('world', under the veil), a shelf shivering before it breaks.
- `src/game/zoneArt.ts:701` drawDarkness: holes cut through `placeHole` + the baked pic for each light's edge (an oval when `ry`); hero
  hole through `heroLight`. Byte-for-byte the same calls on every veil with no lamp (proof below).
- `src/game/engine.ts`: `lightAt` (7799); the veil as drawn kept for it (`this.veil`, 8726-8810), the pieces' veil lights and cap
  (`piecesVeil`, 8782); the zone tip gate (2219, `zoneLineHushed`). `stagePiece.types.ts:104,147` (`lightAt`, `veil?`).
- `src/game/gen2/dark.ts:279,308` `lampLightsRim`: THE BOT SKILL: a rim whose landing is in her full light from the rim is no dark rim
  (the bots' dark stop, the rim watch and every dark check read darkRims). No live stage has a lamp, so nothing else moved (lock).
- `src/game/direct/lay.ts:161,201,267,325` (`Beat.lamp`, `Floor.crumble`, the stretch, `lampFaults`); `stageGenerator.ts:122`
  (`GeneratedStage.lamp`); `dotTips.ts:240` (`zoneLineHushed`); `dotLight.ts:56` (`lamp`); `pieces/index.ts` (`piecesVeil`, `lamp` reset).
- `src/components/dot/DotGuide.tsx:1603` + `dotGuide.css`: the glowworm on her sprite (`.dg-worm`, in her flipped box, on only while
  `DotLight.lamp`; its tail light a small CSS glow).
- Toy 3-89 `src/game/direct/lampHarness.ts`, `?fixture=lamp` (threadFixtureStage.ts:240): cave mouth, lamp from 520, dark ledges, cliff
  + vine, a 110 px pit with glowing rims and a flag, three crumbling shelves over a dip (a break costs time, never a life), the door.
- Tools: `tools/inspect/lampBots.ts` (every tier + careful), `tools/inspect/lampTrace.ts` (where each life went; `NOLAMP=1`),
  `tools/engine/lampshoot.mjs` (stills + the light query's darkest/brightest per shot), `tools/engine/veilcalls.ts` (the veil's calls,
  hashed), `tools/engine/veilsame.mjs` (screen stills at one frame: too noisy to prove, kept for its note). generalitycheck.ts now
  checks the five new engine files.

## Proof (every line CHECKED by me; logs in `logs/`)
| bar | counts line | log |
|---|---|---|
| 1 tsc | EXIT 0 | logs/tsc.txt |
| 1 tests RED on 717888b01 | `# tests 1 # pass 0 # fail 1` EXIT 1 (ERR_MODULE_NOT_FOUND lightField.ts: the test file copied into a base worktree) | logs/red-base.txt |
| 1 tests GREEN on head | dotLamp.test.ts `# tests 9 # pass 9 # fail 0` EXIT 0: shape both ways + Easy; floor ahead >=160; never black (darkest 0.15); leash <=130 through walk/turn/drop/vine up+down/root/respawn; toy lays clean; PLANTED dark ocelot named and refused, both settings (on his own floor: not named); engine both settings (off before 520, on after, one 'lamp' oval, cap 0.85, `DotLight.lamp`, leash up the vine, lightAt 1 headless); the stand-still tip hushed in her dark (engine walk: never said) | logs/dotLamp-head.txt |
| 1 related test files (50: dot*/piece*/lay*/registry/hunted/hush/thread/zone/dark/lantern/glow/fixture/tips/guide/artUse/artDress) | `# tests 502 # pass 502 # fail 0` EXIT 0 (on 43b350a48) | logs/subset.txt |
| 2 castBots every tier, both settings | kid, adult, child, middle: normal 3/3 + easy 3/3; expert normal 3/3: all to the door, 0 strands, 0 stuck notes; lives lost: middle normal 1 (the pit), all else 0. (No expert-Easy bot exists in CAST_BOTS.) | logs/lampbots3.txt |
| 2 gaitCareful never strands | careful normal 3/3, easy 3/3, 0 strands | logs/lampbots3.txt |
| 2 the flight unchanged | flight.ts normal all + easy all: base vs head byte-identical (183 lines each) | logs/flight-*.txt |
| 3 the lock vs 717888b01 | `lock: 102/102 stages unchanged` EXIT 0 (--layouts 16, on dcdc3f895; later commits touch no stage building) | logs/lock-base.txt, lock-head2.txt |
| 3 the veil on every stage with no lamp | base `600 veils drawn, 19455 calls recorded, sha256 863029bd3c23ba94`; head the same hash; PLANTED one number (0.97 -> 0.96) -> `sha256 333aeff33b35e1ab` | logs/veilcalls-*.txt |
| 3 drawcheck 3-89 alone, both ways | `PASS (58 s)` EXIT 0 (on 403942ab8) | logs/drawcheck4.txt |
| 3 artcheck / generalitycheck | `PASS` / `97 engine files ... 26 literals, 26 known PASS` | logs/artcheck.txt, generality.txt |
| 3 clipcheck | not run: no menu or pop-up moved (DotGuide gained a sprite piece, no text box) | |
| 4 look at it | 40 stills below, read by me; rough spots named | pics/, logs/shoot4.txt |

Why the screens could not prove "the live dark did not move": two runs of the SAME base at one fake-clock frame already differ
(3-1 upright 275,163 of 329,160 px; logs/veilsame-screen-noise.txt), so I proved the veil's own calls instead (above).

The pit (the lead's question, 10:27): every Normal tier lost lives at the first toy's 140 px pit and crumble gaps. The same runs with the
lamp row removed gave byte-identical deaths (lampTrace NOLAMP=1): the toy, not the lamp. flight.ts [dist]: a single jump pressed 70 px
early crosses 137. Relaid: pit 110, shelves 140 with 60 px gaps over a dip. Found on the way: the bots' dark model did not know her
light (every lit rim read "landing dark") -> `lampLightsRim`.

## Stills (`pics/`, 390x844 and 844x390 at 2x; `-before` = the lamp piece taken out: today's grotto dark)
1-light-shape, 2-vine-climb, 3-pit-rim, 4-crumble-cracks, 5-darkest; each `-upright`/`-sideways`, `-before`/`-after`, and `-easy-`.
The light query over each view: before darkest 0.10; after darkest 0.15 everywhere (never black), the hazard in each shot 1.0 (the
first crumble 0.875 upright: its glow plus her edge).
- **Light shape**: a tall soft oval upright, a long one sideways, the floor ahead and the drop below lit; Dot at his shoulder with the
  glowworm glowing on her back.
- **Vine**: her light runs up the vine ahead of him; the probe (logs/probe.txt) puts her sprite within 25 css px of her light.
- **Pit**: rim moss glows on both lips; the far floor is in full light 200 px out.
- **Crumble**: the painted shelves, cracks glowing; the dip under them visible.

## Rough, named (not hidden)
1. ~~Rim moss read as a long flat teal band~~: fixed in the redo (the strip's own end, 72 px, faded into the grass).
2. (ACCEPTED by the lead) **On a short climb she sits near his head, not a full step up**: she eases (9/s) and the toy's vine is short (246 px). The tests
   prove the place is a step up; on screen it is about 30 px over his head when he has just started.
3. (ACCEPTED) **The light oval's edge is visible as an oval** sideways (by design: full light inside, the faint glow outside), worth Matt's eye.
4. (ACCEPTED: the light never leaves him) **When she flies off to say a line, her light stays at her resting place** (her rest is the lamp; a line's spot is the guide's).
   Small, but the light and Dot can part for a line's length.
5. Not seen at drawn size: the pale dotted line the lead named on rim-moss's bottom edge.
6. Pokey's own "Seems to me we've been here." shows in a crumble still: the shoot teleports him back and forth (not in play).

## Found, not mine
- My first commit's trailer carries a model name (the session's own attribution; the lead allowed it, 10:24). Later commits do not.
- generalitycheck checks only its listed engine files: a new engine file is unchecked until someone adds it (I added mine).

## Learned
- To prove a draw did not move, hash the draw's calls, not screenshots: the real-clock weather makes two runs of one build differ.
- A new mechanic that changes what is "lit" must teach the bots' dark model (gen2/dark.ts darkRims) the same day, or every tier stops
  and jumps from standing.

## Minutes and cost
Start 10:08 AM ET; report 10:58 AM: about 50 min against 2 h 30. Cost: get_session does not report a dollar figure for this session.
