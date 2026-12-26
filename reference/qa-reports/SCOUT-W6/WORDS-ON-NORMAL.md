# Whose words never come, on Normal: 8-1, 8-4, 8-7, 8-8 (SCOUT-W6, Sat 12-26, 3:07 PM ET)

Built game, common tree 83548bb69fbe8276a5001bbb86a093809f439ab4, the first lessons marked as seen. In my test build every line a level sends (`engine.guide`) was written down, and beside it every line that stood on the screen. In 8-1 I set him down at the places with a script; 8-4 was played from its start; in 8-8 the team's hand played to the one who pretends (that one on 3779b41f0c2fcb3c6be0a7acc518ec4b5763a821).

| level | line | on Normal |
|---|---|---|
| 8-1 | "Stay on the leaf. When it shakes, jump!", in the lesson | **comes** (cured): 3.3 s after the third short. Before 83548bb69: never |
| 8-1 | the same, in the tower | **never, if it was heard in the lesson** (sent after three misses, eleven misses, silence). Not heard before: comes after 1.6 s |
| 8-1 | "Wait for the lights. They open the leaves." | comes, after the second fall |
| 8-1 | "I'm not running. This is walking, with a reason." | comes |
| 8-4 | "Follow Flicker, up the steps." / "Take the lights home to bed.", first call | comes, 0.7 to 3 s after it is sent |
| 8-4 | the same, second call, where she is to fly toward the place | **never** (2 of 2), and she doesn't fly |
| 8-4 | what is taught on the way: flower, home again, gate, cold one, tree | let through by the setting; not waited for on the screen |
| 8-4 | those same words later, as help | **never**, by the same rule; read, not played |
| 8-7 | all of Dot's words | the piece draws them itself; they came in all my plays |
| 8-8 | "Same cap, same bed.", "She's pretending. Look at her, and walk!", "And who puts you to bed, Pokey?" | come |

**Two swallowers.** The setting: on Tips a help line got through only if its key began in a certain way. Cured in 83548bb69. The repeat: `REPEAT.plain = 1` in src/game/dotSay.ts, the same words once a level, whatever the key; src/game/dotGuide.ts drops them. Still there. A level's help says the same words twice on purpose.

**A trap for whoever tests this:** on Tips she keeps 30 s between two lines, and a line waits 20 s and is gone. Set down in the tower just after Pokey's own line, I got silence there too, which proved nothing; I threw that run out and waited 36 s before the next.

## The repeat is cured: seen on the screen (3:17 PM ET)

Built game, d5693066dd290e2b103bcaf39cd15083d32f97b1, Normal, the same two plays (picture: words-the-second-time.jpg).

- **8-4, the second call at the gate, he only stands there.** Sent at 27.0 s, behind the first card; seen at 36.3 s upright and 37.4 s sideways, as the first goes (35.8 s). Dot flies over to Flicker and stays there till 49 s. Then she is quiet; I waited to 75 s.
- **8-1, the tower, on a page where the lesson had said the line already.** Tree 19: sent at the third miss, seen 1.6 s later. Tree 20 right after it: sent at the third miss, waits behind the card from tree 19, seen 5.5 s later. Three times in one play, each time where it was needed.
- Not played: 8-4's dead end, and its taught lines later as help.
