# World 7's holy figures: what was found, what is covered (ART-W6)

**12-24, 2:46 PM: the covers were still waiting; they lie on the game's strips of today now** (`lay.py`: only the covered places change), and SCOUT-W6's five hours, which are made from these strips, were made again from the covered ones (`tools/art/w7/hours.py`), and the ink table with them. They wait as a commit on t-eng-w6a's 98bc05d94 for ENG-W6A.

Seven new strips in `strips/`, same names as `src/assets/backdrops/`: copy them over. Made by `cover.py` (what is covered: `strips.py`) from the game's own World 7 paint, $0. Same size, first and last 8 columns untouched (both asserted), the largest 226 KB. After the copy: `node tools/perf/stripink.mjs` must be run again (the ink table is made from the strips). NOT run by me: drawcheck, stripink, the tests.

Sheets: `before-after-upright.jpg`, `before-after-sideways.jpg` (real stages in the game, phone size), `before-after-paint.jpg` (the paint, enlarged).

## Covered (10)
| Strip | Stages | What was there | What stands there now |
|---|---|---|---|
| w7-near | 7-4, 7-6 | the fallen Buddha head | two fallen carved blocks |
| w7-far | 7-4, 7-6 | the great smiling face in the roots | a plain stone slab in the roots (the Golem's sleeping face can go here later) |
| w7-mid | 7-4, 7-6 | a crouched figure in the shrine's arch; an angry guardian's face over the door | masonry, both |
| w7dawn-far | 7-1, 7-3 | the great crowned face | its frame, walled up |
| w7dawn-mid | 7-1, 7-3 | a robed standing Buddha | the ruined wall runs on |
| w7dusk-mid | 7-7, 7-9 | a man's great head on a plinth; a long-eared face over the window | two blocks on the plinth; masonry |
| w7court-mid | 7-2, 7-5, 7-8 | a kneeling figure; a great open hand | a broken pillar; a boulder |

## Seen, NOT covered: yours to call
1. `src/assets/w7slide/obstacles.webp`: a full Buddha head. `src/assets/w7slide/chamber.webp`: a Buddha-like bust, a bearded god's mask in a niche, a carved face and small shrines. **The game never draws either:** `w7SlideArt.ts` lines 29 to 34 load only flume-cave, flume-props, flume-pokey, chute-wall-roots, chute-ceiling and chute-end-light, and the statue he dodges there is the sloth. But line 27 takes the whole folder by a pattern, so both files may go out inside the app (not checked in a build). Lead: delete them. They are also named in `manifest.json` and `src/game/art/inventory/w7.json`.
2. `src/assets/props/dressnew-w7.webp`: a small stone man's head (`w7IdolHead`) and a little shrine with candles (`w7Altar`). Lead: out, in `dressNewData.ts` and `dressNewLooks.ts`. The garden lantern (`w7StoneLantern`) stays.
3. (Lead: they stay.) The temples themselves in w7-far, w7dawn-far (and its sky), w7court-far: towers in the Khmer (Angkor) style. Buildings, no figures.
4. Carved patterns that could be read as figures by someone looking for them: the door panels in w7court-far, the pediment swirls in w7-far and w7dawn-mid, a mask-like panel at the left of w7-near, two very dark columns in w7dusk-far, the round ends of the fallen columns in w7dusk-near.

## Worlds 1 to 6 (looked at only, nothing changed)
All four layers of every backdrop set in the folder, 32 skies and 101 other strips. **One thing:** `w6dawn-mid`, the hut on the roots: the post beside it with its crossbar reads as a cross (`w6dawn-post.jpg`; in the strip x 1530 to 1620, y 455 to 700). Most likely painted as a boat post, and small. Take off the crossbar, or hang a net on it: minutes, by code. My re-crowned World 6 strip still has it.
Not looked at: the props, gates and story pictures of Worlds 1 to 6.

## Looked at, nothing found
Worlds 8, 9 and 10: all four layers of every set (one World 8 sky has a crescent moon: a moon, no sign). World 7's four skies (towers only), its kit, gates, ground, story plate and temple walls (sloth faces only). The Golem's lair has the Golem's own face.

## The tops that faded into nothing (12-24, the lead's find)

`tops.py <backdrops dir>` (run on the strips of a63e3d619), then `tools/art/w7/hours.py` and `tools/perf/stripink.mjs`:
- w7-mid and w7court-mid: the temple's top row of stone brought back to full paint, a broken, inked edge on it (w7long, w7rain, w7dust follow);
- w7dawn-mid: the bough that hung in the air with its upper half wiped is off, and what hung from it; the tree is a snapped trunk with two boughs (w7noon, w7blue follow);
- w7dusk-mid: the loose bent root and the dashed specks beside it are off, the block's edge closed;
- w7dusk-far: the two carved masks on the pillars (nearer a temple's god than our heads: in doubt, covered) are plain panels with the Golem's spiral, the ornament on the big pillar's lit side plain stone (w7rain follows).
All nine sets as they are now: `nine-after-tops.jpg`.

## The loose pictures (12-24, the lead: "go through EVERY loose picture World 7 can lay")

All 86 on one sheet, the changed ones named in yellow: `all-loose-pictures.jpg`. Which ones a level really draws was traced in the running game (7-1 to 7-10, every flag and some twenty floors each), and what the story, the ending and the slide can show is added by hand.
- 7-1's far sight, `far71.webp`: a calm face asleep in the roots of a tree, too near a famous holy head. `sleeper.py` lays 7-7's great hand asleep there under an old broken tree. (Our Golem's own sleeping face was tried first: on a trunk, its eyes shut, it was a holy head again.)
- `story/plates/w7-day.webp`: a worn figure stood over the gate: a broken pillar now (`loose.py`).
- `props/dressnew-w7.webp`: a little altar with candles, an idol's head: our own block and ball. No level of World 7 lays that sheet today.
- Waiting for Matt's answer, not touched: the sloth statues and urns (w7c, w7c-b), the monkey.
- The map has no picture of its own for World 7. The old blue hall and the old Golem are not drawn any more.
