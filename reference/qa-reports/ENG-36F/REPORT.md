# ENG-36F: THE FERNS (3-6's pieces 2-5) — report

**FINAL CODE HEAD: `ab12f1a41`** (the branch's last commit adds only this report and its logs). Counts on it, CHECKED by ENG-36F:
tsc clean · `fernPiece.test.ts` "# pass 8 / # fail 0" · `fernBots.test.ts` + hud tests + `artUse.test.ts` "# pass 40 / # fail 0" ·
clipcheck "PASS (83 known)" · artcheck "PASS" · drawcheck 3-88 alone both orientations "PASS" (on the rock-face head; the later commits
change only the HTML chip/card and the pop-up's layer) · lock "102/102 stages unchanged" (painted head; later commits draw only) ·
fernBots seeds 1-3 every tier both settings "3/3 passed to the door, 3/3 through the path fern door, 0 strands" · 14 planted faults RED.
The full unit suite (started on `ac0a547a6` for the record, not finished when this was written: 1622 tests in, 0 red) is the merge box's.

**EXACT NEXT STEP (the 3-6 merge box with ENG-36L):** in `src/game/engine.ts` `startFerns()` (:10476) replace the default light
`this.fernLight = ringLight(...)` with 36L's `PieceHost.lightAt(x, y)` (0..1, glint at >= `FERN.litAt` 0.5). 36L's value is this frame's
only in the 'glow'-layer draw (in step it is last frame's): either read it there or accept a one-frame lag on the glint's edge (the glint
fades over 0.3 s, so a frame's lag does not show). Then re-run `src/game/fernPiece.test.ts`, `src/game/fernBots.test.ts`,
`npx tsx tools/inspect/fernBots.ts --seeds 1-3` and `node tools/engine/fernshoot.mjs <out> normal` (the stills). Nothing else waits on it.

Branch `t-eng-36f` from main `717888b01`, forward only, every commit `[skip ci]`. FINAL HEAD: see the last commit on the branch (this
report is committed on it; the code head is `ac0a547a6` plus this report and its logs). Started 10:07 AM ET, report 11:1x AM ET, 12-10.

## How a level lays it (data only: `src/game/direct/lay.ts`)

```ts
// in a beat of a direct level:
searchFerns: [
  { x: 780,  floor: 770, holds: 'wrong', say: 'Not that one.' },          // dew flashes as a light comes over it; crouch: a leaf puff + the line once
  { x: 1010, floor: 770, holds: 'rude',  say: 'Bless you, fern.' },       // the same, and a warm sneeze puff
  { x: 1236, floor: 770, holds: 'thing', thing: 'locket', name: 'locket', door: true }, // GLINTS while lit; found: it parts and its hollow opens
],
hollows: [
  { x0: 1300, x1: 1900, floor: 770, top: 580, roof: 330, way: 'fern' },   // the door's pocket room (here the way on): mouth at x0, 64 px past the door fern
  { x0: 2600, x1: 3200, floor: 770, top: 628, roof: 610, way: 'curtain', shut: true, mouth: 'right' }, // an optional room behind a moss curtain row at its mouth
],
// and on the layout:  count: { one: "Grandma's thing", many: "Grandma's things" }   (the counter's chip and the end card)
```
`thing` is one of Grandma's seven painted things by id (`fernPiece.ts THINGS`: thimble, spectacles, buttontin, brooch, locket, yarn,
hairpin; the lay refuses any other) and `name` its words (Matt's, not answered yet: the data carries them). A `'thing'` fern is a hidden relic: the relic_hunt goal counts it exactly as before (the goal's quota is the stage's `targetCount`; the chip
and end card count EVERY thing on the stage, path and optional: "1 of 2"). `door: true` needs a hollow whose mouth is `FERN_DOOR.gap` (64) px
past it. The lay refuses, naming the beat: a door fern with no hollow, a fern hollow with no door fern, a curtain hollow with no curtain at
its mouth, a room under 142 px inside, a fern on no floor. The words in `say` and `count` are the level's (Matt's); the toy's are test words.
Easy: Dot's "Hmm, that fern..." (perched ON the right fern) after 1 walk-past; Normal after 2.

## What changed (file:line)
- `src/game/fernPiece.ts` (new, pure): `FERN` :55 (litAt 0.5, reach 64, stand 50, passes Easy 1 / Normal 2), `LightQuery` :53, `stepFern`
  :118 (a glint + help, b dew, c part, d puffs), `stepCover`/`inHollow` :160-170, `ringLight` (the default light: zones.ts litRing) :179.
- `src/game/fernArt.ts` (new): the painted fern, hollow mouth, leaf puff (a warm copy baked once for the sneeze), small hollow and rock face
  (all baked once; NOTHING drawn until loaded); the glint, dew, shake, parting (two halves swung from the middle); the cover: a wobbling,
  feathered outline that follows the room, the rock face drawn once into it at its bake, the fern door's mouth left open.
- `src/game/direct/lay.ts`: rows `searchFerns` :167, `hollows` :175, layout `count`, `FERN_DOOR` :179, `fernRooms` :409 (the rock and a
  kit room per door), the kit's platforms laid only when a fern door exists :358 (no other stage's build changes: the lock).
- `src/game/puzzleKit.ts`: piece `{ kind: 'fern', find }` :125 and gate look `'fern'` :70; `src/game/puzzlePlay.ts`: the fern piece's
  output (its find collected) :565, built :396, `drawFernPassage` (the painted mouth) :2141; `src/game/puzzleCheck.ts`: its output :352.
- `src/game/engine.ts`: `startFerns` :10476, `stepFerns` :10491, `drawFerns` :10528; calls :1225 / :3757 / :8402; the rooms' back walls
  before the kit's back layer :8371; the covers in front :8635; `countChip` :7676; stats `found`; the guide view's `fernHelp`.
- `src/game/dotGuidePerch.ts` :160 (the fern help perches ON the right fern), `src/game/dotGuideView.ts` (`fernHelp`).
- The count: `src/components/hud/VineHud.tsx` :436 (chip under the counter's "+1"), `hud.css` `.vh-count-chip`, `GameHUD.tsx`, `App.tsx`
  (prop; the DEV `__win` card carries a "Grandma's things 1/2" chip so the screen check judges it), `StageCleared.tsx` :177, `badges.ts`.
- Types: `stageGenerator.ts` (`searchFerns`, `hollows`, `countWords`), `types.ts` (`Collectible.searchFern`).
- Toy 3-88: `src/game/direct/fernHarness.ts` (`?fixture=ferns`, `window.__play('3-88')`), its own relic_hunt goal in `threadFixtureStage.ts`.
- Bots: `tools/inspect/firsttimer.ts` `FERN_SKILL` :334 and `fernPlan` :3490 (a GLINTING fern ahead: beside it, crouch till found), fern
  door rooms no longer "placed past" :3733; the careful player `tools/inspect/plainBots.ts` :202; runner `tools/inspect/fernBots.ts`;
  stills `tools/engine/fernshoot.mjs`.
- Art: `src/assets/w3-36/{fern,hollow-mouth,leaf-puff,hollow-small,rock-face}.webp` and the seven `thing-*.webp` (the lead's hf36 at
  7ea379be3 / 88c12a804), rows `w3-36#*` in `reference/art/CATALOG-MASTER.csv`, inventory re-emitted, artcheck PASS.
- Grandma's things (the lead, 11:10 AM: words were a stand-in): `src/game/thingArt.ts` (each icon's url by id); the find's pop-up: the
  icon rises out of its fern over "GRANDMA'S <NAME>!" (`fernArt.ts drawFoundThing`, drawn over the hollow's rock); the counter's chip:
  the icons on a row under "Grandma's things 1 of 2", dim until found, each named for the reader; the end card: the same icons under the
  count, the label on two lines where it must (`ClrParts.tsx` ChipSpec `icons`/`wrap`, `index.css` `.clr-chip-icons`, `span.wrap`).

## Proof (CHECKED by ENG-36F; logs in `reference/qa-reports/ENG-36F/logs/`)
| bar | counts line | log |
|---|---|---|
| 1 tsc | clean (no output), final head | — |
| 1 tests a-e on head | `fernPiece.test.ts` "# pass 8 / # fail 0"; `fernBots.test.ts` "# pass 3 / # fail 0" | fernPiece-test.txt, fernBots-test.txt |
| 1 RED on 717888b01 | "# tests 2 / # pass 0 / # fail 2" | red-on-base.txt |
| 1 each check bites | 14 planted faults, each RED (the last three: the thing-id lay check off, the pop-up never starting, the chip without icons) (glint off, help Easy 2, perch off, dew off, door never opens, cover never fades, lay check off, no line, rude as wrong, no chip, bot skill off) | planted.txt |
| 2 toy: castBots every tier both settings, seeds 1-3 | every row "3/3 passed to the door (no rescue), 3/3 through the path fern door, 0 strands", 0 stuck-clock notes; careful both settings 3/3, never stuck | fernbots-1-3.txt |
| 2 the toy's step, flown | the 160 px roof step wanted a double jump (flight.ts rise: single hold best 123, worst spot 84, both settings): now 55/50/55 | — |
| 3 lock vs 717888b01 | "lock: 102/102 stages unchanged" (16 layouts x 2 settings) on 72360328c and on the painted head | lock-72360328c.txt, lock-final.txt |
| 3 drawcheck 3-88 alone, both orientations | "played 2 of 2 asked ... PASS" (first head, painted head, rock-face head) | drawcheck-3-88-*.txt |
| 3 artcheck / generality | "PASS" / "92 engine files ..., 26 literals, 26 known ... PASS" | — |
| 3 clipcheck | "PASS (83 known)" (final code head; the card carries the chip with its icons) | clipcheck.txt |
| full unit suite | started on ac0a547a6 for the record; 1622 tests in, 0 red when this was written (the merge box runs it on the merged head) | — |

## Stills (`stills/`, upright 390x844 and sideways 844x390 at 2x; sheets `port-sheet.jpg`, `land-sheet.jpg`)
`card-port.jpg` / `card-land.jpg`: the end card's chip with the two icons (locket found, thimble dim). 1 dew vs glint · 2 glint steady · 3 the rude fern's sneeze puff · 4 the door fern parting, the locket's icon rising · 5 parted, the painted mouth open, the chip
"Grandma's things 1 of 2" with its icons · 6 stepping in, the cover up · 7 inside, the cover gone, the painted small hollow. The lead opened port 2, port 5
and land 5 and accepted them (REPORTED by the lead, 11:0x AM).
**Rough, said plainly:** shot 1 has the stage's own Dot card up (the real game's; the lead: fine). The wrong ferns are dim until their
glowworms wake (that is the decoy; Dot's lamp changes it). The parting is a code swing of the one painted fern, not a painted frame.

## Not done (and why)
- The icons are each named for the reader (alt text), not printed under each icon on the chip and card (no room at 390 px); the pop-up
  prints the name ("GRANDMA'S LOCKET!") under the rising icon.
- The glowing mushrooms trail, rim moss, crumble shelf and the big grotto backdrop are not mine (36L / the level).

## Found, not mine
- A stop at a toy's spawn wakes every sleeping glowworm up to 1,050 px ahead (zones.ts GLOW_REACH), so a wrong fern's dew can flash before
  he is there to see it. A level that teaches the decoy puts its wrong ferns past that reach, or Dot's lamp (36L) carries the light.

## Learned (for the next engine builder)
- The bots pass a kit room by being PLACED past it (firsttimer puzzleWait): a door they must open themselves has to be exempted there, or
  every bot "passes" a door it never opened.
- `artUse.test.ts` reads a literal piece name anywhere in code as "drawn": my 'sneeze' beat matched the flour-sneeze piece. Name beats so
  they cannot collide with a piece.

## Hours and cost
About 1 h 10 of the 2 h 30 budget (10:07 to ~11:15 AM ET), most of it on the painted-art rounds and the cover. Cost: get_session does not
show a dollar figure for this session (REPORTED as unknown).
Commit trailers: my first commit (72360328c) carries the harness's Co-Authored-By trailer; the lead said leave it.
