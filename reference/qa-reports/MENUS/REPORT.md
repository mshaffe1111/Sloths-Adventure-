# The menus, rebuilt (MENUS, Fri 1-1-2027; branch t-menus, measured against main a2c8b5552)

Pictures: `pairs/<save>-<way>-before-after.webp`, left = main, right = now; `pairs/<save>-<way>-new.webp` = what was not there before. Saves: `new` (nothing played), `w5` (to 5-4), `done` (100 stages). Ways: `up` 412x785, `side` 844x390. What was wrong before: INVENTORY.md.

## What is different
- **One page for every menu** (`nav/MenuPage.tsx`): log plaque, X on the corner, Back on the other one, painted tabs, paper, a green Done, a leaf that says "there is more", the painted world dimmed behind. Settings, How to Play, Save & Load, New Game, Who's exploring, What's New, the satchel with its five pages, Worlds, pause, every question and reader.
- **One Settings, the same from the front page, the map and pause.** In a stage what makes no sense there (Save / Load, New Game, Refresh) is grey, with one line why. "Refresh game" is new in About, for everybody.
- **Pause**: Resume always in sight, both ways up.
- **Map**: painted discs (done, next, locked told apart by shape as well as color), bigger numbers, 48 px to touch.
- **Creatures**: Friends first (11; Grandfather only after 10-10, and no gap that tells), 12 creatures that had no card, each with a painted picture. Cards 51 -> 63.
- **Games we love**: every game with its stages, by world, open at the player's own.
- **How to Play**: 40 -> 64 pages. The 24 new ones teach what Worlds 4 to 9 do, each with a picture of the move taken in the running stage.
- **Long pages jump** by world or kind: scenes, creatures, games, finds, medals.

## Found on the way
CURED here
1. **"Start a new game?" was squeezed into the Settings card**, its second answer hidden.
2. **16 move pages stayed locked for ever** after a save was loaded on a new phone.
3. **A spoiler in the live game**: from World 1 on, a keepsake's page printed what Grandfather and the General say about it at the very end. Before 10-10 a keepsake now opens as he found it.
4. **3-9's cub opened the Jaguar's card** ("three hits beat it"), and the cub must not be hit. The Jaguar belongs to World 10.
5. **Words that were not true**: the leaf is needed from 4-2, the rope's end is "slide down" alone, medals spoke of nests, cocoons and silk the game no longer has (only cages, and soft seats).
6. **A tap after a scroll could hit a card hidden under the tabs** (a filter on the frame; my own new frame, cured before anybody saw it).
NOT MINE, told to the lead
7. **9-5 and 9-7 could not be played with the thumb pad or the keys.** Cured by ENG-W6MUD (f33352b6a). Two How to Play pages say "Touch screen only" until that is joined; then lay on `after-f33352b6a.patch` (words and three tests, 60 of 60 green together).

