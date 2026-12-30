# 9-7 Vent Riding in its place in the game (ENG-STEPFOOT, Wed 12-30, 2:05 PM)

> **Since then (Wed 12-30, 5:07 PM).** The rest of this report is the state of 2:05 PM; what follows came after it.
>
> **In 0.10.31** (join f0f7c66c3f):
> - **The camera** (0a58a76833): 9-7 had lowered the foot line for every frame that stands still both ways, and so moved the picture in 9-2, 8-1 and 9-3 (REL-52's find). Now only a frame that says `low` has it, and only 9-7's sideways one does. 9-2, 8-1 and 9-3 against the frozen head: not measured by me.
> - **The flags** (e151b034c4): his way winds up over itself, but flags counted by x, so three higher up, further left, were never his. They count in the order he meets them now (`flagsMet`), and there are three more: the first walk's end, the third walk well before the crest, tree 27. Longest way between two 2,180 px.
> - **No water, so a proof:** thrown from every tree to both sides and off the open end of both walks, every fall ends within 15 s, hearts and lives whole (directLevel97.test.ts; the lead's ruling, 12-30, in levels.test.ts).
> - **Pace:** the quick hand needs 111.7 s, so by the lead's word 9-7 is on the riddle list; the typical player 157.1 and 142.5 s (Normal), 154.7 and 139.6 s (Easy).
> - "Lift your thumb. Then push again." is said here again: ENG-W6MUD's 0792e6440a.
> - Part 1 of the full list on 2346e69546: 189 of 189, green.
>
> **For 0.10.32, not in 0.10.31:** tree 28 (7d80b3683f). SCOUT-W7 did what Dot says there and still needed three tries: a quick thumb had to pull 0.65 to 0.75 of the way, and only at the wind's height. The wind bends that tree further now (BREATH.slim), and 0.45 to 0.75 will do. Four clumsy runs on the toy page: first try each time. **Not run with it:** the real level by touch, the full list, clipcheck, paintcheck.

`8778cbc803e02e95d7e98addff99b8f9684210f8`, on ENG-W5H's one join 570ba05d3f, with ART-W6's long sleepers (a3d36546e8) in it. In the game it is stage 9-7 (`window.__play('9-7')` in the dev build); the toy page is still there (`python3 tools/testlink/build.py --toy bentp`).
Pictures: game-*.jpg the REAL game (before the slope of the lower mountain was set back); upright.jpg, sideways.jpg, win-*.jpg the toy page on this state.

## The hands (programs with real touches on the toy page; the walks with one thumb)
| Hand | upright | sideways | misses |
|---|---|---|---|
| sure (never misses) | 2:07, 2:02, 2:00 | 2:03, 2:04, 1:55 | 0 |
| late, the ordinary one | 2:47, 2:55, 2:55 | 2:50, 2:53, 2:57 | 12 to 15 |
| a child's | 3:00, 3:52 | 3:08, 3:38 | 15 to 24 |
| impatient (never waits) | 4:03 | 3:39 | 39 to 48 |
| never stops | 3:42 | 3:09 | 42 to 55 |
| blind, holds, rests | not at the end, as it should be | the same | |

The last run in each of the first three rows is the newest build, played while the full suite took the machine; the others are a3d457fd6b. Not played by a hand since: the last change (drawing only, the slope). In the engine my own hand plays the real 9-7 to its end, sure and ordinary, Normal and Easy, no heart lost.

## The lead's rulings and SCOUT-W7's points
- **Tea table:** a thumb on the glass, or off it for less than half a second, wins. Tested with a slow and a quick pull at every tenth of a second for four seconds.
- **Second cat (28):** "Softly... and wait for the wind." with his first look, before any pull.
- **The haze** lies behind the pillars.
- **The sure hand's seconds:** a crest on the third walk; the one of smoke stands there and looks out till he is beside it. A crooked tree instead cost the ordinary hand 8 to 12 s and is out again. 29 trees.
- **Petals:** 38; at most six in a picture, never two screens without, none in the rock (a test). At a tree each lies where a good shot ends, and whoever gets there has it.
- **The far mountain** smokes with every breath out, from the foot on.
- **Impatient upright:** it lost half a minute between 22 and 23; a miss at 23 no longer sets him back onto the cat.
- **Thrown off backwards** down to a walk costs the way back once; the second time he is up in the same tree at once.

## Found in the real game, not on the toy page
- **Nobody taught him to pull.** All Dot says of the trees was drawn by the toy page only. Now she says it through her own guide, and it goes as he has done it. Heard in the real game both ways up: "Pull back... and let go!" on the first tree, "A little further back..." after two short ones. Test: directLevel97.test.ts.
- Both lines of the way are heard there: Dot's "Sit straight..." before the first sleeper, Flicker's between the second and the third.
- With the longer walk the lower mountain's slope stood behind the tea table like a stair to walk on. It lies further back now, with a test.

## CHECKED on 8778cbc803 (but for the list of skies, a test's own line, the same as 23323dc521)
tsc 0 · generality, artcheck PASS · draw check 9-7 both ways up PASS · bentTree and directLevel97 (55 tests), zones, stageBackdrops, noThumb, ascentFair, helpVoice, pieceSounds, dressUse, dressLoad, wayMovers, directLevel95.
On the state just before (f440efaf6b): the deploy build, chunkcheck, knowncheck, flowerReach over every stage.
## RED
handMadePace, 9-5 on both settings (its own hand is still to come: ENG-W5H).
## RUNNING OR NOT RUN
The full suite runs on the older b101652687 and is not through; its two reds there (ascentFair, flowerReach) are mended here · stageQuality runs · clipcheck since 2176d3b4c · paintcheck · the sounds heard by anybody · a real phone.

## Open
- No small nod when he sits down at the table.
- Under 45 px while the view over the day is open, only for the thumb that never stops.
