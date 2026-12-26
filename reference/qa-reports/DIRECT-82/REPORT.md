# 8-2 "Night Blooms", the whole level in paint (DIRECT-65, 12-25, 1:54 PM ET)
**No person has played it.** W8-PITCH-2 played the gray level (5c6d893e3, YES) and the paint up to the mountain (a4fd3bd15: hops YES, paint not yet, for dark patches in the rock; they are gone).
Toy: `python3 tools/testlink/build.py --toy w82`. The paint: `reference/art/w8-blooms/NOTE.md`. $0.

## The day of the release (Sat 12-26, 3:24 PM ET)

- What changed and why: TURNOVER.md. Pictures: `the-last-day.jpg`.
- **Two real faults came from others' hands, not mine:** ENG-BOTS2's child thumb (letting go once more dropped him) and READ-2's cold play (a log that ends in the dark; a flower that seemed dead).
- **Two came from tests that had never run:** under two minutes for a quick hand, and four flags where the rule asks ten.

## The stems (4:51 PM ET, 12-25; paint only)

- `the-stems.jpg`: no stem ends in the air any more, awake or asleep, the mangoes' neither. They go up out of the picture, into the rock over them, or to the next flower up on the same stem. The bends stand still in the world, for this picture climbs with him. One whose flower is far down under the picture fades out.
- The faint gray line across the bark, wherever its picture begins again, is gone.
- Drawing at ten places: 5.2 screens a frame at the most, 0 gradients (counted before the bark line).

## The level check walks both worlds (4:29 PM ET, 12-25)

