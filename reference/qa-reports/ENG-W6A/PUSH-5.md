# World 6, the hash on top of the fourth push: what changes for a level (ENG-W6A, 12-23)

All of `PUSH-4.md` still holds. Merge the hash you were sent, never the branch head.

## May turn your level red, on purpose
A level laid by hand must ask no less than a rolled one (`src/game/handMadePace.test.ts`, ENG-W6MUD). The quickest bot plays it on both settings:
- 120 s or more from start to door;
- never over 4 s with nothing to do, never over a fifth of the level;
- an animal no earlier level has shown gets its line before he meets it. That Say carries `meets: 'frog'` (its kind, as `animals` names it).

The test names the place. The level is cured, never the test.

## New words
| Write | What it does | Whose |
|---|---|---|
| `hull: true` on a solid floor, `thin` 90 or more | a wreck: drawn as a ship's side; pieces that touch are one ship. No sand lies on it | ENG-W6TIDE |
| `ropes: true` on planks or a hung board | it hangs on old brown rope, not on lianas. A number instead of `true`: the rope is tied there (y), to something he can see | ENG-W6CLAW |
| `wet: px` on a gray root | the tide has begun to go: wet wood that far over the water, a pale line where it stood | ENG-W6CLAW |
| `meets: 'kind'` on a Say | this line is his first meeting with that animal | ENG-W6MUD |

For an engineer: a piece that puts Pokey back by its own hand, not by `host.setBack`, must call `host.fell?.()`, so the falls are counted.

## Drawn better, nothing to write
- Straight cuts in the earth are gone in 6-4; a high bank's left side is torn earth (6-5's ruled wall). One small step in 6-4 is left (`step-6-4.webp`), with ENG-W6TIDE.
- The climbing trunk has a broken top, roots and claw marks (6-1).
- The search fern takes the hour. The otter is lit by his lamp. Posts fade out in the water.
- A roof leaf's noon shaft fades out on the ground; the dark under a roof is a night to the level check (6-9).

## In the level check and the bots
- The level check knows bucket chains, and that 30 px of water is no swim (6-7's row: 96 complaints before, none after).
- `fallEnds.test.ts` takes water he can swim in as an end: clear, or gray while a light is on it (6-9).
- A walk-under slot is no longer named under the top of a water, or under a running bucket (6-7).
- Out of the water onto any part of a floor of his way, a bot's swim is behind him (6-8).
- A bot hops a dark gap in lit gray that no light ever reaches (6-9).

## Known, not cured
- `artUse.test.ts`: eight World 5 pictures. Not yours.
- The flat dark band over low gray, held sideways (6-5). ENG-LIGHT has the cure and is making it cheaper; it comes as the first commit after this.
