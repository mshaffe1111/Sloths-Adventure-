# 6-4, out and back as one gray road: the first look (12-23, after the lead's GO)

Everything here ran on a throwaway copy with the mud and tide branches joined (never pushed), the tide's check reading mud as dug, dry dips for puddles. Not the level yet: no word, light, mast or puddle of its own.
Stills: `road-upright.jpg`, `road-sideways.jpg` (1x, 6-1's sky, World 6's own stand-in wood); `road-walls.jpg` (the walls again, a stone look tried). In the two road sheets the mud still stands in the wet pictures:
that was my script, put right in `road-walls.jpg`.

## Counted
- **The leap past the mast: he COULD skip it.** One leap and the second jump in the air put him on the door's ledge at 970 (372 of 2592 tries). My "290 px from three quick leaps" was wrong: the engine stops a leap at 910 px/s.
  Now the door stands at 1075, the nest at 930, the start's floor at 550: **0 of 2592 tries reach it** from the water, and 0 of 90 from the barrel or the log.
- **The last leap was unfair** as drawn (4 of 45 ways of pressing). With the barrels nearer, a gap of 160: 18 of 45; from the log 36 of 45; nest to door 19 of 45. The shared hand reads these three when the level is laid.
- **The sea comes in 5.0 s.**
- **Home, steered by a script:** 54 to 55 s from the last wall to under the door, 5 s of it standing on the canoe (my script's fault). So about 50 s, plus the mast and the door. Dawdling 0.3 s at each place: 57 s. Over the keel and through the
  wreck's cabins take the same time: two roads there, both his.
- **The longest stretch with nothing but swimming on: 7.4 s**, then 5.2 and 4.3.
- **The mud never came nearer than 8191 px.** Need 3 is real.
- The quickest whole run, added up: about 2:05. Tight. If a real run is under 2:00 I lengthen the flats.

## What looks wrong
1. **His own hole looks shut.** The sand the tide lays on every floor stays in the water where the dug mud's top was: a slab floating in the hole. The tide's.
2. **The two tall walls he dives under draw as thin twisted strings**, 130 px wide and 550 to 730 tall, whichever look I give them. Nobody would read a wall, so nobody would dive. Needs a painted stern and a painted rock, or a wider body.
3. **Upright, over the table, he sees blank blue** with one petal in it. The footprints are needed there most.
4. **Sideways, the door and the nest are behind the HUD** or off the top. The slow look at the start must run sideways too, and the nest must not stand under the bar.
5. The rocks and the boat hang, as known.

## Ready to lay with the level (nothing of this is in the game's files yet)
| What | Where | Words |
|---|---|---|
| Dot, first dig, gone at the first scoop | dotLinesData `say.6-4.dig` | That's mud, not a wall. Dig! |
| the seven story lines | dotLinesData `say.6-4.*` | the brief's, verbatim |
| goal line | stagePlan.ts, world 6, fourth row | The door is up there. The sea is out. |
| loading clue | components/stageClue.ts | His Own Prints: Small claw marks in wet mud, heading out. None heading back. |
| journal | pokeyJournal.ts | Dug a hole. Dug another. Let the whole sea in and swam home through my own holes. I would like that noted. |

- **The frog's lesson needs no move** (counted on layout 1, Normal): 6-1, 6-3, 6-5, 6-6, 6-7 and 6-9 lay frogs and each already teaches it by itself. 6-8 lays three and says nothing, today as well.
- **The tide gates' lesson** (`w6.tide`, "Mud flats. The tide comes back.") is on 6-4 alone: it goes with the old level.

## Exact next step
When the tide's cures and the mud are in t-eng-w6a: merge that base, lay `src/game/direct/level64.ts` from the sketch, register it, run the bots out and home, new stills to the lead.