- The full tests on a8ba60895 went red in four places (stopped at 3,277 passed): a wrong font in a gray label, and three where the general level check took 8-2 for one world and found no way to the door. No exception was made: **the check learned it** (`dreamCheck.ts`, as `waysCheck.ts` for 7-8's tower).
- New, and true of the whole level on both settings: **from every floor he can stand on, awake or asleep, there is a way to the door**, wherever the tapir lies. Proven red by planting: a pit in each world, twelve flowers taken away, the tapir, his eyelid, the boughs of the tree, a petal in the wrong world and one in the rock.
- What it does not judge: time, and that the tapir turns over. Those stay with the hands that play it.

## Looked at on the screen: who is lost, and the stars (3:41 PM ET, 12-25)

- `who-is-lost.jpg`: Dot's three lines, both ways up. **They had never been said:** on Tips, the setting a child has, the game lets only a key that begins `struggle:lost` through, and mine did not. The test asks the setting now.
- **Late is worse than lost:** "Sleep on it." waited its turn and came up over him asleep. As he gets on, what still waits is taken back (`PieceHost.helped`, over the guide's own closeAbout). Not said once in 30 s, both ways up.
- **Help before the joke** (the lead): the first line does not wait out the 30 s between two lines on Tips (`help`'s `now`). In the game, both ways up: asked for at 12 s, there at 13 s, with the joke tapped away before it; it was about 30 s.
- The game's general "Try over here." is quiet here (`StagePiece.helps`): to and fro is how this is played.
- `two-stars-three-stars.jpg`: 14 petals two stars, 16 three, both ways up. He was set from petal to petal by a script for these, so their times mean nothing.

## In its place in the game (3:21 PM ET, 12-25)

- **8-2 is on World 8's list** (a61012fee, one commit), with main 0.10.25 and ENG-W6MUD's e823ab22f under it. Nothing is counted, no clock. Third star: 15 of the 20 petals. The words are the lead's picks; three short lines for who is lost, and for nobody else.
- **Played to the end card in the real game** by touch, both ways up, Normal: 139 s sideways (14 petals), 143 s upright (16), no falls (`in-the-game.jpg`). Those two still had the first rule for the third star (the firefly counted too).
- **The stall had a name:** one thumb flicks, the other lands and pushes before the first has lifted: the touch code before 0.10.25 lost that push in 12 of 519 tries, today's in 0 of 240,000. A test in touchGestures.test.ts, red on the old code. Then ten of ten whole plays on the page won (8d02e9995), five Normal and one Easy sideways, three and one upright, 132 to 174 s.
- **Cheaper to draw** (ENG-LIGHT): drawn lean, and World 8's own sky no longer lies unseen under it, on the page and in the game. The look compared at five places upright: the same to my eye. ENG-LIGHT measures the gain.
- **What it loads first:** 26 pictures of the old stage's animals and props out, 8 in.
- NOT CHECKED: a phone, the sounds by ear, the slow gates, the new pictures in the master catalog.

## Mended after the page went out (2:42 PM ET, 12-25)

- **Before the first flower** a slow thumb that fell beside the last boughs stood there for minutes: the only boughs over it were 170 px up. One is 42 px lower now (128 px, an easy double jump), and a test holds it for every floor there.
- ART-W6's second mountain (1de4dbfde): kind lashes, uneven folds. The pale strip and the thin black line at the steps of the ground are gone (pack.py `noline`).
- The world's line at the door is off here (`quietDoor`, a level may say it now, not only the great bird); a test with the switch on and off. Nobody comes past the door any more.
- **Touch plays:** upright won (162 s, 1 fall); sideways, the same hand, won once (165 s, 3 falls) and once stood still in the tree from 72 s to the end of its 200 s. It was the game's old touch code (above).

## His mountain painted, and the mango waits (2:28 PM ET, 12-25)

- **The last dream is ART-W6's painting now** (9691e4733, joined): the places to stand are folds of his own fur, his lid is the last step, his own brown eye opens under it and its black takes the picture (`the-mountain-wakes-up.jpg`, `-side.jpg`). Drawing: 2.9 screens a frame upright, 2.2 sideways, 0 gradients (limits 7.5 and 2).
- **The mango waits for him** (W8-PITCH-2, the lead): the tapir's nose goes up only once Pokey is on the bough beside it.
- The thin see-through strip on the rock's right edge is gone (W8-PITCH-2).
- **Only in the level itself:** the bar at the top counted to a door that is away while he dreams, and there was no wall past the door; both mended. Dot flies ahead from his shoulder to her bough, so there are never two of her.
- By touch on the painted page, Normal upright and Easy sideways: both won, no falls (199 s and 160 s; the machine was busy with the full tests, so it ran slow).
- NOT CHECKED: a phone, the sounds by ear, the slow gates.

## Look at
`the-turn-upright.jpg`, `the-turn-sideways.jpg`, `waking-sideways.jpg` (0.1 s apart) | `the-bridge.jpg` | `the-mountain.jpg` | `the-end.jpg`. (The bright strip at the rock's left edge in the older ones is darker now.)

## New since the gray level
- **The tree:** two turns went, one new one came. Asleep a mango hangs before the trunk, the tapir's nose goes up, it stays there; awake it lies there, and its back is the bridge to the other side. From the bare stump under it nobody gets across (0 of 54 tries), from its back 49 of 54.
- **It turns over:** it curls up and lifts him 10 px, then sets him down on the side with ground. Never while he runs.
- **The mountain:** himself, curled up, from our own story page. Eleven places to climb and his eyelid; 6 to 8 s for the computer's hand.
- **The door** takes him only after somebody in the tree behind it has opened his eyes, looked at him, and shut them (ART-W6's).

## Found and mended by hands that wander at random
1. Awake there is no ground under the first flower. Who let go there again and again fell for ever. The second time he is now set back on the side where there is ground.
2. Fallen far down the tree, he waited in vain: the tapir stayed at the new mango. It leaves the fruit now when he is 700 px below it.
3. One gap on the mountain was too wide (up to 47 s lost there). One step moved.

## Checked
- 33 tests of the dream among 81; tsc; generality.
- The computer's hands: the level 48 of 48, the heart 68 of 68, and 60 of 60 that ran, hopped and let go at random for 15 s first.
- Length: quick 112 to 124 s, ordinary 121 to 148 s, Easy 134 to 156 s. **The very quickest is up to 8 s under two minutes;** W8-PITCH-2's plays of the longer tree took 165 to 218 s on Normal.
- By touch, whole plays in real time, on 4adb2d72b (since then only the pictures of him at the door changed): upright 147 s with the find, 1 fall; sideways 134 s, 2 falls; both won, no page error. On the build before, Easy upright 141 s, sideways 165 s with the find; both won.
- Drawing: 6.1 screens a frame at the most (by the door, upright; 7.5 allowed), no gradient made in a frame. Counted at four places, both ways up; not on the mountain.

## Since then: the bell, his yawn, petals, flags, Dot's feather, the firefly
`bell-and-yawn.jpg`. The pink bell with World 8's note stands on the fifth bough. At the first flower he yawns with both hands in it (the middle of our own idle-yawn), and Dot after him; till his yawn is widest (1.15 s) lifting the thumb opens nothing. 20 petals, each in one world only; a quick hand takes 16 to 18 on its way. Four flags, awake only. Dot has lost a feather of her tail. The letters are in the game's own type.
Times now, by the computer's hands: quick 113 to 125 s, ordinary 124 to 141 s, Easy 136 to 157 s. The reading of the note is not in them, and the toy does not open it.

## Not checked, not in it
A phone; the full suite; the slow gates; sounds by ear. The pictures are not in the master catalog yet. The mountain's picture is not good enough (the lead, 1:59 PM): ART-W6 paints him, the fur steps, the lid and the eye.

---
## Older: the whole level in gray (DIRECT-65, 12-25, 12:26 PM ET)
**Nobody has played it.** The heart was played by W8-PITCH-2 (a21a376d1, YES); parts 1, 3 and 6 are new, and only my scripts have been through them.
Toy: `python3 tools/testlink/build.py --toy w82` (it opens the level; "The heart alone" is the old road). Laid in `src/game/direct/level82.ts`. Picture: `the-level-in-gray.jpg`.

## What is new
1. **The first flower.** Eight easy boughs up through the crown; the floor rises with them, so who falls loses a step or two. Dot sits by the first flower. He takes hold, a breath goes up from him; a second later her beak opens wide.
3. **The tree twice.** Four turns round one trunk, up one side and then the other: awake up two boughs to a flower, asleep up three to the next. Wherever he wakes, it lies under him. No fruit. On top a stretch with nothing asked.
6. **The door.** It lies before it. He comes, it opens one eye, looks at him, and shuffles over; while it does, two huge orange eyes open over the door. It moves awake here and nowhere else. No words.
- **The dream's sky:** no trees, no mountains; big slow stars, and a floor of cloud under him wherever he is.
- The giant's chin tuft is gone; a beard looks out from under his jaw, the same fur as his back (`his-beard-and-his-back.jpg`).
- He is caught 640 px under his last place, so nobody falls for long from the tall tree.

## Length (on the engine, 48 plays, all won)
| hand | the plain way | with the find |
|---|---|---|
| quick, 0.15 s | 116 to 118 s | 126 to 130 s |
| knows it, 0.3 s | 122 to 126 s | 134 to 137 s |
| ordinary, 0.35 s | 124 to 144 s | 139 to 148 s |
| Easy, 0.5 s | 139 to 148 s | 155 to 168 s |

**The very quickest hand on the plain way is 2 to 4 s under two minutes.**

## By touch: four whole plays, all won, no fall, no page error
Upright 126 s, sideways 144 s with the find (just before the last change: the two eyes moved over the door, the door behind the tapir); after it upright 139 s with the find, Easy sideways 151 s. Since then only the beard was drawn again, nothing in the rules.

## Found and mended on the way
- A dead end in the tree: he woke at a turn's first flower, fell, and the tapir lay on the one bough he needed, out of reach. One more small bough in each turn.
- The door opened only after he had walked by it, and he stood there hugging the tapir.
- After the tree it lay so close to the two fruits that nobody could lead it past the near one. The stretch on top cures it.
- 74 hands that ran, hopped and let go at random for 12 to 15 s, on every part of the way: all got to the end.

## Not in it
The pink bell with its note, flags and petals (they come when the level gets its place in the game), the feather missing from Dot's tail, his own yawn (idle-yawn) and any paint.

## Doubts
- **Four turns may be one too many.** They differ by side only. If it drags, one comes out, and the level is about 8 s shorter: then under two minutes.
- Upright, in the tree, many boughs and dotted lines hang over each other. I can read it; I know it.
- At the end a runner sees the eyes for about a second before the win.

## Checked, and not
Checked: tsc, 27 tests of the dream (three new for the level), monarch, piece sounds, ciTests, generality. **Not checked:** the full suite, the slow performance gates (the tree and the cloud floor draw more than before), a phone, sounds by ear.

## 12:34 PM ET: whichever fruit he stands beside wins (the lead, from W8-PITCH-2)
Of the two, the tapir takes the one he is nearer to; and for 2.5 s after it has set off it still minds him: if he runs to the other, it turns and comes after him. By touch 4 of 4: he stops beside the right one or the left one, upright and sideways, and it eats that one. My first cure passed on the engine and failed by touch: a hand looks for a second first.
