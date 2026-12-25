# A level on a slow line: who gets the line, how it is measured, what to do when a level changes

DIRECT-63, 12-24, for the lead ("nobody waits on a title card"). Figures: `reference/qa-reports/DIRECT-63/NEXT-FILES/REPORT.md`.

## How it works
1. **Every level has a recorded list of the files it asks for** (`src/game/stageFiles.json`, by source name). The build turns it into `stage-files.json` with this build's names and sizes (`vite.config.ts` stageFiles). A changed picture needs no new recording; a level that uses OTHER pictures does.
2. **`src/game/nextFiles.ts` fetches them as plain files before they are needed**, nothing decoded and nothing kept: on the title (the level Continue goes to), on the map (the one picked), behind the cleared card, a guardian's fall and a story, and one at a time while he plays the level before (not in a fight, in a story picture, paused, or with the phone's "save data" on).
   After the tap the same files come first, under the card, in the order of `src/game/fileRank.ts`: the floor before the forest, clips last. **A new folder of floor pieces needs no line there; a new folder of scenery or creatures does**, or it counts as floor and stands before it.
3. **`src/audio/line.ts` says who has the line.** From the tap till the opening pictures are in it is the level's: music waits and fades in, the stings' recordings (100 files, 2 MB) wait, the title's and map's extras stop. It lets go by itself after a minute.
4. **The offline store steps aside** (`src/sw-line.js`) while a level's files are on their way, 15 s after the page's last word at most, no file longer than a minute.
5. Once the store holds the game, and in the Android app, none of this does anything.

## When you change a level
Record it again: `RECORD=1 BASE_PATH=/Sloths-Adventure-/ npx vite build --outDir <dist>`, then `node tools/perf/recordfiles.mjs <dist> --only 7-5,7-6` (15 s a level; all 102 about 25 min). `--check` writes nothing and exits 1 where a level asks for a file its list has not. A stale list breaks nothing: the level asks for what is missing itself, as before. `nextFiles.test.ts` is red when a listed file is gone.

## The tools
- `node tools/perf/nextcheck.mjs <dist> ...`: the stopwatch on a line of 1.6 Mbit/s and 300 ms. `'7-4>7-5'` after another level, `'1-1+7-5'` from the map after one level, `7-5` on an empty phone, `=7-5` by Continue, `'1-1!'` a new player (`--story 45`: he reads), `'7-1*10'` ten in a row for memory. `--json` keeps every file with its times: read that first when a figure looks odd.
- `node tools/perf/storecheck.mjs <old dist> <new dist>`: the offline store on a phone that keeps it: a new version over an old one, flight mode, a level left halfway, an app put away, a line that dies, a phone nearly full. Run it whenever `sw-line.js`, `vite.config.ts` or the PWA plugin changes.
- `node tools/perf/pairwalk.mjs ... name=port:7-9:ship`: the shipping build walked side by side (`nextcheck.mjs <dist> --serve <port>` serves it).

## Mistakes already paid for
- **Which level does he stand in?** A test save had left 4-D open and "7-5" was Dot's flight. The stopwatch now says so.
- **`ctx.route` and a private window** both spoil the browser's cache: everything looks fetched twice. A phone keeps its cache on the disk: use a folder of its own.
- **"Before" may be a time limit.** 32.2 s was the card giving up with pictures missing. Look at the picture he stands in, not at the seconds alone.
- **A list recorded with the game's getting-ready switched off** held half of what the card waits for.
- **What was asked for and is not wanted any more must be stopped** (atlasLoader.ts `stopLoad`): a closed story's cast held the next level's card.
