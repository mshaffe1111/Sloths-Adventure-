# 6-4, out and back as one gray road: second look (12-23, 11:17 AM, after the lead's seven notes)

All of it runs on a throwaway copy with the mud and tide branches joined (never pushed). Not the level yet: no word, mast, table, footprint or puddle. Patched there only, `stand-ins.diff.txt`: the tide's check reads mud as dug, no sand on mud,
the light in the holes. ART-W6's copper sky is laid over the old strips; the water's and the sand's colours are my tint.
Stills: `road-evening.jpg` first (ten places, both shapes), then `road-upright.jpg`, `road-sideways.jpg` (all). The grey stumps are the nest, the doorstep and the log; the barrels are real. The row as it now lies: `plan-row.jpg`, `plan-sketch.ts.txt`.

## The lead's notes
1. **The tall walls**: the wide root body, 240 to 250 px. They read as shut. No painting asked for beyond the stern.
2. **His hole**: the slab of sand is gone with one word changed (`openWaterPiece.ts`, `bedsOf`: it lays sand on every solid top over 80 px, soft mud too). The cause I first gave ENG-W6TIDE was wrong; put right with them.
3. **Over the table**: the floor there now stands at 430, on a hill. He swims about 200 px over it, 260 at the surface. Upright it is in the picture; sideways only from the lower line, so the petals must take him down.
4. **Light through each hole**: in, as a stand-in: one glow in the hole and a shaft leaning up to where he comes from. Sideways the third and the stern's hole lie under the picture, and the shaft is what tells him.
5. **The same evening**: yes, see the stills.
6. **The start**: the slow look shows the door in both shapes, nothing under the bar.
7. **One more thing to do on the way home**: a third root wall at 7510 to 7760, dug on the way out (it takes the flats' mound's place, still eight digs), dived through on the way home.

## Counted
- **The door past the mast:** 0 of 2592 leaps reach it, on the row with the wide walls.
- **Home by a script:** 53 s to the foot of the door (57.6 less 5 on the canoe, my script's fault). The third wall added about 3 s. Longest stretch with nothing to do: 5.2 s (it was 7.4).
- **Out by bots:** 23 of 23 runs all the way (adult and expert seeds 1 to 3, kid 1 to 4, child 1 to 3): 61 to 73 s, the slow child 86 to 104. Two had stopped by the creaking planks: from the spoon's mound they had hopped up onto the wreck's
  roof, where the keel shuts the way. The wreck now has a high bow (700) there: my row's fault, cured in the row.
- **The quickest whole run still adds up to about 2:05**, and that is a sum, not a run. The first real run decides if the way home needs one thing more.

## The trap at the walls: CURED
A child who held left and slid down at a wall was carried up it and never got through his hole: 0 of 3 walls. World 6's base 393b8e977 cures it (`swim.ts`: at a wall too high to climb out over, down wins). With that file in my copy, left and
down held: **3 of 3, in 2.1 to 2.9 s**. The first hole needed one change of mine too: the raft floated 75 px from the wall and caught him. It now floats at 1975, the spoon's mound at 1790, the flag at 1740. Then 17 of 17 bot runs out (adult and
expert seeds 1 to 3, kid 1 to 4), home 54 s. (`dive-at-the-wall.ts.txt`)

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
