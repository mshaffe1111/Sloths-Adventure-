# 9-7 Vent Riding, in paint, for playing (ENG-STEPFOOT, Tue 12-29, 1:20 PM)

`6bda16160bb2cd5b7530be2aa9341fa5bf68fdd3` on REL-52's base 18a00de26b, with ART-W6's paint (3377cd9b13) in it.
Page: `python3 tools/testlink/build.py --toy bentp`, "The whole level" (`--toy bent`: the same in gray). It is a toy page, not yet a level in the game. Pictures of exactly this state: upright.jpg, sideways.jpg, win-*.jpg. No person has played this build.

## The hands (programs with real touches on the painted page; the walks with one thumb)
| Hand | upright | sideways | misses |
|---|---|---|---|
| sure (never misses) | 2:01, 1:58 | 1:58, 1:57 | 0 |
| late, the ordinary one (four seeds) | 2:46, 2:39, 2:43, 2:43 | 2:44, 2:50, 2:46, 2:49 | 12 to 16 |
| a child's (two seeds) | 3:05, 3:02 | 3:10, 3:05 | 17 to 18 |
| a child's, every let-go 0.10 s late | 3:51 | 3:30 | 24 to 27 |
| a child's, Easy, 0.17 s late | 3:24 | 3:28 | 20 to 22 |
| sloppy (slips up to 40 px) | 3:17 | 3:15 | 16 to 17 |
| impatient (never waits) | 4:05 | 3:08 | 29 to 47 |
| never stops | 4:01 | 3:06 | 44 to 68 |
| blind, holds, rests | not at the end, as it should be | the same | |

Late, the mean of eight: 2:45. Finger to flight 0.12 s in the middle, 0.21 at the most. No heart is ever lost.
**Under the aim:** the sure hand, 1:57 to 2:01 (asked 2:03 or more). **Over it:** impatient upright, 5 s over 4:00, and never stops, 1 s over.

## Which trees went out, and what came in
31 were in the stranger's build. Out: 23, 27 and 29 (you said 23 and 28). 27 for 28, because the stranger's count left the table out: it is the tree "to the left" they meant. 29 as well, an old one that asked nothing new and cost the ordinary hand 8 s. 11 stays. In: one calm crooked tree in the first half (now 6), to the left: 2 s for everybody and nobody misses it. So 29.
Two other things shorten the ordinary hand and not the sure one: a miss at 19 and at 24 no longer sets him a tree back (18, 20 and 23 still do); and **after a miss nobody stands a whole breath**: the mountain holds its breath as he climbs back, and 1.3 s later comes the one this tree wants (old trees 1.6). Before, it could be 3.9 s.

## The stranger's seven
1. **The patient tree looks patient:** its leaves hang folded while it blows, and open wide in the still before a breath: now.
2. **The sleeper answers at once** when he lets go and nothing flies: a paw comes up and holds the trunk, a grunt.
3. **A soft pull against the wind:** he hops up a hand's breadth, the leaves blow against him, he drops back into the tree.
4. **The words name the cure** for the last miss at every tree, not the first lesson again.
5. **The friend's goodbye stays a goodbye:** after the table Dot pulls at the leaf with him.
6. **The empty blocks after the second flag** are gone: two asleep on top of each other, and then the pillow tree.
7. **The held thumb at the first edge:** the level's own put-back now follows the rule: he stands till the thumb is lifted, and after 1.2 s "Lift your thumb. Then push again." With a test.

## The tree by tree (what each asks anew; no two in a row ask the same: a test holds it)
1 near · 2 far · 3 to the left · 4 middling · 5 crooked, half bent already: a small pull · 6 crooked the other way, to the left · 7 a breath begins · 8 WAIT for the wind · 9 OLD: be there before it · 10 to the left: the wind in · 11 near: the wind is too much · 12 crooked against him: thumb and wind · 13 wait · 14 OLD, onto the walk · 15 one sleeps on its tip: not his throw · 16 the mouth: go WITH it · the cough · 17 short, short, LONG · 18 to the left, as it draws in · 19 near: between them · 20 crooked against him · 21 OLD, to the left · 22 a bed: softly · 23 OLD, to the right · 24 wait, onto the walk · 25 the table: none at all · 26 wait · 27 near · 28 a bed: softly, AND wait · 29 the last mouth, and the light.

## CHECKED on 6bda16160b
tsc 0 · generality and artcheck PASS · the 101 test files round it (trees, sounds, cameras, bosses, thumbs, paint, toys, test-link tools): 738 pass, 4 red, below · draw check on the painted level, 24 places, both ways up: PASS · smoke and blank pictures PASS · late and child, one run each · the pictures looked at.
## RED
- inventory.test.ts (counts twice): only in my working copy without reference/; on the branch it passes, 10 of 10.
- dressUse.test.ts: 'w9dusk' has no level till 9-7 stands in its place; 'w9leaf' and 'w9rose' are red on the base already.
- dressLoad.test.ts: "9-4: props/dress.webp", red on the base already.
## NOT RUN
clipcheck on this state (last PASS on 2176d3b4c; no screen or button changed since) · the full suite · paintcheck · the bots · the sounds heard by anybody · a real phone.

## Open
- **No petals:** the level has none laid, so the most on a screen is 0.
- He is under 45 px while the view over the day is still open, if somebody throws in it without looking (34 to 37 px, only the thumb that never stops).
- For a phone without sound: the smoke on the mountain that goes with the far snore is not in.
- No small nod when he sits down at the table.
- Making it the real 9-7: ENG-W5H's change of places (712dbd822e), the goal line, map word, journal, sky row, its own spoken lines heard in the real game.
