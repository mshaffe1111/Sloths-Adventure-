# ENG-W5E: 5-4's pieces, the musical web (leaf pads in a tune, silk line, far bell, bowing spider, swing onto a leaf)

**STATE:** DONE, 12-22. Code head cb125f98e74a16d253bf1d7c0f7034a23a9c73fa (this report is the commit after it). ENG-W5JOIN has it for J5.
**EXACT NEXT STEP:** none in this lane; what is left is under Owed.

## THE TAKE LINE: f0c7c1936af189a595b405e5384be6ddd3c9670f (12-22, written 9:42 PM ET)
Main 88d80496d, then ENG-LIGHT's line to 6e4744773, then one commit of mine. Take that hash, or the commit with this report on it; never the tip of t-eng-w5e, which stands on an older base.
Not one of the release's files is touched (paintcheck.known.json, package.json, whatsNew.ts, curate.ts), nor w5Draw.test.ts, w5FeastLook.ts or level53.ts: of 5-3 nothing changes but the shared climb trunk (protoArt.ts). ENG-LIGHT's files are byte for byte 6e4744773's.

**Against main, reports aside** (ENG-LIGHT's and mine):
```
 src/assets/backdrops/w5-sky.webp        | Bin 23610 -> 12702 bytes
 src/assets/backdrops/w5dusk1-far.webp   | Bin 249694 -> 244880 bytes
 src/assets/backdrops/w5dusk1-midup.webp | Bin 0 -> 89962 bytes
 src/assets/backdrops/w5dusk1-near.webp  | Bin 182386 -> 226366 bytes
 src/assets/backdrops/w5dusk1-sky.webp   | Bin 49482 -> 24060 bytes
 src/assets/backdrops/w5dusk2-mid.webp   | Bin 290986 -> 343686 bytes
 src/assets/backdrops/w5dusk2-midup.webp | Bin 0 -> 84890 bytes
 src/game/artUse.allow.json              |  48 ---------------
 src/game/artUse.test.ts                 |  18 +++++-
 src/game/cameraFollow.ts                |   2 +
 src/game/direct/lay.ts                  |   4 +-
 src/game/direct/level54.ts              |   8 +--
 src/game/engine.ts                      |  62 +++++++++++++------
 src/game/gapMist.test.ts                |  90 ++++++++++++++++++++++-----
 src/game/groundPaint.ts                 |  12 +++-
 src/game/leafPick.ts                    |  24 ++++++++
 src/game/leafSprites.ts                 |  25 ++------
 src/game/lightRow.test.ts               |  42 +++++++++++++
 src/game/narrowBank.test.ts             |  13 ++++
 src/game/paintedBackdrops.ts            |  42 +++++++++----
 src/game/protoArt.ts                    | 112 ++++++++++++++++++++++++++++------
 src/game/scenery.ts                     |  70 +++++++++++++++++----
 src/game/trunkTops.test.ts              |  48 +++++++++++++++
 src/game/types.ts                       |   6 +-
 src/game/w5Art.ts                       |  30 +++++++++
 src/game/w5GapMist.ts                   | 226 ++++++++++++++++++++++++++++++++++++++++++++------------------------
 src/game/w5LightLook.ts                 |   2 +-
 src/game/w5Looks.test.ts                |  20 ++++++
 src/game/w5Pads.test.ts                 |  84 ++++++++++++++++++++++++++
 src/game/w5Pads.ts                      |  35 ++++++++++-
 src/game/w5PadsLook.ts                  | 304 ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++--------
 src/game/w5Play.ts                      |  37 ++++++++++--
 src/game/w5SeamData.ts                  |   6 +-
 tools/art/artuse.mjs                    |   6 +-
 tools/art/leafuse.mjs                   |  24 ++++++++
 tools/art/w5/mend.py                    | 148 +++++++++++++++++++++++++++++++++++++++++++++
 tools/art/w5/seams.py                   |   7 ++-
 tools/art/w5/skyjoin.py                 | 136 +++++++++++++++++++++++++++++++++++++++++
 tools/art/w5/trunksup.py                | 296 +++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
 39 files changed, 1719 insertions(+), 268 deletions(-)
```
**Against 6e4744773** (mine alone):
```
 reference/qa-reports/ENG-W5E/look54/after-upright-final.jpg  | Bin 0 -> 826288 bytes
 reference/qa-reports/ENG-W5E/look54/all-sideways.jpg         | Bin 0 -> 951195 bytes
 reference/qa-reports/ENG-W5E/look54/all-upright.jpg          | Bin 0 -> 683866 bytes
 reference/qa-reports/ENG-W5E/look54/easy-sideways.jpg        | Bin 0 -> 1002121 bytes
 reference/qa-reports/ENG-W5E/look54/easy-upright.jpg         | Bin 0 -> 996304 bytes
 reference/qa-reports/ENG-W5E/look54/evening-late.jpg         | Bin 0 -> 212414 bytes
 reference/qa-reports/ENG-W5E/look54/mist-under-webs.jpg      | Bin 0 -> 402764 bytes
 reference/qa-reports/ENG-W5E/look54/vine-turn.jpg            | Bin 0 -> 137344 bytes
 reference/qa-reports/ENG-W5E/look54/webs-easy-sideways.jpg   | Bin 0 -> 761257 bytes
 reference/qa-reports/ENG-W5E/look54/webs-easy-upright.jpg    | Bin 0 -> 671998 bytes
 reference/qa-reports/ENG-W5E/look54/webs-normal-sideways.jpg | Bin 0 -> 596413 bytes
 reference/qa-reports/ENG-W5E/look54/webs-normal-upright.jpg  | Bin 0 -> 617062 bytes
 src/game/artUse.allow.json                                   |  48 -------------------
 src/game/artUse.test.ts                                      |  18 ++++++-
 src/game/cameraFollow.ts                                     |   2 +
 src/game/direct/lay.ts                                       |   4 +-
 src/game/direct/level54.ts                                   |   6 +--
 src/game/engine.ts                                           |  25 +++++++---
 src/game/leafPick.ts                                         |  24 ++++++++++
 src/game/leafSprites.ts                                      |  20 +-------
 src/game/protoArt.ts                                         |  63 ++++++++++++++++++++++--
 src/game/types.ts                                            |   6 ++-
 src/game/w5Art.ts                                            |  30 ++++++++++++
 src/game/w5Pads.test.ts                                      |  84 ++++++++++++++++++++++++++++++++
 src/game/w5Pads.ts                                           |  36 ++++++++++++--
 src/game/w5PadsLook.ts                                       | 185 ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++-----------
 src/game/w5Play.ts                                           |  25 ++++++++--
 tools/art/artuse.mjs                                         |   6 ++-
 tools/art/leafuse.mjs                                        |  24 ++++++++++
 29 files changed, 485 insertions(+), 121 deletions(-)
```
**THE ONE CLASH WITH 4-9 (aac81adbc6ee79581d049d29a62e3939037aa78f): src/game/engine.ts, one line, the import from './scenery.ts' (line 87).** Both sides are kept: 4-9 adds `stripsFoot`, ENG-LIGHT's half of this line adds `lightSeen`; neither replaces anything. The line is:
```
import { renderScenery, stripsFoot, renderOverlay, takeVignette, takeVignetteUnder, renderDrift, setCanopy, setLightBackdrop, lightSeen, startLightBackdrop, setBackdropStop, setReveal, setWeatherAvoid, lookFor } from './scenery.ts';
```
Everything else merges by itself. 4-9's other hunks in engine.ts are the spire's own (its release as a stage starts, renderSpire, drawCollectibles' `exit`); mine are the camera's frame with a foot (Box.foot) and World 5's drawing: they do not meet. scenery.ts, which both change, merges with no conflict. CHECKED in a side folder with that line: type check clean; 148 of 148 in the nine spire files, w5Pads, gapMist and cameraFollow. NOT checked: 4-9 or 5-4 on the page with the two together, nor the rest of the tests: the join's.

**What b8743eed1's code had passed** (in my tree on main, d8ff01746; logs/final-b8743eed1): 1,247 of 1,247 tests in the 127 files the change touches; the lock on 16 layouts, 3,264 builds, 101 of 102 stages unchanged, 5-4's platforms alone moved, on purpose; drawcheck 5-4 PASS in both shapes (6.62 of 7.5 full-screen pictures at most); paintcheck, all World 5 on 2 layouts, PASS, nothing new; build PASS. The whole suite was stopped on the lead's word after 8 of its 24 parts: 2,390 tests, 0 red, NOT finished.

## 5-4's look, the lead's five faults (12-22, written 7:00 PM ET)
Matt rejected 4-9 as thrown together; the lead sent 5-4 back with five faults. Stills: `look54/` (all-upright, all-sideways: before and after at the same seconds of the same play; after-upright-final: with the level mist; easy-upright, easy-sideways: a whole Easy play).
- **The band over the pit**: `protoArt.ts` drawGround shaded a pit from lip to lip down to a low pier's top, over open air. World 5 no longer shades a pit with no floor under it (`openBeside`).
- **The leaves** (`w5PadsLook.ts`): open = his glide leaf, deep green, pale rim; folding = yellow; shut = small and dark; HIS NEXT (`W5Pads.hisNext`) = a gold rim and a soft gold light, always onward (tested over every leaf, planted RED with the old rule). A haze behind the leaves only; a lit lantern on the far bark; webs he is not at stand back.
- **The camera** (`Box.foot`, `PADS.foot` 0.71): upright, the lowest leaf stands 71% down the view; the far bark comes in as soon as it fits.
- **Nothing hangs on nothing**: every bough of 5-4 hangs by silk (`Floor.hung`), two mossy stumps for the lump of earth (`Floor.stumps`), the vines come down from over the screen.
- **The climbs, every World 5 stage**: World 5's own painted trunk (`w5Art.ts` drawW5Trunk), its light by `barkAt`. Looked at in 5-1, 5-2, 5-3 upright.
- **The pit's dark** is ENG-LIGHT's (`w5GapMist.ts` LOW), told where the webs hang (`W5Play.webSpans`).
- **The painted bank under a web** lies in a dusky shade (`w5PadsLook.ts` bankVeils), on both settings, behind any real floor; the real moss is lit (`Platform.lit`). **The web he is at**, not the first that fits, is framed and lit (`W5Pads.frame`).
- **FOR THE JOIN, A CHECK CHANGED** (`tools/art/artuse.mjs`, `leafuse.mjs`): it called leaves of the leaf sheet unused because the title's and the map's falling leaves are picked by number, not by name. Now it runs that very pick (`leafPick.ts`, moved out of `leafSprites.ts` unchanged) over every number the title can make, and credits only what comes back, only while `TitleScene.tsx` draws by it; World 7 is credited nothing by number. Plants: the big set out of the mix, and a title that draws no painted leaves: each RED. The unused list lost 8 names and gained none; no picture changed (208 recorded leaves of Worlds 1 and 7 the same before and after).
- Method: a play's still every 3 s, laid beside the same second of the old one, shows what a single still hides (the camera jumping at 52 s, the mark behind him at 57 s).

## For the level builder (read first): each piece, one row, its limits, what must never be set
Rows on a `DirectLayout` beat (`src/game/direct/lay.ts`); rules, numbers and faults in `src/game/w5Pads.ts`; worked rows to copy in
`src/game/direct/webHarness.ts`. The maker THROWS on a bad row and says why. Numbers are the rule: never change them for one level.
- **Leaf pads** `pads: [{ id: 'three', at: [{ x: 1078, y: 850, n: 0 }, { x: 1228, y: 795, n: 2 }, { x: 1378, y: 740, n: 4 }] }]`, in the order he
  WALKS them (x a leaf's middle, y its top). 2 to 6 leaves, at most 5 notes. `with: true` on a leaf opens it together with the one before
  (two at most). `n` is a rung 0 to 9 of a five-note ladder: 0 D, 1 E, 2 F#, 3 A, 4 B, 5 to 9 the same an octave up; nothing on it clashes.
  Limits: middles 88 to 176 apart across, 64 up or down; a higher leaf never has a lower note; hard bark within 90 px of the first and
  last leaf's edges and within 64 up or down (or a liana 110 to 340 away: found by itself, and the times grow to suit its swing); at most
  638 px from him at the lip to the far edge, so an upright phone shows it whole (five leaves about 108 apart, six about 88); a flag within
  900 before it over a deadly drop, or the whole group inside one room (its door is the flag). Nothing else in a leaf's space or on his head there.
- **A low road under a web or a swing needs a way up at BOTH ends** (`climbs: [{ x: lip + 24, top, bottom }]`): he who falls short turns round to try again,
  and with only a wall there he stands hopping at it (toy 5-73, a child bot on release 0.10.18's engine: 9.9 s, set on). The maker does not check it.
- **Every song climbs.** With every leaf shut, a double jump and the held leaf carry him 693 px over a level gap (Easy; 629 Normal), so the maker
  refuses a web from bark to bark that can be flown over. Across, and how much higher its far bark must stand: 350, 159; 434, 122; 452, 114;
  500, 94; 553, 69; 602, 46; 638, 30.
- **A web beside a liana can be passed with its leaves shut, and the maker does NOT check it** (flown: `logs/swingflight.txt`, `tools/engine/swingflight.ts`).
  LEAVING by a swing he carries about 1,290 px past the liana to bark 160 under its foot, 1,157 to bark level with it: no web is wide enough,
  so make it the pretty way and hang nothing the level needs on it. COMING to a swing: the farthest the liana's middle can be from the bark's lip
  and be caught, by its foot over that bark, Normal / Easy: 0, 720 / 780; 40, 636 / 692; 80, 544 / 604; 120, 452 / 512; 160, 356 / 432; 200, never / 308;
  240, never / never. Bark a little past the leaves (over 90 px) counts as a liana's web too: hold it to the bark numbers above yourself.
- **Echo** `{ id: 'answer', echo: 'call', at: [{ x, y }, ...] }`: as many leaves as its source, no notes of its own, same height order. The
  FAR leaf opens first; the song comes toward him; all stand open together at its last note.
- **Ring the bell** `ring: { line: 'doorbell', rounds: 1 }` on a group, and `silkLines: [{ id: 'doorbell', x: 790, top: 420, bottom: 795 }]` over the
  bark before it. The line's foot 80 to 128 over that bark. Shut and silent until pulled; begins at note 1 as it lets him go; 1.2 s more on
  every leaf; rung while it plays, another round follows. Never: a line so far from the lip that a calm walk misses the first leaf (throws).
- **Silk line** `silkLines: [{ x: 1250, top: 470, bottom: 880 }]`: holds 2.4 s (Easy 3.2), stretches 70, lets go straight down; a flick only lets
  go. Limits: at least 160 long, 120 px from any liana or other line, a floor within 320 under its foot. It is not in the stage's own
  lianas, so no reach check counts it. Never: as the way across.
- **Far bell**: no row. Any silk line touched or brushed rings it, at most once in 2 s, with a ripple up the web. Costs nothing.
- **The spider who bows** `bow: { x: 2050, floor: 850 }`, one a level, hard bark from 240 before it to 60 past it, 610 is better.
  It starts down when he is within 610. The first time he is within 240 on that bark HE STOPS BY HIMSELF, about 2.5 s, until the bow is done; a
  thumb still held carries him on; a jump, the other way or a fresh press frees him that frame; once only. No creature within 640 across and 400
  up or down (the maker throws). Once he has stopped it ALWAYS finishes, wherever he goes (it draws up over his head as he passes), unless he is more
  than a screen off; `bow` comes about 2.5 s after he stops. He who never touches the ground in the stopping place scares it up, and `bow` never comes.
- **A quiet place** `quiet: [{ x0: 5200, x1: 6400, line: 'lullaby.thorn', at: 5800, once: true }]`, any level: the music sinks over 2 s, the forest stays, one line
  plays alone, once, when he is within 220 of `at` (default the middle) or once the moment `on` has come; walking out brings the music back.
  At least 640 across, clear of any other. The line waits till he has been inside 2.25 s (640 px at a run). Lines: `lullaby.rain`, `.thunder`,
  `.thorn`, `.home`, `grandma`, `pokey` (src/audio/phrases.ts). How loud: `QUIET_LINE_LEVEL` there.
- **No drum:** `tempo: { ..., silent: true }` keeps the lianas on their bar and the drum unheard. Any web level with lianas wants it.
- **Story lines** can wait `on` these moments: `pads:<id>:heard` (a round played through while he waits), `pads:<id>:crossed`, `bell`,
  `silk:<id>` (as he grabs it; a line with no id: `silk:0`, `silk:1` in the level's order), `bow`. `says: [{ x, text, story: 'Dot', on: 'bow' }]`; the maker
  refuses a moment the level's own rows do not publish (`webMomentNames`).
- **Webs in a one-screen room** (`rooms`, 440 x 460 at most) may be flown over, but never to the DOOR: with every leaf shut the maker follows his best
  flights from the door in, floor to floor and up every vine and line, and throws, naming the way, if the door out is reached. Out of reach: 218 px up
  at any distance; 196 up across 272; 204 across 250; 210 across 226. It does NOT read a steam column, a soft bed's throw or a seat that carries him.
  It does not ask that EACH web is needed: with two on two storeys, look yourself that he can't hop from below onto the upper one's leaves.
- **Rooms (5-9)**: `w5.web.restartRoom(box, t, player)`; a tune begins again at its first note.

**The times** (s): bud 0.6, a note every 1.35, open and still 1.2, then a 1.4 yellow fold he can still stand on; Easy the same tune, each leaf
twice as long, and the next leaf sparkles. Leaves open in the tune's order but always FOLD in walking order.

## What changed (new files, and hook lines marked ENG-W5E in the shared ones)
- `src/game/w5Pads.ts`: `PADS` :22, `padTimes` :92, `stepPads` :125, `walkFaults` (the fair walk) :184, `layPads` :238, `SILK` :321, `silkFaults` :356,
  `BELL` :379, `BOW` :394, the runner `W5Pads` (state, restart, bell, frame). `src/game/w5PadsLook.ts`: the look, one lookup `WEB_ART`.
- Hooks: `lay.ts` :339 rows, :896, :1119, :1420; `engine.ts` :1480 (silk vines), the catch, :2325 (framing), :3004 (letting go), :3124 and :11676 (he
  stops to look), :11732 (notes, moments); `w5Play.ts` :188, :271, :329, :644, :749, :861; `w5Kit.ts` :1175, :1209; `types.ts` :518 `Vine.slip`; a few lines in `w5Look.ts` (thinning),
  `w5Creatures.ts` (the hanging spider), `leafSprites.ts` (one leaf by name), `w5Lines.ts`, `dotTips.ts`, `threadFixtureStage.ts`.
- Bots: `tools/inspect/padBot.ts` (cross, swing, ring), its hook in `firsttimer.ts`; no bot plans by a silk line. Tools: `w5ebar.ts`, `w5eshoot.mjs`.
- Sound: the hum piece's own live voices (`sound.humTick`): kalimba as a leaf opens, bell as he lands, the pale bell far off. No sound files.
- The lead's asks: one key; reads with the sound off (bud, a bright thread down to the next leaf, a ring on the web at each note); the
  folding rule in the maker's words; the web dimmed; the leaf dips under him (drawing only).

- After the first head, asked for by the lead: `MOMENT_NAMERS` (lay.ts: one line a piece), the room's door as a flag, the quiet place
  (`src/game/quietPlace.ts`, `src/audio/quietBus.ts`, `src/audio/phrases.ts`; the loops play through one gain in `conductor.ts`), the shut-web check (`SKIP`
  in w5Pads.ts, flown by `tools/engine/skipflight.ts`), `TempoSpec.silent`, he stops to look at the bow (`looking`, `stepLook`; engine.ts `w5Looks`),
  `shutRoomWay` (a room's door), `GOLD_WEB`, and outside the web: wayside.ts `each`, `HURT_APART_MS`, `HURT_SHOW_MS`; lessons.ts `inWorld`; engine.ts, the stage's hints.

## The proof, at cb125f98e74a16d253bf1d7c0f7034a23a9c73fa unless a row says otherwise (logs in `logs/`)
| What | Result |
|---|---|
| tsc, generalitycheck | clean, PASS |
| own tests | w5Pads 25/25, padsRow 50/50, dotGuide 30/30, wayside 20/20, chairs 76/76, w5Feast 11/11 |
| lock, against J3 `caefcdf6c` (which this head contains) | 101 of 102 stages unchanged, 3,264 builds; 5-1 moved in one field only, `lessonsInTime`, the new rule itself |
| lock of the pieces alone, 830ebd9b against `8b4c8a2d0` | 102 of 102 unchanged, 3,264 builds |
| toys 5-70 to 5-74, every bot, both settings | seeds 1 to 4: 180 runs, bad 0. Seeds 1 to 12 on 830ebd9b: 540 runs, bad 0 |
| drawcheck, the five toys, both ways | PASS, 10 of 10 played |
| test files that touch what changed | 129 files, 128 green, 1 red: `validate.test` 40 to 43, INHERITED (the same four are red on live main db5991b36, run alone) |
| the 563 touched files, on 830ebd9b | 558 green, 5 red, all five red on the base `8b4c8a2d0` too, run alone; four of them are green on this head |

**Not run on this head:** the rest of the 563 files, seeds 5 to 12 of the toys, clipcheck, paintcheck. 5-5 was not played to see the late lessons there. The stills in
`pics-pads`, `-ring`, `-silkline`, `-swingpad`, `-web` are from 830ebd9b; nothing they show has changed since.

**Asked for by name:** sound off: the same crossing frame by frame with no note played, and the bots read only what a leaf looks like
(padsRow.test). No leaf he was just told to use closes under him: the slowest walker sets off as the first leaf's stillness ends and takes
0.64 s on every leaf (every bot tier is quicker), on every bark-to-bark group, both settings, real engine; planted with a short fold he is
dropped (RED). Swing onto a leaf, 60 let-gos over a whole round: Normal 21 on a leaf and 39 on bark or the low road, Easy 35 and 25; none
costs a heart. Room restart equals a fresh start for 10 s (w5Pads.test), planted RED. What the web alone adds a frame (5-72, a whole round, the real
page): sideways 10.9 pictures (15 at most), upright 13.5, and no gradients. (Upright the page also bakes about ten new ground tiles, once, as the view
moves on: 81 gradients on those frames, all from the ground's own painter, traced by its call sites.)

**The quiet place, measured** (`quiet/quiet-5-74.png`, the real page): what he hears: music -17.2 dB; 2 s after he walks in it is gone and the quiet
is -31.8; the line -24.9, 7.7 under the music; back to -17.0 within 2 s of leaving. Bars 5 and 6 of Meeca's lullaby, "slow the thorn that...": the
highest note of her tune, and it stops before "holds you under".

**He goes on and it bows all the same** (padsRow.test "THE SPIDER FINISHES"; on 5-4, DIRECT-54 at 87af6762c, in a scratch copy): a jump 0.4 s in, at once, a jump on the
spot, a turn back, both settings. And "two lines on one moment": the engine said only the last of several lines due in one frame, so 5-4's
"It bowed" was lost; lines that wait on a moment are all said now (planted: the old line, RED).

**After a fall** (wayside.test): World 5 says the lead's three, once each a stage, 60 s apart, "one heart" only when it was one; in every world such
a line stands 4 s at most. World 5's first bounce lesson says "bloom".

**Nothing is said late.** A story line on a moment waits 4 s at most, and goes at once if its place leaves the screen; two on one moment follow each
other (dotGuide.test). No live stage has two; 3-9's one was watched on the page, both settings: on the card 0.3 s after it was sent
(`logs/cub-line-3-9.txt`). On World 5's hand-laid levels a LESSON still waiting when its thing is behind him, or has left the screen, is dropped and stays
untaught, so the next one teaches it (dotGuide.test, padsRow.test; planted with no place: said past the web). A new World 5 tip gets it by saying where
its thing is: `h.tip(key, text, s, undefined, { x0, x1, y })`, and sends it only while the thing is not behind him (`notBehind`).

**The bow, measured** (padsRow.test "THE BOW IS SEEN", the page's own input class): right held from 700 px off, he stops 216 px from it for 2.4 s, the look, the
bow and the rise all while he stands still, then runs on; on 5-4 itself (DIRECT-54 at 0891ed9e2, merged in a scratch copy) 223 px and 2.5 s. With
the stop switched off the same run scares it up before it bows. Out within 0.2 s: a jump, the other way, a fresh press, at five moments, both settings.

## Pictures
`pics-pads` 5-70 (and Easy's sparkle), `pics-silkline` 5-71, `pics-web` 5-72, `pics-swingpad` 5-73, `pics-ring` 5-74, `pics-bowrun` a runner at the spider, upright 390x844 and sideways 844x390
at 2x. For stills he is PLACED on a leaf or a line; the tests and bots are what play it.
`pics-gold`: 5-4 itself (DIRECT-54 at 1ee85a909) in the gold light: the lace turns rose there (`GOLD_WEB`, w5PadsLook.ts; ENG-LIGHT's tone, at 0.34, not 0.7: this
web is a whole doily, and at 0.7 it would outweigh the leaves), and the lit thread and the note's ring get a rose edge, or neither was seen on cream.
Dusk draws exactly as before.
**What looks rough:** (1) the webs are lace doilies, a stand-in, and read as cloth up close; (2) the leaves are small paintings blown up, so
they are soft-edged beside the bark; (3) an opening leaf jumps from a closed flower to a banana leaf: two paintings, no frame between;
(4) upright, the spider's scene leaves half the screen as bare ground, because the toy's bark is deep: a level should put something under it.

## Owed
- **Art (ART-W5C):** padShut, padBud, padOpenA/B, padFold1/2, webPanel, silkEnd, bellPull, spiderBow1/2. Stand-ins: a small leaf, the closed orchid,
  the banana leaf, the yellow leaf, the web doily, today's silk strand, the live spider's crouch. Swap them in `WEB_ART` (w5PadsLook.ts).
- **By ear:** nobody has heard it on a phone. The notes and when they play are tested; how loud they sit under the music is not judged.
- **13 long bot files never run here**, left to the join's bar (src/game/gen2/): dark darkBots lureBots moonBots pacerLay pitJoinWall rootBots sporeBots teachSpoken towerFoot walkedPath worlds/w1Arc17 worlds/w1Arc19.
- **Late lessons:** Worlds 1 to 4 keep their old rule. With no place yet, so still able to come late: the moonflower's line (its piece remembers it
  told it, `moonTold`), the room's and the hum's.
- **ENG-LIGHT's own `lightMoment` line** stays beside `MOMENT_NAMERS` at the join.

## Found, not mine
- A body coming down beside a step's side, where two floors only MEET, sank between them and fell out of the world (toy 5-73, kid Normal 4, at
  x 1368, before I ran the moss on under the steps). A level should lay the lower floor on under a step. Cause not traced.

## Learned
- Run drawcheck when the look changes, not only at the end: a gradient a leaf a frame rode three commits before my bar caught it.
- Test the whole way a feature is used: my moments fired, but the maker refused a line that waited on one (ENG-W5JOIN found it by reading).
- A scene tested on a player who stands and waits was never tested: the bow passed every test and no runner could see it (DIRECT-54 found it).
- Play the ending on the LEVEL, not the toy: my toy had one end line and 5-4 has two, and the lost line was only there.
- Reading a bar's odd counts, not just `bad 0`, found my edge fault (one landing plucking twice).
- Two pieces both able to catch him must not hand him back and forth: silk dropped him, the liana beside it caught him, round and round.

## Hours
Started 9:28 AM ET, report closed 12:52 PM ET. The brief's pieces took to about 10:45; after that the lead's added asks: the bow, the liana numbers, the
room rule, gold light, the spider finishing, the lines after a fall, late lines and late lessons.
