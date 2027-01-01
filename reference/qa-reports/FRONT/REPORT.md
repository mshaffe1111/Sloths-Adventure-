# FRONT: the front page is the loading picture (t-front, base 358a72767b)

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
| `tools/art/front/bake.py`, `name.mjs` | the grounds and the cut name, out of our own paint |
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
| fireflies | behind the group |
| butterflies, falling leaves, the big leaves before the camera, ten worlds in turn | NOT on the front page any more (the lead: one world, standing still); all but the turn of worlds still behind the map and the satchel |

## Numbers: HTTP/2, 1.6 Mbit/s, 300 ms, processor /4, 412x785, first visit, new player (`tools/line.mjs`)
| | before (358a72767b) | now |
|---|---|---|
| name seen | 5.5 s | 2.0 s |
| Start takes a tap | 36.5 s | 3.1 s |
| the game answers it | 36.5 s | 24.1 s |
| KB fetched by the name / by Start | 325 / 6,020 | 177 / 330 |
One run each; three runs on the final hash are still to come.

## Found, not mine
- The menus' backdrop zoomed in for ever while a menu stood open (TitleScene.tsx, one world: `into / hold` never ended). Gone with the title's half.
- The game's code is 3.4 MB zipped: 20 of the 24 s to the game's answer. ENG-W6A has it.

## Learned
- A file counted when it is IN is a bad loading bar over HTTP/2: they share the line and all arrive at the end. Go by the clock of the line.
- A page that draws only when something has moved, on a timer, beats one that asks for sixty frames and skips most of them.
