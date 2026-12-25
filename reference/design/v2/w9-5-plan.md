# 9-5 LAVA STEPS, the real level: the plan (ENG-W5H, Fri 12-25, for the lead)

**State: written, not laid, not played. Waiting for the lead's read.** The six walls run in gray (3b4a96d06, `reference/qa-reports/ENG-W5H/9-5/REPORT.md`). **COUNTED** = a model hand on the real rule or on SCOUT-W7's; **SUMMED** = my arithmetic; the rest is an idea.

**The level in one line:** one black tower in the lava. The walls stand one over the other; between them a road runs out into the mountain and comes back one storey higher. So the last picture stays: his whole way, black, from top to bottom.

## The row
| | He does | New in it | Sure hand | Child |
|---|---|---|---|---|
| **Road 0** | Through a crack he sees the tower. Red plates over lava, his ordinary run and jump: each turns black and holds | whatever gets landed on, flips; the one rule line stands here | 12 s | 20 s |
| **Walls 1, 2** | any way; then which one first? | one flick, one step | 9 | 30 |
| **Road 1**, flag | Plates out to the right. Back above them: whoever steps on a black one again turns it red. A find at the far end: he must come home over his own plates | what I made is my way back | 18 | 30 |
| **Walls 3, 4** | it hunts; jump on it | the lizard shows it | 20 | 40 |
| **Road 2**, flag | The lizard runs ahead and turns plates as he does: low road black behind it, high road untouched and with the petals. Two roads, he sees both | somebody else's feet count too | 20 | 35 |
| **Walls 5, 7** | lead it there; then TWO of them | two hunters land on each other and sleep | 20 | 55 |
| **Road 3**, flag | No danger. The two sleep under him, petals in a row, the whole valley to the left. Two breaths | nothing. Rest | 13 | 20 |
| **Wall 6, the end** | a step short; up from its back; it comes and sleeps beside him; the lava goes down | | 14 | 20 |
| **Sum** | | | **2:06** | **4:10** |

COUNTED for the walls only (as they were at 6d8215301, before wall 5's waiting steps), a child's hand on Normal, 1500 plays, wall 7 by the tool's beats: half in 1:56, 9 of 10 in 2:41; Easy 2:24 and 3:17. With my roads 9 of 10 children come to about 4:50 on Normal. **On Easy about 5:25: over your five minutes,** unless Easy's roads are shorter. The roads are SUMMED.

## Wall 7
```
B.o.o.o      B: one comes down here, the other on the right end of the same row
.o.S.o.      9 steps, S he begins
..o.o..
```
Both hunt by the one rule he knows, on the same beat. Where they land on the same step, both sleep there for good, one on the other, and the step is black. **COUNTED:** from all 256 colorings it can be done, stuck 0. Best 6 beats. A child's hand is through in 30 beats (23 s), one miss. If they could never meet, half of the hands that do not jump are not through after 200 beats: so the meeting is what the wall is about.
**What I don't trust:** in half the plays they meet by themselves by the 16th beat. The first time it will happen TO him, and he will laugh; whether he then does it on purpose, this wall alone does not ask. If you want that asked, it needs a second small wall after it. Tool: `tools/engine/flipwall2.mjs`.

## Flags, petals, the find, the stars
- **Flags:** one at the head of each road, three. A wall is its own flag. The most he can lose is one road, about 20 s.
- **Petals:** on the roads, none on a wall while it is red. When a wall is whole a few open on it and come to him as he rises.
- **The find:** at the far end of road 1. Which one is yours to say; none is laid for 9-5 today.
- **Three stars a child can earn.** The rule in the code: no life lost, 4 of 5 hearts at the end, 85% of the petals. As the walls are, a child's hand reaches the hearts' part in **11%** of plays (Easy 13). **If each whole wall gives a heart back: 65% (Easy 75)**, and lives lost fall from 0.55 to 0.21 a play. COUNTED, walls only. **I ask for the heart.** It also says "well done" without a word.
- **Tries lost,** the world's aim for 9-5 is child 9, grown-up 4. COUNTED on the walls: half the child's plays lose 4, one in ten 8.

## Who he grows fond of, and what they do for him
- **The boulder** (four walls long the hunter): it comes to sit beside him. Built.
- **The lizard:** it shows him the jump before he knows he needs it; on road 2 it leaves him a black road. At the end it lies on its ledge, awake, and looks up. Never spoken to, never lost.
- **The two of wall 7:** asleep one on the other, in the last picture too.

## What has to be built
| Piece | Size (my guess) |
|---|---|
| Plates on a road: `FlipStep` under his ordinary feet | S-M |
| Two boulders in `FlipWall`, held against the tool beat by beat as the one is | S-M |
| A group of walls that ends on a road, not at the level's end; the last picture over all groups | S-M |
| The lizard running along a road | S |
| A heart and petals out of a whole wall | S |
Nothing waits for another builder.

## For the lead
1. A tower with roads that come back, yes or no? (Side by side, the last picture is lost.)
2. A heart back for each whole wall?
3. Which find?
4. **Words in the code that no longer fit 9-5** (they belong to the old vents, now 9-7): the clue "The Mountain Breathes" (`stageClue.ts:112`) and Pokey's journal line (`pokeyJournal.ts:145`).
5. The one warm look on his step (in your picks "goes first if anything must go"): I have left it out.
