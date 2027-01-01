# The talk after a fight is there when it opens (ENG-STEPFOOT, Fri 1-1; the lead's yes of 12-31; for the next release)

`ad65e07e383d92f73292ceff6feb1c0f74da7ed9`, one commit on 495d0ec1bf.

**What was wrong.** A guardian's list knew the talk's figures only where a talk BEFORE the fight shows the same ones. The Golem, the Drake and, in part, Thornbark have none that does.

**Poor line, first visit (1.6 Mbit/s, 300 ms, processor four times slower), seconds after the talk opens**

| | before | now |
|---|---|---|
| 7-10: the painting behind the Golem | black till about 8 | there |
| 7-10: Pokey | not there till about 14 | there |
| 9-10: Pokey | 12 to 13 | there |
| 9-10: Dot | about 27 | there |

Pictures: 7-10-talk-before-after.jpg, 9-10-talk-after.jpg. 9-10 was fought through by the hand that knows it. AT 7-10 THE FIGHT WAS NOT PLAYED in the film: he stood for the 82 s the quick hand needs, then the win was given. What comes over the line in that time is the same kind of wait, not the same play. 7-10 was filmed upright before, and upright and sideways after.

**What changed**
- 7-10, 9-10 and S-1 (Thornbark set free, and the ground he stands on: found by the new question, not filmed) have the talk's pictures on their lists as what comes later. What the levels OPEN with has not changed, by a single file.
- The painting a talk stands in comes before the figures, and they before the crowd (fileRank.ts, nextFiles.ts). On the list alone 7-10's painting still came four seconds late.
- What a talk asks for stands in one place now (src/game/storyAsk.ts), moved out of the story's screen word for word; the screen and the test both ask it.

**The test.** Every guardian's level is walked to the end of his fight, and then the talk after it is asked as its own screen asks, upright and sideways. Before the lists were mended it was red at 7-10, 9-10 and S-1, and green at the other eight. It says no when one figure is taken off a list, and when a fight is won and its talk is not asked.

CHECKED: 94 files round the lists, the stories and the worlds (704 tests): one was red, it looked for a line in the file it was moved out of; it asks the new place now, and is green. tsc, build, chunkcheck, artcheck, filelist (five pictures off the "no level" list), knowncheck, generality. clipcheck PASS (30 known).
NOT RUN: the full list, drawcheck, a phone. 
NOT IN IT: the flashback that follows some talks, and the halfway and gate scenes after other levels, ask for their own paintings as they open. Nobody has looked at those on a poor line.

## One flashback, one halfway scene, the gate, on the poor line (the lead, 1-1: seconds only, nothing mended)

The game of ad65e07e38, first visit, upright. Seconds after the scene is asked for, its title card included (it lies over the first 2 to 3 s). Picture: three-scenes.jpg.

| scene | its painting | Pokey | Dot | else |
|---|---|---|---|---|
| flashback after 9-10, "The Blessing" (fight played, talk tapped through, 4 s a page) | 4 | there | not in it | its second painting is fetched ahead: not seen late |
| halfway, after 6-5, "The Last Note" (stood 120 s, win given) | 4 | 13 | 26, and the first words are hers | |
| gate, after 10-9 (the only one there is; stood 120 s, win given) | there | there | there to the eye at 3 | Flicker's body 13, his light is there |

The gate is well off because 10-10 comes next: its list holds the same figures, and the next level's files are fetched while he plays. After 6-5 comes 6-6, whose list does not. One halfway scene was filmed, not ten.
