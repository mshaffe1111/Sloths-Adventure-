# ENG-W7DIG: carved pictures that play: the three digs and the two crossings (12-23)

Branch t-eng-w7face, base 967e46e5, and since 88f121346 World 6's base too (t-eng-w6lights 76bcbeefd merged in). The lead has played the first two digs
and both crossings and accepted them; Matt has the first two digs and the first crossing on private pages. **What Matt thinks is not known yet.** CHECKED = I ran it or looked at it.

**Play it:** `python3 tools/testlink/build.py --toy dig`, then serve `tools/testlink/dist-toy-dig/` (74 files, 20 MB). Built only, not put anywhere.
A page that opens on the crossing, for Matt: `--toy dig --first cross`, in `dist-toy-dig-cross/`: the feet, then straight on to
the water. Matt's is built at 7062a1498.
Walk to the big carving, stand still, and he is in. Thumb anywhere. The "•••" chip holds the pictures, stone or fireflies, sound, and the plays written down.

## World 7's last doors say one sentence (12-24, 6:46 PM): for the release after World 7
MIND THE STEP. THE FLOOR IS NOT VERY GOOD. READ-1 found three words missing (7-2, 7-5, 7-8: never laid) and two cut upright (7-3, 7-4; 7-6's too). `words/eight-upright.jpg`, `words/eight-sideways.jpg`.
1. **For the sheet of eight he was put at the door by hand**, and what lights IS and NOT was set off by hand. 7-2, 7-5 and 7-8 were then played from their start to the door on the real page, both ways up, Normal, one seed, no heart lost: the levels' own hands (7-8: the middle bot's thumbs, recorded) through the game's touch calls, the last steps by a finger on the glass (`words/played-to-the-door.jpg`). No real person has played them, and Easy only without a page.
2. **7-2, upright:** the slab's left edge leaves the picture once he is inside the bird's gate; the word itself stays whole.
3. 7-1 (MIND), 7-7 (NOT, on its stone figure before the door) and 7-9 stand as they were. 7-9 looked at, both ways up: GOOD. first, then the whole sentence over him, all of it in the picture (`words/good-on-the-brow.jpg`; its ending was run through quickly by hand).

On a gate the sign lies in the place of its top stone (`LIT.lintel`): beside the door an upright phone cuts it, higher up the progress bar or the menu's leaf covers it sideways. What the door calls ("Touch the door!") stands under it; 7-1's sign had hidden it.
Held by `wordsByDoors.test.ts`. The check for hanging stone (`hang.ts`) now counts a sign on a gate as held by the gate: 7-5's gate stands on a step that floats, as steps may.
CHECKED on d33fc8187 (after it only this report and stills): levels.test whole, slotcheck (3264 builds, none), paintcheck, thingsee, the draw check (7 levels, both ways), nothing hangs in World 7, 192 tests of these levels, every level played to its door without a page on both settings. The lock against World 7's head 02a120c50: 93 of 100 stages unchanged; 7-1 to 7-6 and 7-8 differ in words, columns and the door's call, no platform.

## 7-6, a fresh push up under his own roof (12-24, 5:18 PM): for the release after World 7, not in d8424dcd8
READ-1's find: he hangs from his own roof, the thumb has lifted and pushes up again. A slow push was not heard, a quick one let him fall. Now, where that roof leads up, a fresh push, slow or quick, does what the held one does.
1. **What it takes away:** under such a roof a quick flick straight up no longer lets him go. Down does, the Jump button does, and a leaning flick only when it is fast (READ-1: 50 px over and up in 150 ms, not in 180; on the Pad at any speed). Down is the way off: no tip should count on the lean. Under a roof that leads up nowhere all is as before.
2. The touch code is not changed: the engine tells the thumb that such a roof is a climb (`roofLeadsUp`, engine.ts onVine).
CHECKED: a child's finger, Normal seed 3, both ways up, at the door (upright one heart lost on the last floor); pace whole; 193 tests. NOT run: Easy by finger, DIRECT-64's holds, READ-1.

