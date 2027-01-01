# FRONT: the front page is the loading picture (t-front 22e0c91ee; begun on 358a72767b, main 85371ac5b is in it)

Two paintings by ART-W6 stand on it: the first visit (`painted/`) and, for whoever has played, the group on the log (`group/`). MATT'S YES IS OPEN for both; nothing is published or joined.
One command takes either out, by data: `python3 tools/art/front/without.py new` (first visit), `played` (the group), or both.

## What it is now
One element, `#front`, in index.html itself: its small script and style are written in by the build (`tools/perf/frontplugin.ts`). It is there before any of the game's code, stays alive behind the menus, and the game only hangs its doings on the buttons (`src/front/link.ts`).
| File | What |
|---|---|
| `src/front/front.ts`, `front.css` | the page: pictures one after the other, the name cut as the game comes in, a tap kept until the game is up |
| `src/front/layout.ts` | every box, from the screen's size alone (the browser bar that comes and goes moves nothing) |
| `src/front/state.ts` | world, stage, stars, friends, read from the save by the game's own rule |
| `src/front/places.ts`, `src/assets/front/*.json` | who stands where and when; `scene.json`: what each of the three pages shows and what moves (its `note` says how) |
| `src/components/title/pairLife.ts` | Pokey and Meeca alive, out of their old clips, or a loop of the new picture |
| `src/components/TitleScreen.tsx` | the doings and the pop-ups, no drawing |
| `tools/art/front/moment.py`, `group.py` | the two paintings into `scene.json`, out of ART-W6's places; `warm.py` the letters in evening light; `without.py` takes one out |
| `tools/art/front/bake.py`, `name2.py` | the older page's grounds and the cut name, out of our own paint |
Gone: CarvedLogo.tsx, the title's half of TitleScene.tsx (the menus' backdrop stays), the splash in index.html.

## Nothing removed: before / where it is now (held by `frontcheck.mjs`, "doors", "row")
| On the old title | Now |
|---|---|
| Start Adventure / Continue, stage and stars | the board (and Space, Enter) |
| World Map, Story, Satchel, How to Play | the four doors |
| sound, Settings | the two corners (sound moved to the left one upright, both left sideways) |
| version and day, Check for updates, Refresh game | the quiet row; on a FIRST visit not there (the lead): Settings > About. Refresh game is not in About yet: MENUS |
| "New version ready: tap to refresh" | the same row turns gold |
| iPhone full screen hint, the ten taps on "Shaffer", the feel test | as before |
| the name being carved | once, at the first start, as the loading bar |
| fireflies | behind the figures |
| butterflies, falling leaves, the big leaves before the camera, ten worlds in turn | NOT on the front page any more (the lead: one valley for everybody); all but the turn of worlds still behind the map and the satchel |

## Who stands on the group's page
One valley for every world. Whoever he has not met is not there; the dragon and the stone giant stand far off in the mist from day one and step forward after 9-10 and 7-10. Bud and the General on his hill until 10-10; the old sloth, Pell, the open flower after it. Stages: `scene.json`, `from` / `till` / `before`.

## Numbers, e577281e5: HTTP/2, 1.6 Mbit/s, 300 ms, processor /4, 412x785, three runs each (`tools/line.mjs`)
| | today (358a72767b, one run) | first visit | World 5 | finished |
|---|---|---|---|---|
| name seen | 5.5 s | 1.6 to 1.7 | 1.6 to 1.7 | 1.6 to 1.7 |
| Start / CONTINUE takes a tap | 36.5 s | 2.6 to 2.8 | 2.6 to 2.7 | 2.6 to 2.7 |
| the whole picture there, all at once | not measured | 3.5 to 3.6 | 3.7 | 4.0 to 4.2 |
| the game itself is in | 36.5 s | 23.4 to 24.4 | 23.0 to 23.5 | 23.3 to 23.7 |
| KB fetched by the name / by Start | 325 / 6,020 | 141 / 247 | 138 / 243 | 138 / 243 |

Frames on the first visit's page, processor /4, three runs (`tools/alive.mjs`): 51, 57, 59 a second (today 6 to 9). Held there: canvases 10.3 MB, bitmaps 6.1 MB. The group's page, finished game, three runs: 56, 58, 60 a second, canvases 13.0 MB, bitmaps 4.3 MB; the slowed page is busy 86 to 96% of the time, so nothing more that moves belongs there (the lead agrees).

## Checks
22e0c91ee is e577281e5 with one picture changed (g-pell.webp: three claws on his saluting hand, same size and place) and the measuring tool: frontcheck, 33 walks, and chunkcheck PASS on it; looked at on the page. The rest was run on the hashes named here.

| On e577281e5 | |
|---|---|
| frontcheck, 33 walks | PASS; also without the first painting, without the group, without both |
| tsc; 31 tests of the page and the CI list; art-use alone | pass |
| chunkcheck, artcheck, knowncheck, generality | PASS |
| test link | builds, 421 files of 480; looked at for a new and a finished player, both ways up; NOT published |

| On 01dfcd757 (since then only the group's art, its places and `group.py` changed) | |
|---|---|
| whole clipcheck | PASS, no new breach, the 30 known ones |
| whole drawcheck, 80 of 80 | PASS |
| 95 test files | 94 passed; art-use ran into a 200 s limit of mine, and passed alone on e577281e5 |

NOT CHECKED: a real phone. roadmapcheck and timecheck (this clone is shallow). paintcheck, kbdcheck, buildcheck, tierBots and the rest of CI's list: not run here.

## Faults found on the way, each with its check
- After the first stage the page came back without Pokey and Meeca: two drew with one picture, one threw it away. (frontcheck "first stage")
- A notch that is told after the turn: the buttons stayed under it. ("notch")
- The figures came in one after the other. ("still")
- Whoever blinked with a faded foot was rubbed out. ("blink")
- Letters cut on older strokes stood beside the scored name. ("letters")
- The painting was whole only at 6.5 s: the game's files shared its line. Now it is awaited.
- Sideways the board's vines ended in the air. (layout.test.ts)

## At the join
- `playPair()` (pairLife.ts) and the service worker (main.tsx) should wait for ENG-W6LEAF's `prologueIn()`; it is not in main yet. With both paintings the old clips are never fetched.
- "Refresh game" comes into Settings > About with t-menus; until then a first visit has no way to it from the page.
- AFTER Matt's yes, in a commit of its own: the ten old grounds, `sunrise/`, the old figures and the two sloths' title clips are dead art on this page (the menus keep what they use), and the dead `.gx2-*` / `.ttl-*` rules.

## Found, not mine
- The menus' backdrop zoomed in for ever while a menu stood open (TitleScene.tsx, one world: `into / hold` never ended). Gone with the title's half.
- The game's code is 3.4 MB zipped: 20 of the 24 s to the game's answer. ENG-W6A has it.

## Learned
- A file counted when it is IN is a bad loading bar over HTTP/2: they share the line and all arrive at the end. Go by the clock of the line.
- A page that draws only when something has moved, on a timer, beats one that asks for sixty frames and skips most of them.