## For the lead to know
- **Taps after the join**: `nav/menuTaps.ts` has every button inside a menu frame and in the story player (Skip, Back, Next: 24 of 24 under a lying finger), `tapLift.ts` (ENG-W6MUD) five in the game itself: the pause leaf, Skip tips, 1-1's offer. A button inside MenuPage or the story never gets useTapLift.
- **Order of the join**: this branch, ENG-W6A's commits on it (they lie on main 85371ac5b already, and their `clipcheck.mjs` holds main's new step and this branch's walk: take that file), f33352b6a, then `after-f33352b6a.patch`; then the old front page's CSS goes (FRONT's list). Tried on paper at 4:36 PM: ENG-W6A's hash and the story hash 649982a87 clash in HowToPlay.tsx and journalScenes.ts; both sessions know.
- Medal **Naturalist** counts 62 cards now (50 before). Who had it keeps it.
- **Old Thornbark** has a card now, once met (12-30 had said none).
- The satchel's sign "Start Screen" is gone: the X does it, and says so to a screen reader.
- **Friends Freed** asks 10, 30 and 60 now (the lead): one, two and four times through; it asked 300, twenty times through. The saved names stay, so nobody loses one.
- An open page inside About has Back in place of the five tabs.

## Checked
- **Nothing went away** (`tools/menus/reach.mjs`): 4566 buttons asked after on the three saves, both ways up, 4566 held, a planted one missed as it must. Six things have another place or name; each is written down there and looked up.
- **The strict judge** (`tools/menus/tour.mjs`, TOUR_STRICT=1): nothing cut, covered, under 14 px or under 48 px; no badge and no X on words; no g or y without its tail; no list that hides its end. Green: three saves at all nine sizes, 27 walks; seven of the sizes in GitHub's wider letters, 412x785 and 844x390 in ours, with the pictures.
- **With a notch** (48 px, and the bar at the foot): 4 walks (new and finished save, 412x915 and 915x412), 533 screens, green.
- **Everybody is in**: `satchel/allShown.test.ts` (every creature, friend, scene and medal the stages use stands in its menu), `satchel/noSpoiler.test.ts`.
- **Every line of the 24 move pages is done on the running stage** by a thumb, the drawn pad and the keys: `tools/menus/*.test.ts`, 52 tests, in CI now.
- **Opening** (one page at a time, nothing else running, World 5 save upright, 67 openings): 29 ms in the middle; slowest the satchel's Finds, 132 ms; the aim was 150. On this machine, not on a phone. No card jumps as it opens. Turning to another world still moves the map's foot a little (0.02 to 0.06; 0.06 to 0.095 on main), because its words are longer or shorter.
- Looked at by me: all sheets, both ways up, three saves.

- **clipcheck** (`tools/perf/clipcheck.mjs`, its walk rewritten for the new page): no breach. None of the thirteen known menu faults shows any more; `clipknown.json` is empty. **Whoever joins t-front asks it again on the joined page.** In GitHub's letters too: PASS, 1082 s.
- **kbdcheck**: PASS.
- **drawcheck**: PASS, 80 of 80 (40 places, both ways up), in two goes of 58 and 22: a time limit of mine cut the first one off. On this branch, before the last four lines for the pause page; the joined page is ENG-W6A's to ask.
- **On the trial join** c1b2df43b (ENG-W6MUD): 77 of 77 proofs and menu tests, and the taps with `tapLift.ts` beside `menuTaps.ts`, none twice.
- **Taps** (`tools/menus/taps.mjs`, `nav/menuTaps.ts`): with another finger lying on the glass Resume, the X and the boards of pause answered 0 of 30 times; now 72 of 72, both ways up. One finger alone, or a tenth of a second after a flick: all. A scroll that begins on a board: pressed 0 of 24, scrolled 24 of 24.

## Missed by me, found by others
- `src/game/dotAway.test.ts` went red in the whole list of 0.10.36 (it draws FindReader, which stands in MenuPage now; the game is right, the test's stand was cured by ENG-W5H), and `src/game/artUse.test.ts` from a class name of mine (ENG-W6A found it). **Cause:** I ran the tests that lie beside the components, and of `src/game` those that name a changed DATA file; I never asked which tests there draw a changed COMPONENT, nor ran those that read the whole source. **From now on:** `node tools/menus/testsfor.mjs <commit or files>` names every test whose imports reach a changed file, and the ones that read the source. For this branch's 34 components: 18 tests, two of which I had not run.

## Not checked
- A real phone, a real finger, a slow line. All of this is a browser on this machine.
- The join with t-front (one conflict, in clipcheck.mjs) and the leftovers of its old CSS: after the join.
- The whole test suite of the game: I ran the 52 test files of the menus (198 tests) and the 50 files (528 tests) that touch what I changed.

## Make the pictures again
`NODE_ENV=development VITE_STORE_BUILD=1 npx vite build --outDir D`, `node tools/menus/tour.mjs D O`, `node tools/menus/reach.mjs O`, `python3 tools/menus/pairs.py BEFORE O OUT`.

GitHub's letters are up to 4 % wider than ours: `LETTERING=ci` before clipcheck or the tour switches them on (REL-52).