**d8424dcd8, the hash that went to ENG-W6A:** paintcheck, draw check, slotcheck, thingsee pass; the lock against ca0a30f00: 98 of 100 stages unchanged, 7-6 and 7-3 differ (7-3 by ENG-W6MUD's two rows, in the World 7 tree already). DIRECT-64: no dead hold in 2,590, 144 of 144 runs at the door. READ-1: go. Under a roof he looks the way he goes (up carried him along it backwards; found by looking, cured).

## 7-6, the two dead corners and the narrow push (12-24, 4:34 PM), worst first
1. **Changed for everybody who climbs his own wall:** up held under a roof that leads up at its other end now goes on along that roof and round it. Before, he hung in the corner. A thumb that leans does what a straight one does.
2. **Corner B (x 6,714) was not stood in again:** the play that led there runs otherwise now. What cures it is asked of every hold in 300 random halls (29,386 holds, `dugHall.test.ts`): up, up leaning the way the road goes, or a flick that leans there, one of them moves him.
3. A push away from the wall he hangs on does nothing half way up it, as before: holding on is safe. Up works there.

| | now |
|---|---|
| The short push (18 px) | Counts on a wall he dug, nowhere else (`InputEngine.onDug`). READ-1's no to 607342368 on trees |
| Trees, lianas, nets | One finger while he holds them: the same words as 0.10.23, 20,000 strokes and 20,000 on the Pad (`tools/qa/climbSame.ts 1d238af0b`, jump help off). 69 strokes differ, 44 with a second finger, 25 begun before he took hold; all from the thumb commits READ-1 passed |
| Corner A (x 13,368), both settings | Up, and up with right, take him out on top: DIRECT-64's own tool, seed 16 |
| A roof that leads up nowhere | A flick that leans into the wall lets him off it |
| The second carving's line | "No cats this time. I just want to sit beside him.", 3.5 s before it opens |
| The dead end's line | "Dead end. That cracked stone behind me?" |

CHECKED with the corners in: a child's finger, Normal seed 3, both ways up, at the door, no heart lost; pace whole on both settings. NOT run with them in: Easy by finger, paintcheck, draw check, thingsee, lock, slotcheck. The full list is running on 1b0f0663c, the hash before the corners; red so far only climbTop.test.ts, red on the World 7 tree without this.

## 7-6 after READ-1's cold play: b204e1fdc (12-24, 4:00 PM), worst first
1. **Nobody has read these cures cold yet.** READ-1 has the hash and the places.
2. **On Easy the child's finger fell once on the last floor, both ways up** (one seed); it cost no heart in the end and he came to the door. On Normal, another seed, he did not fall.
3. **The second carving opens later the first time:** it waits till "No cats this time. Just reach him." has stood 2.6 s, about 1.5 s of standing at it.
4. The hash carries ENG-W6LIGHTS's thumb commits (607342368 and its parents), which touch every level. The lead lets them into World 7's tree only after READ-1's go.

| READ-1's place | now |
|---|---|
| A push to the side on the claw wall did nothing | One cure, ENG-W6LIGHTS's, in the touch code, for every climb. Mine in the engine is out. `dugTouch.test.ts` green on theirs alone |
| The wall that ends the road, a dead end | After 5 s there Pokey says "Dead end. That cracked stone above me?", now "behind me" (Dot is away in World 7). Upright the picture goes over to the stone and back, he still in it, the card up. Sideways the stone is in view, nothing moves. Whoever has cracked it hears nothing. `dead-end-upright.jpg`; the new wall, `beat4-wall-sideways.jpg` |
| The rule changes without a word | The line above, before the carving opens: nothing lies over an open one |
| What the stone is for | Claw marks and arrow under the nearest stone after the first catch, not the third; the cat still gets slower only at the third |
| "Reach the shrine" | The card says "dig your own way down" (`stagePlan.ts`, the level's own words) |

A fault of my own on the way: upright the first version of the dead end's card vanished as the picture moved; the tests were green. Found on the page, cured, and the test asks for it now.

CHECKED on b204e1fdc: the finger (child) on the dev page, Normal seed 3 and Easy seed 5, both ways up, at the door; the lock over 100 stages, 16 layouts (against 9d1684c25: only World 7 and 6-7 differ, 6-7 by READ-1's plank). CHECKED on the join before it: 148 tests of level, touch and carvings. CHECKED on b204e1fdc: the pace, whole on both settings (Normal 136 s, longest quiet 3.9 s of 4; Easy 140 s, 3.8 s).
ENG-W6MUD's, on 317797ff3 (same but for touch code): paintcheck, draw check, thingsee pass. Slotcheck on b204e1fdc: 3264 builds, none found. NOT KNOWN YET: the full list (ENG-W6MUD runs it).

## 7-6 after ENG-W6MUD's two reads (12-23, 9:45 to 10:00 PM), worst first
1. **The friend's hole and the honest fingers have been read by nobody cold.** Both come from ENG-W6MUD's reads; they know the level now.
2. **Left as it was:** the brown crust does not break from below (6 s of trying); the low step in a tunnel says nothing; in the slab room the way back up on the right of a fallen slab took 5 tries.
3. **The great hand over the drop is easier than it was meant to be:** an ordinary hand that spends its tiles is caught 38 times in 40 on Normal (it was about half). Running straight over never works, standing still only on Easy.
4. The draw check does not count the hall falling, nor the hand coming up.

| ENG-W6MUD's find | now |
|---|---|
| The hand: 7 of 14 losses, "nothing says it is a friend" | **Beat 7, new:** a hole in the road as wide as the hand, too deep to jump out of; the hand lies open in it under a petal, glows, and lifts him out. Nothing to lose. `open-hand-upright.jpg`, `open-hand-sideways.jpg` |
| He fell through fingers he saw | They wait pale at the bottom; once they climb, the hand comes for whoever falls (`HURRY`). After two misses on Normal it is there as its breath is out: a child, twelve plays each way, never more than two hearts. |
| "Held right he stops at the lip" | After 0.9 s it takes him over. |
| Under a pocket's roof "up" did nothing, 12 s | Up takes him to the end of the roof that leads up, and round it. |
| Tiles and fingers behind PUNCH and KICK | ENG-STEPFOOT's `host.clear()` in the dug halls and on the last floor. `last-floor-buttons-sideways.jpg` |
| A strip of sky under the ground | Gone. |

**The great hand is carved stone now** (ART-W6): finger, fingertips, palm, and the fingers fold down flat before his feet are there (`hand-folds-for-him.jpg`).
**The draw check opens every carved picture of a level by itself** and plays in it (`tools/perf/run.mjs`); one that does not open is an error, tried with a planted one.
**The dead thumb** (a thumb that came down on a line's card was dead for as long as it was held; found here in the real app): ENG-W6MUD's cure is in, mine is out.

## 7-6 after READ-2's cold read (12-23, 8:30 to 9:10 PM), worst first
1. **A child's finger still loses hearts on the last floor:** 4 sideways, 0 upright in the last run (2 and 3 in earlier ones). Three of the four: he waits on the first tile a moment too long and goes down with it.
   After his third miss the palm comes sooner, and he gets through. That is the floor's own rule, untouched. Nowhere else did he lose one.
2. **The fingertips could still say "I have you" too soon.** They are far and dark until the palm is near, and at his feet when he may fall. Only somebody who has never seen it can tell. Whoever drops early goes through them.
3. **The hand's flowers** hang in the middle, and he is mostly at the right as it lifts him: he has to walk to them. A practice hand walks past them.
4. **ART-W6's frame of Pokey looking down** has not been seen by the lead yet.

| READ-2's find | now |
|---|---|
| 1 four hearts in a row at the gap | The level's first cracked tiles have a floor right under them and come before it (beats 4 and 5 changed places). 190 px of quiet floor between the door and the edge. Roof 160 px, Easy 170: pressed 30 to 50 px early 95 in 100 land on Normal, all on Easy (were 67 and 90). |
| 2 the pit with the hand | No stripes. From the first tile that goes, four great fingertips come up out of the hole. Flowers in the middle. `hand-tips-upright.jpg` |
| 3 he went through solid rock | The rock stops his head (ade6323b0). |
| 4 the finger lit up and dropped him | It never lights. It sinks 9 px under him, trembles, and grit runs from its joint. |
| 5 claw marks to a closed ceiling | Bright only on the way that leads out, from wherever he stands; the rest worn. In 12 halls 119 of 531 are bright. `marks-that-lead-out.jpg` |
| 6 heart and flowers nobody can take; the seeds | Carved gray in the picture, in colour out in the hall. A seed dug up is a petal in the hall, under where it lay. The first of the five had lain hidden under a scratch: that was "one goes, another appears". `three-digs-now.jpg` |
| 7 the Jump button's pad | Four arrows in a picture, no PUNCH and no KICK; a tap beside JUMP is the picture's tap; sideways the pad stands beside the picture. **Not done:** the buttons still lie over the dug rooms' floor. |
| 8 one square short looks open | His own figure stands there (465177f69). |
| the stone read as a coin | A boulder with broken faces. |

**Played by finger on the built page, start to door, both ways up:** ordinary, Normal: 133 s, no heart lost, both. Child, Normal: 156 s upright, 158 s sideways. Child, Easy: 207 s and 156 s, no heart lost. No page error.

**Nothing lies over an open picture** (DIRECT-61 found it in the real app): hearts, lives and goal fade, the menu leaf stays, a card that was up waits and comes back. `open-picture-real-app.jpg`

**Holding on is safe:** pushed at, a wall keeps him where he is, and after a second he looks down over his shoulder (ART-W6's frame, `look-down.jpg`).
CHECKED: `waysOut`, `wallLook`, `dugFinds`, `palmToy`, `greatHand`, `directLevel76` tests; the pad by real touches both ways up (four ways and the tap); stills of each looked at both ways up, the look-down upright only.
The finger lost up to 6 hearts at the gap in two runs: all five falls I read in its log were the practice hand's own mistake (with his middle past a tile's end it took him for safe and walked off). Mended in the hand, not in the game.

## Worst first
1. **Whether any of it is fun is unknown.** Practice hands say it can be done, not that anybody wants to.
2. **Sideways he still can't see the foot of a deep shaft:** nearly four rows, a shaft can be seven. So nothing down there can hurt: a level that lays anything in the hole
   but things to pick up is refused, no fall in his own hall costs a heart (ruled 3:29 PM), and walking off a deep edge he turns and holds his own wall.
3. **Nobody has played the very last change by hand.** My finger script is green on the built page for all three digs and their halls, both ways up. DIRECT-52 played it by touch
   to 56f3b3ed1 and said yes to that one for Matt's page; the grip on the far wall came after.
4. **"A lot goes" is mostly what he can ride down, not what drops by itself:** a typical first dig by a practice hand opens 2 of 9 bays, and leaves 6 cracked bays and
   3 cracked floors between his tunnels (none between tunnels in 3 of 60; in 12 of 60 for the child's hand).
5. **Sideways he is small** while the view is drawn back for that first look.
6. **Dig 2 no longer catches a careful player much** (ordinary hand 0.03 times a play): those under a held stone let him be now. A child's hand 1.2 times.
7. **The hearts and the picture have not been seen together** sideways, where they should sit beside it.
8. **Not in:** a tap as a tickle, the giants looking away while he sits in the eleventh chair, level bots that can play a picture, anything for World 8's list.

## He digs, and it falls (7-6; joined with ENG-W6LIGHTS's hall, 2:00 PM)
The carving hangs over the sill of the hall. Done, it stays up. **It falls in the carving** (the lead's choice at 2:21 PM, DIRECT-52's idea; my pulled-back view is gone):
at the size he dug it, all dark round it, his lines crack, shaft after shaft drops out in his order and leaves his white shape, and the way out lights yellow. He is rubbed
out by the face and drawn again on the top line beside his first shaft; the view goes in there, the little shaft grows till it is the big one, square on bay, and
the picture opens on him. The last of that shaft still goes down beside him.
- **From his last square to his thumb:** 3.0 s the first time since the game was opened, 2.0 s after; Easy 4.5 and 3.0. No thumb makes it shorter.
- He stands 100 px from that edge, on a bay that never cracks. A thumb that came down while it fell stops him at the edge; pressed anew, or a jump, he goes over.
- The hole is dark and darker going down; his landing is in view (see 2 above); the slabs carry their piece of his tunnel.
- **What fell lies at the foot of his great rooms**, three bays wide and four rows high and up, as a heap to climb: more dug, more steps. In 60 first digs 16 have one (the child's hand 34).
  Each stone lies there only if no road is lost by it. Light falls down each shaft and lies on the landing. `fall-dig-all-upright.jpg`.
- **Floors between two of his tunnels are a thin crust of earth** (the lead's ruling, 4:14 PM): brown, 40 px thick, over loose dark earth. Threads of light fall through it before he comes; once he
  has trodden on it, it sags, light tears through, more and wider, for its 2.0 s, and it goes. Nothing like a cracked tile, which holds 1.1 s. The square under the crust is still solid to its foot, so the
  loose earth is drawn: his head stops at something he can see. `crust-upright.jpg`, `crust-sideways.jpg` (a still each fifth of a second; he was put there by a script).
- He rides that slab down, for nothing: on in digs 1 and 2, off in 3 (`falls.cracks`). In 600 digs no mix of them gone lost him his road.
- **Dig 3's hall has its petals and heart**, and the picture's top line shows them: hollowed under, a petal shivers over the hole and goes down with the rest, once.

Sheets, a still each fifth of a second from 0.4 s after his last square, from the page: `fall-dig-upright.jpg`, `fall-dig-sideways.jpg`, the same for `dig-second` and `dig-deep`.
The picture hands its squares to every piece on the stage (`PieceHost.handOut`, `StagePiece.takeSquares`).
CHECKED on the engine (`src/game/digFalls.test.ts`), all three digs played by a hand, Normal and Easy: every square he hollowed is air, every other rock; it falls
without a step from him; a road out of every dig tried; out by thumb at all three doors; not one frame without his picture; left unfinished, the hall stands. ENG-W6LIGHTS's walker (`tools/inspect/dugCarved.ts`) does each hall by the phone's own touch, there and back and out
with every cracked floor gone.

## 7-6 as a level: what its layer (DIRECT-58) has from me, 12-23 evening
- **Three halls on one level.** Each falls by the picture that hangs over its floor. `threeDigsLayout` (digHarness.ts) lays all three on one road; the page: "All three digs, one road". `digThree.test.ts`.
- **The hand for the test bots:** `tools/difficulty/pictureHand.ts`. A bot that only runs right gets from the first step through three digs and three halls to the door: 48 of 48 runs, no heart lost.
- **Hall 2's petals** lie in the rock till it falls; then one lies on each of three crusts he left, 99 of 108 beside the short way out. Left on a crust that goes, a petal goes down with it. From the sill
  a hand gets any one of them by phone touch (54 of 54). All three in one go in most digs, not all: a crust that has gone may have been the way to the next. `dugFinds.test.ts`.
- **The first dig four rows deep** (`dig-short`). A child's hand is put out 0.9 times, an ordinary one 0.2 (the six-row dig: 0.8 and 0.1). Its board is 9 by 6 (the lead's yes to B, 6:18 PM;
  `four-rows-A-or-B.jpg`): no dead rock, and sideways a square is 62 px instead of 41.
- **He calls:** with a stone held over his head a tap ends their yawning and they come. Anywhere else a tap is nothing. By practice hands it changes next to nothing (1.6 s at most): an answer for a
  thumb that waits, not a new skill.
- **Out of the hall under its roof he lets go where the hall ends** (DIRECT-58's find: he hung on along thin air).
- **The great hand** of the last floor (`pieces/greatHandArt.ts`; a faces row with `hand: true`): the finger he drops on to stands on its own joints with its print to him, bends back into its hole;
  the palm comes up flat like a hand under a tray. DIRECT-58's rule and numbers are untouched, and the row plays frame for frame as it did in stone. No face on it; print and creases glow as it hears.
  `great-hand.png`, `great-hand-upright.jpg`, `great-hand-sideways.jpg` (a hand in the page plays it).
- On the page by finger: the four-row dig, the first dig of the three-dig road and dig 2, both ways up. Nobody has played the three-dig road through by finger.

### What READ-1 met cold, and what was done (7:38 PM; READ-1/dig-7-6)
| Met | Done |
|---|---|
| Right held runs past both pictures, and past their flags | A sheer wall stands right behind each picture till its hall falls, and one at the hall's far side for good. Right held from the first step, or from each flag, ends IN the picture, with that flag his. 600 tries with jumps, 200 a picture: nobody past (`shutHall.test.ts`, 4 of 4 planted faults red) |
| The picture does not say which one is him | He leaps in: from where he stands, as big as he is, into his square; the light goes from the big one; there he waves once |
| nor that down digs | The two squares down from the one beside him are scratched open, crumbs fall, a mark points down. Under him himself is the hall's sill, hard rock |
| nor what it wants | On the face's brow a cat for each cat, gone from there when it is gone. Pictures 2 and 3 end when he stands beside the face: there it wears his own head. Pushed too early it frowns, eyes shut, and what is left lights up, on its brow and in the picture |
| The fingertip looks like a place to wait | It empties |
| The white slab looks like a floor | Gone. The lights running up the walls stay |

NOT known: whether a new player reads the brow. That is READ-1's to say. `picture-opens-upright.jpg`, `picture-opens-sideways.jpg`.

### After READ-1's second, half read (7:59 PM; the lead's yes, 8:07 PM)
- **No cat goes home any more in the first picture.** After every third catch the one that caught him is slower and yawns longer, its lids half down, and the earth under the nearest stone is scratched open. 1,200 plays by three hands on
  both first digs: every one done, every cat by a stone. The slowest of a child's hand took 134 s.
- **There is soon a stone again:** 0.6 s after the last has gone, in whole earth, else in one of his tunnels, and the square under it closes. Longest without one to use in 240 plays: 3.4 s, once 91 s.
- **Two old faults came to light by it**, both hidden by the cat that went home: one behind a stone in a tunnel walked to and fro before it for ever; one that came through the earth from next door sat on him as a pair of eyes. Cured, tested.
- **Pictures 2 and 3:** pushed too early the face shows HIM standing where he is to stand, a bright rim round him, coming and going. `picture-tired-and-him.jpg`.
- **The roof of a tunnel lets go** by any jump and by a thumb down held on; a hop to the side never takes one.
- **By a child's hand, finger, Normal, seed 4: 4 and 5 hearts lost, all on beat 4's tiles,** and at the door after 173 and 185 s. The ordinary hand loses none there.
- NOT done: he looks over his shoulder when he is pressed against a wall. There is no painted frame for it.

### What fell lies in his way
On a flat stretch of more than three squares in a hall that has fallen lies one lump of what fell, a hop high (34 px, 64 wide): a stone of his carving on its edge, the stone hat off a sleeper's head, a root; never the same twice
running. One is enough up to seven squares, then a second. Never beside a wall, on a crust, on the heap, under a drop, where a petal lies, or in the way out. A crust that comes down on one breaks it.
**What is left:** in 7 of 180 dug halls a stretch longer than three squares still lies bare, because the rules leave no place on it; before it was 143 (`tools/inspect/lumpGaps.ts`; dig-short 5 of 60, up to 7 squares; dig-second 2, dig-deep 0).
**He slides down his own shaft** (the lead: quicker, not shorter): thumb down held on a wall with more than a square and a half under him, he climbs a quarter of a second and then slides, up to 460 px/s, his claws scraping
and dust coming off them, slow again before the foot. Six squares in under 3.2 s instead of 5.5. Thumb off, he holds. A short wall he climbs as before. Its test: 5 planted faults, 5 red.
**One change to the hands:** a hop to the side near a lump does not take the tunnel's roof, though the thumb stays up on the glass; straight up still does. Without it every hop there ended hanging from the roof.
CHECKED: a hop takes him over from either side, thumb lifted or left up; 90 dug halls walked out and back, 0 red; right held through 210 halls, 0 red, 82 times he stops at a lump and a flick up takes him over; 36 plays
of the three digs, 36 at the door. `src/game/dugLumps.test.ts`, 5 pass.
The lumps' pictures are stand-ins, drawn by code (`pieces/lumpArt.ts`).

### The whole of 7-6 by a finger
`python3 tools/testlink/build.py --toy palm`, then `node tools/testlink/level76play.mjs <out dir> [normal|easy] [ordinary|sure|child] [seed] [film]`. The practice hand of DIRECT-58 looks at the running page and one finger does
it with real touches. Played start to door both ways up, no page errors (`level76-finger-upright.jpg`, `level76-finger-sideways.jpg`).
With DIRECT-58's cure of beat 4 (74ef01b79), the lumps and the slide, 7:26 PM: **no heart lost** in four plays, Normal by the ordinary hand (131 s, both ways up) and Easy by the child's (139 s upright, 162 s sideways).
Before the cure it lost two or three hearts a play there: the finger's hop comes one step (1/30 s) later than the screenless one's.
**Beat 5 is up into the light** (the lead, 7:32 PM: the ordinary hand on Normal, seed 1, was out in 117 s, under the floor of two minutes): a doorway, a low roof with its middle stone cracked, he knocks it down and goes
up through it; the three tiles with their petals; then a wall, and before it a second cracked stone (mine, not asked for): he stands on it and it takes him down to the way on. 8 s where it was 4. Sixty plays without a screen, two settings, three hands:
121 s the quickest, all at the door; by finger 125 to 148 s, no heart lost.
**The print says go:** full as he lands on the finger, it runs out from its rim inward and is empty as the finger bends away (READ-1 waited on one that filled).
**Three moments a line may wait on:** `dug:fell` (the first hall he digs has fallen), `dig:held` (he held a stone up and let go of it; it comes as he steps out of the picture, never in it), `face:<n>:top` (a face's stone is up; the level's faces from 0).

## What DIRECT-52 met by touch, and what was done
| Met | Now |
|---|---|
| Dig 1's face does not answer | pushed at, from any side, it opens an eye at whoever is still up (`answers.jpg`) |
| Caught in the last tenth, with three under the stone | those under a stone he held stop, draw in under it and look up; they can't touch him |
| Walks off his own edge after the fall | see above |
| Let go late, he slides on from under the stone | a lift up to 0.4 of a square late takes him back under it; a flick aside still takes him out |
| Mercy takes the first on the list | the one that caught him stays away |
| Not let in at the carving's left edge | the whole frame lets him in |
| Down on a stone: no answer | it shrugs, with a sound |
| **Let in at the carving's left edge, he digs it, wins, and the hall never falls** | it falls because he is done, wherever he stood |
| The first step off his edge costs a heart | off a drop of three rows and more he slips, turns and holds his own wall |
| Hanging there he can't jump, and a jump just before or after the edge is swallowed | the wall has him only when a late jump is no longer forgiven; a flick is a jump, up held 0.2 s climbs; a jump as he turns is kept: 144 of 144 go across on the engine |
| (The lead's finger script) thumb held right from before the edge, he hangs there for ever | half a second, then he lets go and drops; down lets go at once, up climbs, a fresh press away waits for the jump, lifted he hangs. `tools/inspect/dugRight.ts`: right held the whole way through 210 halls, 28 out by the door, 134 where up goes on, 48 in dead ends of his own where turning back does, none stuck |
| A flick from the hang with nothing after it, and he slides past the far wall he leapt at | the leap counts as his thumb till he says otherwise: he grips it (after 56f3b3ed1) |
| A very short flick (35, 45 px) from a thumb already down climbs him back on top | NOT done: how far a flick must go is the touch layer's, the same in every live level |
| The heap reads as a carved floor | broken lumps, tipped, no line runs on (`heap.jpg`) |
| He falls through the floor he should ride | he rides the slab till it lands, then it breaks up |
| At a wall's lower corner steering toward the tunnel does nothing | it takes him round, as thumb down does |

| Practice hands, 150 plays, before / after | ordinary: caught, typical | child: caught, typical |
|---|---|---|
| Dig 1 | 0.29 / 0.09, 20 / 18 s | 1.43 / 0.80, 34 / 24 s |
| Dig 2 | 1.36 / 0.03, 17 / 13 s | 2.05 / 1.20, 26 / 19 s |
| Dig 3, the short way | 0.10 / 0, 8 / 8 s | 0.84 / 0.05, 11 / 9 s |

## The crossing (7-3, first carving), SCOUT-W7's page square by square
He carries one small animal at a time under four rows of giants' feet into five chairs. Feet go by whole squares; the shadow falls 0.5 s before
the foot (Easy 0.75, everybody a quarter slower). One slide of the thumb is one square; held, he goes on after a rest. Three tries for each animal
(ruled by the lead, 1:36 PM): three dots over the little one on his back, whole again with the next. The third chip with the same one: out of the wall.

| Practice hands, 200 plays | sure | ordinary | child | child, Easy |
|---|---|---|---|---|
| typical play | 25 s | 34 s | 50 s | 44 s |
| chips a play | 0.0 | 0.6 | 2.4 | 0.4 |
| put out by a third chip, a play | 0 | 0.01 | 0.22 | 0 |

**The lead's three notes (1:19 PM), in:** the last row before the chairs is a quarter faster, and from the third chair on every row is a tenth faster
again (that cost a child's hand 0.3 chips more, nearly all at the fifth chair). The next one waiting stretches both arms up to him, and all of them watch
him. And the flick: timed inside the page (`tools/testlink/flicktime.mjs`), finger down to the hop is 30 to 57 ms in the middle, slowest 68. It was 37 to 90;
the 226 ms the lead saw was mostly the finger script's own slowness. A plain flick is now believed at 12 px. One flick is kept in hand while he hops.

The scout's model said 25, 32 and 42 s and 0, 0.3 and 1.4 chips. Left to right costs no more than nearest first. By a finger on the real page: all five,
both ways up, 0 to 2 chips in seven of eight plays; in the eighth the third chip put him out with four chairs filled, as it should.
**It hands back the chairs in the order he filled them** (`squares`, the same list the digs hand back). ENG-W6MUD has the shape.
**Mine, not the scout's:** a foot that is standing there only blocks him. It is a chip only when it comes down on him.

## The crossing over the water (7-3, second carving), SCOUT-W7's page square by square
Two rows of giants, a bank, then slabs of four, slabs of three and turtles in pairs. They carry him a square on their beat, with a ripple first. A turtle he stands
on for 2.4 s goes under with its pair. A chip puts him back on the last bank he stood on. He stands still on a bank for 1.2 s and the giants before him stop,
once a row for each animal. The corner chair keeps its back to him till the other four are filled. The eleventh chair is only a chair: he sits, everything
stands still, he hops out.

| Practice hands, 200 plays | sure | ordinary | child | child, Easy |
|---|---|---|---|---|
| typical play | 41 s | 53 s | 81 s | 77 s |
| chips a play (at the tenth chair) | 0.6 (0.5) | 1.9 (0.8) | 5.2 (2.7) | 2.5 (1.1) |
| put out by a third chip, a play | 0.07 | 0.14 | 0.69 | 0.23 |

**Both crossings together: a child is put out 0.91 times.** The lead's aim is about one heart. (Counting three chips a carving it was 1.9.) No carving takes a
heart yet: that belongs with the level.

The scout's model said 56, 80 and 91 s and 0.2, 1.8 and 3.7 chips. Six child plays of 200 were not done in four minutes; given ten, 25 of 25 were.
By a finger on the real page: all five, both ways up, 0 or 1 chips when it was done; one earlier play was put out once.

## The three digs, all SCOUT-W7's
| Practice hands, 150 plays | sure | ordinary | child |
|---|---|---|---|
| first: both beasts under a stone | 150 | 147 | 94 |
| first: typical play | 17 s | 23 s | 38 s |
| second: typical play | 12 s | 20 s | 27 s |

- A beast always takes the shortest road he has dug. Before, it could not turn back on itself: that was the lead's "second beast" walking away.
- Second: held about a second, the stone takes both of the pair at any thumb speed; let go at once, neither. A finger on the page settles all three.
- Third, the lock: every hand finishes it in every way of playing, 1,350 of 1,350 (table below). A finger on the page: the lock down on both who followed him
  in, up through where it was, the face awake, both ways up, never caught.

| The lock, 150 plays each, yawn 1.5 s | sure | ordinary | child |
|---|---|---|---|
| short, straight to the lock: typical play, times caught | 7 s, 0 | 8 s, 0.1 | 11 s, 0.8 |
| neat, a stone on each sleeper first | 13 s, 0.3 | 14 s, 0.5 | 21 s, 1.4 |
| greedy, every seed first | 15 s, 0 | 13 s, 0.2 | 21 s, 1.2 |

These hands know the picture; a person has to find it. The greedy ones get 4.7 to 5 of the 5 seeds. **The yawn hardly matters to them:** at 1 s a child is caught 1.0, 1.7
and 1.2 times, about the same; at 0.5 s everybody is, 1 to 2 times. So the page's 1 s would do too, though a thumb that never reacts fails at 1.

- A stone he comes up to from below falls 0.5 s after he steps out; one he only runs across under, 1.2 s.
- Caught, the beasts go home and yawn. Only a new push from the edge leaves. A picture is never won while he is rubbed out.

## The thumb
CHECKED with a real touch on the built page: a corner without lifting takes about 0.14 s from the start of the bend till he goes that way, slowest 0.27 s
on a busy machine. It answers. Whether it feels good only a hand can say.

## The frame
One 9 by 9 board both ways up; turned mid-dig on the page, nothing restarts. The hall he stands in lies round it, dimmed; upright he stands whole under it. He may leave and come back to a picture as he left it, and one step away is
enough for the wall to take him again. A level's row names the rule and the material. Two rules are in (dig, cross), five pictures and Easy's two.
One switch by which a mode owns both thumbs: `InputEngine.takeThumbs(reader)` (src/game/thumbs.ts). With no owner the touch layer is as it was.

## Checks
- `pictureDig.test.ts` 27 pass, `pictureCross.test.ts` 14, `digFalls.test.ts` 17, ENG-W6LIGHTS's `dugHall.test.ts` 14 and `chairWall.test.ts` 10.
- Planted faults: 61 in the pictures and 7 in the join, before; since then 55 in the fall, the cracks, the law, the heap and DIRECT-52's list. Six were green because my tests had holes, closed
  and seen red; two change nothing anybody could see.
- **The lock: 100 of 100 stages unchanged, and the game build and its size check pass**, on 56f3b3ed1 and again on dc0aad0c9, World 6's base in it. tsc and generalitycheck clean. `dugCarved.ts` and
  `dugRight.ts`: 0 red.
- The drawing check: PASS on 1b9e187db (58 of 58). No live level has a carving, so it does not measure one.
- The wide tests (1,186 files) on 564b2982f were stopped at their time limit, a few slow files short: 8,162 passed, 1 failed. The lead, 6:01 PM: not again before World 7's base stands.
  The one, artUse (World 5 pictures nobody draws), is red on World 6's own base too, and waits for Matt.
Before the merge:
- The lock: 100 of 100 stages unchanged (on 8a95b4269; since then only the pictures' own files, their wall piece, src/game/thumbs.ts, the toy and tests changed).
- The drawing check: PASS (on a65561712, before the crossings; no level has a carving, so it does not measure one).
- The wider files, on 86ff92f05: 2,416 pass, 1 fail (LINK-ROOM, red before I started). 
- tsc and generalitycheck clean. The game build and its size check passed on 2d175afcf.

## Time
11:56 AM to 3:05 PM ET. Cost is not something I can see from here.

Pictures: `first-stone-upright.jpg`, `first-fireflies-upright.jpg`, `first-stone-sideways.jpg`, `second-upright.jpg`, `second-sideways.jpg`,
`crossing-upright.jpg`, `crossing-sideways.jpg`, `water-upright.jpg`, `water-sideways.jpg`, `third-upright.jpg`,
`third-sideways.jpg`, `hall-round-it.jpg`, the six `fall-*.jpg`, `answers.jpg`.

## The landing in 7-3's second carving (DIRECT-61's ask, 10:13 PM ET)

`CROSS_WATER.landing = { y: 4, x0: 0, x1: 3 }`: the last bank is ground on its left four squares only; beside it open water, a hop into it is a splash and a chip and he is back on the last ground he stood on. Easy has it too. 7-6 has no crossing in it.

- **What is not known:** nobody has played it by finger in the real app yet; these are practice hands on the real rule, and a picture of the crossing alone at a phone's upright size.
- 60 runs each, quickest / middle / longest seconds, chips a run. Normal: sure hand 28 / 43 / 52, 0.20; ordinary 36 / 45 / 76, 1.17; child 44 / 60 / 86, 2.80. Easy: 34 / 54 / 79, 0.32; 44 / 55 / 95, 1.22; child 45 / 64 / 98, 1.92. All 360 finish.
- With the whole bank as it was (same hands): sure 25 / 31 / 64, ordinary 27 / 44 / 67, child 43 / 54 / 83. So it costs a sure hand 12 s in the middle, a child 6 s, and hardly a chip.
- The hand as it was (to the chair's column along the bank, then up) finishes 0 of 360 with the landing: the rows have to be read now.
- The edge: thick, unseamed, the bank's own colour, a dark line both sides of it and still water after; the slabs above have seams and a dark front. It reads as ground that ends.
- CHECKED: pictureCross 18 of 18, with the water beside the landing taken out of the rule one test falls; types, generality.

## Dot's ribbon, buried in 7-6's second dig (the lead, 12-24; played by finger 12:36 PM ET)

He sees a strip of ribbon carved in the picture, bottom left, under the cat that sleeps alone. Digs he to it, it opens out of the earth, and in the hall that fell it lies where it lay, blue; a touch, and its card opens. Left there it is nowhere in the hall. What a level writes: `falls.prize: 'w7_pocket'` (dugHall.ts), and an `r` in the carving's rows (dig.ts).

- **Not known:** no cold reader has seen it, so I cannot say how many players go for it. It can be missed: then only another play of the level brings it back.
- By finger, real app, both ways up: child Normal seed 2 and ordinary Easy seed 1 dig it up, fetch it, shut its card, are at the door; no heart lost, no page error. (The child's run was before the carved ribbon was redrawn and before the petal moved off its spot; the other after both.)
- Practice hands, the whole level: 18 plays that go for it have it and are out, 18 that do not leave it in the rock and are out; no heart in any. It costs 6 to 27 s.
- A new small rule, by the lead's word: a find that is `plain` and `hidden` is buried: not drawn, not taken, no plant hint, nothing behind him. finds.test.ts, wayside.test.ts and dotBehind.ts know it.
- ENG-W6A's three: whoever did not dig to it finds it on the next play (the hall stands whole again each time); put back at the flag it lies where it lay, still his to take (tested); once he has it, a second play lays it again, as every find in the game is laid again.
- Found while looking: a petal lay on the ribbon's own square. Mended, with a test.
- The blue picture is the game's own pink ribbon (pickups/ribbon.webp) with its colour turned: `pickups/ribbon-blue.webp`, no cost.
- Red on the base before me, not mine: 7-8 has no find laid (finds, findsPlaced and wayside tests name it).

## The level check knows that he digs (the lead, 12-24; 12:55 PM ET)

`dugView.ts` and `faceView.ts`, two views in levelCheck.ts `validateStage`. 7-6 in its real place: 15 errors before, none now, both settings.

- **Found by its planted faults: the friend's hand (beat 7) can be skipped.** A double jump at a run clears its hole, 84 times of 84 on each setting. Whoever does it meets the great hand for the first time on the last floor. Nothing is lost by it and nobody is stuck; the lead's to say if it stays.
- What the dig view says: he digs square by square from the claw marks, never through hard rock, the short way to the door and to each thing in the rock; the hall falls by its own rule; the shafts are climbs, because he holds his own walls. A door he cannot dig to leaves the hall whole and its two walls standing.
- What the face view says: a stone that answers (and the great hand) is a lift. It does NOT look whether he can get to a finger that asks for another stone, nor how long the answer takes: the level's own test plays that.
- Planted red: hard rock across each of the three halls (exit out of reach); a petal and the ribbon in hard rock (inside a platform); the palm taken away. Soft again at the claw marks: green.
- The two flowers "inside a floor" (x 1,480 and 1,800, y 1,630) are petals waiting in the first hall's rock: not drawn, not to be taken till it has fallen, and then they lie where he dug (dugFinds.test.ts). Nothing to mend on the page.
- 74 other checks (every hand-laid level in the registry and 7-4, both settings) say the same, word for word, with the views and without.
- Left red, not mine: 7-8 lays no find; 7-4 has seven walk-under slots in this check.
- CHECKED: types, generality, dugView 4 of 4, finds.test and findsPlaced.test with 7-6 in its place (only 7-8 red), the shipping build and chunkcheck.

## The friend's hole has a roof, and the carved ribbon is blue (the lead's yes and READ-1's look, 12-24)

- **READ-1, cold, on one still:** the carved ribbon was the LAST thing they saw, yellow, "a ribbon, a banana skin or a little pair of trousers", and the blue one in the hall was "another one". Now it is carved in the same blue, with a faint light that comes and goes, and dug up it goes up over his head for 1.6 s. **Nobody cold has seen the new one yet.** READ-1 would not go for it on a first play: it lies away from the goal, and that is meant.
- **Beat 7:** a low roof (115 over the road) and a wider hole (433; before, 248): a `step` of floor, then the hand. The roof alone was not enough: under the lowest one a well-timed double jump still got over. Now 0 of 2,475 timings on each setting, by the phone's own touch; a smaller set of them is in directLevel76.test.ts.
- Whoever goes back over the edge while the hand is up does not get under it, and loses nothing as it comes down (tested).
- The level check reads no low roof, so it does not know that the friend must be met; the level's own test does.
- By finger, real app, both ways up: child Normal seed 2 (216 / 197 s, slow machine) and ordinary Easy seed 1 (147 / 154 s): ribbon fetched, through the hand, at the door, no heart lost, no page error.
- Pictures: `second-dig.jpg`, `ribbon-and-roof.jpg` (they replace ribbon-in-the-rock.jpg).

## Flags in 7-6 (ENG-W6A in the lead's name, 12-24)

- **For the lead to say yes to: the flag test counts a hall he digs differently now.** A hall is 2,880 px wide and stands whole till he has dug it, so no flag can stand in it, and the rule is under 2,300 px along x. In levels.test.ts `flagGaps` leaves out the hall's own width, of one hall between two flags and no more; two halls in one gap, or too much road beside one, stay red (planted). The reason it may: nothing in a hall costs him anything. Proof in directLevel76.test.ts: a minute of wild thumbs in each of the three halls, dug by three hands, both settings, 18 halls: no heart, no fall out of it.
- New flags: where the second hall ends, where the third ends, and before beat 5 (its drop is the first that costs). Where the first hall ends the second's own flag stands, 210 px on. Seven in all.
- Put back past the halls they are as he dug them; only a crust that went under him is whole again (tested: a life lost in beat 5).
- With 7-6 in its real place the flag test is green. levels.test.ts is red for 7-8 (its exit, on this older base) and for a missing seed row for 7-6, which ENG-W6A's registration brings or not.
- By finger, real app, both ways up: ordinary Normal seed 2 142 / 140 s, child Easy seed 3 164 / 256 s; no heart lost, no page error.

### The flag test, as the lead ruled it (12-24)

**What I first gave as the proof was weak.** The "minute of wild thumbs in 18 halls" ran from the sill, and the thumbs ran about on the hall's roof: in the run I looked into he was never lower than one row in 20 s. My planted hurt in the second row did not go red, and that is how I found it (eab8f5ca4 was pushed with that test red). Now he is set down on EVERY floor of the hall he dug, and goes wild from each.

A hall's width is left out of a gap only when (a) nothing in it can cost him: `direct/hallCosts.ts` digs every hall of every stage in the list, two hands, both settings, and lets his thumb go wild for 3 s from every floor in it, in levels.test.ts itself; (b) a flag stands within 300 px past its way out; (c) it is the only hall in the gap. Planted red: something that hurts from the second row down, or in one single square of the lowest row; its foot gone; something that puts him back; no flag past it; two halls in one gap. directLevel76.test.ts keeps the long run, 10 s from every floor, three hands: no heart, no fall out of it, no set-back. On this branch no hall is in the list, for 7-6 is registered in ENG-W6A's tree; I put it in its place for the run and took it out again.

### The ribbon is a bow (the lead, 12-24)

`src/game/bowArt.ts`, one drawing for both places, the carving and the hall: two loops, a knot, two short tails, the same blue. ribbon-blue.webp is gone. Drawn in code: ENG-W6MUD paints it with 7-6, and then theirs takes its place. By finger, real app, both ways up, child Normal seed 2: dug up, fetched, its card shut, at the door; no heart lost, no page error. **Nobody cold has seen the bow.** READ-2 on the strip before it: seen second of all, "a ribbon or a scarf", and they would go for it before the face. Pictures: `bow.jpg`, `second-dig.jpg`.

## 7-6 in paint, and something for the thumb to do (12-24, 2:28 PM; on ENG-W6MUD's f9322b358)

- **A dead thumb, found by ENG-W6MUD's film and mended:** in the corner of a wall and a roof, "left" with "up" still held did nothing at all, and "left" alone nothing from 7 px under the roof on. He hung there 20 s. Now the thumb away from the wall takes him along the roof, from up to 26 px under it, up held or not (dugHall.ts `DUG.corner`; dugHall.test.ts). It was there before the paint, in all three halls.
- **ENG-BOTS2's pace test** (their 5-way-hands.patch on my tree): before, 5.9 s and 4.2 s with nothing to do and 26 in 100 of the level in such stretches on Normal; now whole on both settings: 3.9 s the longest, 18 in 100.
- The cure: a fallen lintel of old court stone lies across the way, past each hall's way out, and one in the empty hall at the start. A plain hop. 54 high: under 50 the game lets him walk through a stone.
- **What that changes, for the lead to know:** the empty hall is not quite empty any more, and whoever only holds right from the first step no longer comes to the first picture by itself: he stands at the lintel till he hops. Three tests held right there and hop once now (shutHall, w7Moments, directLevel76). The two runs on the list alone would have left 21 in 100, over the fifth.
- Finger, real app, painted, both ways up: ordinary Normal seed 2 154 / 156 s with the ribbon, 0 hearts; child Easy seed 1 166 / 160 s, one miss on the last floor upright (Easy: put back, no heart); before the dead thumb's cure ordinary Normal seed 1 twice, 148 / 148 and 137 / 136 s. No page error.
- Red in levels.test.ts and not 7-6's: 6-7 has a walk-under slot at x 5498 on this base.
- NOT run on this hash: draw check, paintcheck, the bots.
- Seen as its builder, on 193 stills of ordinary Normal seed 1 (150 / 152 s, 0 hearts), pictures `painted-upright.jpg`, `painted-sideways.jpg`, `painted-four-sideways.jpg`, `painted-three-upright.jpg`: the bow is the one blue thing in the rock; his floors, holds and ways out read at once. One small thing for the painter: the light line on a lintel's top sticks out past its two ends.

### His world stays dimmed round the picture (the lead's third cure, 12-24)

From the picture's last frame till the hall opens, the stage lies round it just as it did while he dug: the same picture, at the same place, no darker (pictureRun.ts `world`; dugHallPiece.ts drawFall). It was one flat slate. And it is kept as sharp as the screen, up to two px a css px (it was half a px, the "big dots"); on a phone in lean it stays small and soft, as before. Tested (pictureWorld.test.ts), draw check 7-6 PASS both ways up with it. Finger: ordinary Normal seed 3, both ways up. The frame times on a real weak phone are not measured. Pictures: falls-in-its-world-upright.jpg, -sideways.jpg.

### A slow thumb on his own walls (12-24, 3:20 PM)

On a wall he dug, a slide to the side did nothing unless it was quick (the tree trunk's guard against a climbing thumb that drifts, CT-4), and a finger that then lay still never got anything. My finger hung on it sideways twice in four runs in hall 2 (child, seed 3); READ-1 found it cold in hall 3 (60 px left, held 1.5 s: nothing). Now such a wall reads a slide as a climbing net does (engine.ts `onNet`). dugTouch.test.ts plays it through the whole touch chain: 80, 300 and 700 ms, both widths; a drifting thumb still climbs straight up, a flick up and over still leaps; the cure taken out, it is red. After it: child Normal seed 3, both ways up, at the door, 213 / 219 s, no heart lost.

Beat 8's hanging wall let him jump up into its foot: `roof: true` (tested, both settings).
