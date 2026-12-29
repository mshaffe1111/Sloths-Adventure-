# 8-10, the Monarch, in gray (DIRECT-65)

**Not fun yet: the lead has played round one by hand, DIRECT-64 cold; Matt has not.** Written 7:13 PM ET, 12-24.
Build it: `python3 tools/testlink/build.py --toy w810`. The page is round one; rounds two and three are there on `#all` (or `#two`) only.
Pictures: `round-one-upright.jpg`, `round-one-sideways.jpg`. Base bcaac3325; taken, not rebuilt: DIRECT-59's thumbs on the glass and freshThumb (2a7f723b1), ENG-W6BASKET's tap hook and lids (746a63a41).

# Round one
Three pages (Easy two): she comes from ahead, then from behind, then from above, one bough up. Hearts, a life, back in the middle; what was read stays read. The first time cannot be lost.
- **The nearer she is, the more she reads.** Four beats 0.8 s apart, each a note higher: one, two, three, white. Let go at white, and she reads two pages.
- **Page out = she stays. Wings open = not yet.** She folds her wings only when he sleeps, and only where one breath reaches her.
- **Where she hangs, only shut eyes show.** From page two on, either side of him.

## The lead's four, and DIRECT-64's seven
| | What | Now |
|---|---|---|
| L1 | she looked the same when she was not to be reached | my fault: asleep before she had set out, the dream drew her hanging with her page where she was not. Now she is drawn where she is: far off on the wing, or hung with her wings open, or folded, page out |
| L2 | 800 px away at the right end | the same phantom. A test tries every 60 px of the floor: page out only within 480 px, and always when he let go at the third beat |
| L3 | the feathers' beat | even, 0.8 s, and heard; from the third to her hands 1.5 s now, not 0.5 |
| L4 | the ring hides her | 2 px thin far off, thick as he comes near |
| 1 | "Now. Eyes." | "Now. Shut." |
| 2 | letting go counts at once | from the moment the thumb lifts she may not take him; tested from 45 px |
| 3 | the menu | the world stands still while a finger is on it or it is open; a second finger too |
| 4 | the bird's first line | no lid moves till it has been read (4.4 s) |
| 5 | feathers sideways | drawn up to 1.8 times as large, to the eye as upright |
| 6 | two pages must be seen | two boxes of the bar glow at white, and she carries two sheets |
| 7 | something alive in the dream | she turns her page, every 3.6 s; the thumb ring comes back after 4 s of nothing |
| | the way up for the third page | lights run to the next ledge and gather over it, awake and asleep, and she stays away 2.4 s longer while he is not up |

## For Matt's page (after W8-PITCH-1's and DIRECT-64's plays, both YES)
- **A forgotten second finger** keeps no eyes open (`src/game/restingFinger.ts`): one that has lain still since before the other lifted counts as not there, till it pushes or comes down anew; nor does one at the phone's side edge that only lies there. By real touches: eyes shut and she stays, 12 of 12: left, right and at the edge, down before the thumb or after it, both ways up. A lone thumb that rests keeps them open, as before.
- **How:** (first a drawn thumb; since the evening of 12-24 nothing drawn, see below) under "Now. Shut."; at every coming till he has once let go in time, then never again.
- She turns her page half a second after the dark opens, every time.
- **The way up for the third page:** (since the same evening lights only, see below; no feather, no sign, no arrow)

## Checked, real engine, 24 dice a row, 120 s at most
```
normal  f1 ordinary  won 24/24    35 s visits 3.0 lost 1.0 hearts 0.0 dared 0.0
normal  f2 child     won 24/24    36 s visits 3.0 lost 0.0 hearts 0.0 dared 0.0
normal  f2 ordinary  won 24/24    35 s visits 3.0 lost 0.0 hearts 0.0 dared 0.0
normal  f3 child     won 24/24    36 s visits 2.9 lost 0.0 hearts 0.0 dared 0.1
normal  f3 ordinary  won 24/24    36 s visits 3.0 lost 0.0 hearts 0.0 dared 0.0
normal  f3 sure      won 24/24    35 s visits 3.0 lost 0.0 hearts 0.0 dared 0.0
normal  dares (1.0)  won 24/24    31 s visits 2.0 lost 0.0 hearts 0.0 dared 1.0
normal  greedy (1.3) won 24/24    32 s visits 2.0 lost 0.0 hearts 0.0 dared 1.0
normal  slow 1.4     won 24/24    44 s visits 3.4 lost 0.9 hearts 0.9 dared 1.0
normal  blinks       won 23/24    75 s visits 8.5 lost 5.5 hearts 0.0 dared 0.0
easy    f1 ordinary  won 24/24    24 s visits 2.0 lost 1.0 hearts 0.0 dared 0.0
easy    f2 child     won 24/24    24 s visits 2.0 lost 0.0 hearts 0.0 dared 0.0
easy    f2 ordinary  won 24/24    23 s visits 2.0 lost 0.0 hearts 0.0 dared 0.0
easy    f3 child     won 24/24    23 s visits 1.9 lost 0.0 hearts 0.0 dared 0.1
easy    f3 ordinary  won 24/24    23 s visits 2.0 lost 0.0 hearts 0.0 dared 0.0
easy    f3 sure      won 24/24    23 s visits 2.0 lost 0.0 hearts 0.0 dared 0.0
easy    dares (1.0)  won 24/24    17 s visits 1.0 lost 0.0 hearts 0.0 dared 1.0
easy    greedy (1.3) won 24/24    18 s visits 1.0 lost 0.0 hearts 0.0 dared 1.0
easy    slow 1.4     won 24/24    24 s visits 1.8 lost 0.3 hearts 0.0 dared 1.0
easy    blinks       won 24/24    29 s visits 3.0 lost 1.0 hearts 0.0 dared 0.0
```
f1, f2, f3: lets go at that feather. "lost": visits without a page.
- Tests: `src/game/monarch.test.ts`, 17. Nobody is ever touched with his eyes shut, nor from the moment his thumb lifts.
- One finger on the built page, all won, the page ends: upright 29.9 s and sideways 30.0 s (daring), upright 35.2 s (first feather), sideways 36.6 s (third), sideways Easy 23.5 s.

## What I am not sure of
1. Letting go too early costs a visit but hardly any time now: she comes on from where she is. Kinder, and a little less of a question; daring is where the choice is.
2. **Nobody has heard her hum or the four beats.** `her-hum-one-meeting.mp3`; hum loudest 0.4 s: far -33 dB, near -26, asleep -23, a plain effect about -18. The toy has no music.
3. The tune sinks as his eyes shut (`conductor.ts` sinkMusic: by his lids, not by the bar, for a bar of that tune is as long as a whole sleep; 78 % of it gone when he sleeps, back at once). The toy has no music, so it has a test and no ear. Not measured on a phone.
4. `pieceSounds.test.ts` is red in this tree, not by 8-10: three sounds of 8-2's dreamPiece have no line in its list (nor at 2a7f723b1).

# After READ-2's cold play of c55ad56a4
READ-2 had seen nothing of it, and played it whole, upright on Normal and sideways on Easy: **"YES for Matt's phone, and it is a worthy end of a world."** Their report: t-read-2 d763d2920, `reference/qa-reports/READ-2/8-10-c55ad56a/`. What it changed (nobody has played these yet):
1. **Round two says why he cannot take the page** (`round-two-she-shows-him.jpg`). He touches her in the dream: she holds the page tight, leans to one of the two flowers and looks at it, and sparks run there. From the second touch on that flower opens and stays lit. While she shows him (2.4 s, the first three times in the round) she does not stir. No text.
2. **Hearts**: on Normal one thing costs one, in every round: she reaches him with his eyes open, always awake. Eyes held open for 30 s by real touches on the built page: 3 hearts in round one (her first visit is free), 3 in round two, 1 in round three. White now comes 0.9 s before she has him (rounds one and two). On Easy nothing does, so there none are shown.
3. **The again-button** (`the-end-and-the-button.jpg`) comes 6 s after her eyes shut, at the bottom, clear of the two of them.
4. **Easy reads her last line**: rounds two and three leave out their first page there; round one keeps its first.
5. **Every page is on her in round two.** Who let go before she came was shown none (her count of pages stood at 0). Mine, and a test holds it now.
6. **Nothing is drawn for his thumb any more**: no finger, no ring, no dot (Matt, 10-26 and 10-29). READ-2 had read the drawn thumb as a press. "Now. Shut." is said by Dot, her feathers, and his own lids that nod. The dot that told a sleeper to put his thumb back is gone too: his lids open a crack by themselves and fall shut again (`he-stirs-in-his-sleep.jpg`), after 3.2 s the first time, later 6 s, every 3 s.
7. W8-PITCH-1, who said YES to all three rounds of 565269efd, asked for two more. **How one gets two pages** is shown once (`round-three-how-two.jpg`), in his dream, after his first single page: he dreams himself hanging at her ring, eyes open, Dot beside him; her feathers go white, his eyes shut, she is beside him, and there are two pages. Whoever opens his eyes before that sees it another time. Not on Easy: there only one page is left by then, and two cannot be had. **On Easy round three** she flies a quarter slower and sits 0.7 s at each ring (once round 13 s; Normal 10 s).
8. Small: the note goes up over the bough as he drops off; the empty windows are seen on the purple; Dot's words stand over the tips of her feathers; he never hangs from beyond a bough's end; "She only stops when your eyes are shut." comes in round two only when she has just taken him.

**READ-2 again, on f4ea78798: YES.** (t-read-2 b79422dfc2.) Two cures from that play: the sparks and her look go to the flower where she does NOT hear, never to the one inside her hearing; and Dot's words stand clear of the page windows and the menu, and under him while he hangs. Still open: that his eyes shut when the thumb LETS GO is said nowhere, only shown by his lids. A stranger will read it cold.

**READ-1, round one of f4ea78798, really cold: all three pages at the first try, no heart lost, 41 s; letting go found by itself at 11 s.** (t-read-1 b70559aa05.) Cured from it (`round-one-the-way-up.jpg`), nobody has played it yet:
1. **The lights lead all the way**, ledge by ledge from the floor to the shelf itself; in the air they do not jump back.
2. **Out of reach she looks it**: her wings round her, her face away, nothing in her hands.
3. **The way up is lights**, never Dot's feather: that one means "stand".
4. **Dot looks at who is coming**, from whichever side, from her first feather on.
5. **A page read flies to its window** from the first moment.
6. **No arrow anywhere** (Matt): the sign at the picture's edge is gone; from her round signs in rounds two and three the triangle is gone, her picture and the ring of her time stay.
7. The note goes out below and comes up above him, never across him.

**W8-PITCH-1, YES to 3e8be79a5**, with three small ones, cured: the dream of how one gets two waits till he next sleeps long enough, as often as it takes till he has seen it once to its end (on Easy still never); in round three his lids open a crack only after she has been all the way round, for he is reading the map, and in round one every 6 s; and her "not now" was met by a finger that shut his eyes far too early, both ways up (`not-now.jpg`): a bundle seen from behind, no page, no glowing window.
In round two the flower opens with Dot's feathers, wide at white (`../DIRECT-65-8-2/`); no ring grows out of it.

## How hard is she? 20 whole plays by a hand that does not know the fight
`npx tsx tools/inspect/monarchTwenty.mts 20`. **What is assumed of that hand is mine; nobody has measured one**: 0.3 s late, give or take 0.1, up to 25 px off; at her first visit it only looks; the next it gets wrong every second time (its thumb stays on), from then on every tenth; four times in ten it waits for white; by her in the dream it stands about up to 2 s.
```
normal won 20 of 20 | hearts a play 2.0 in the middle 2 least 0 most 5 | whole lives lost (5 in one round) 0
  round 1 hearts 0.7 most 2 visits 4.3 time 45.6 s
  round 2 hearts 0.8 most 2 visits 4.3 time 53.9 s
  round 3 hearts 0.6 most 2 visits 4.5 time 43.5 s
easy   won 20 of 20 | hearts a play 0.0
```
All of these hearts come from not letting go, none from letting go late: from 0.3 s late, white leaves 0.6 s.

# The seam: from round one into round two
**Not seen by a person yet.** `the-seam-upright.jpg` (its first picture has Dot's first line in it only because the script jumped straight to page three). Page three read, they hang there a moment; she lets go of the bough, turns over, takes him up in her feet, asleep, and is off with him; it goes dark; round two opens with her bringing him down, hanging him into the first flower, and going up again. 2.1 s and 1.0 s, no word, and then he has his hands. The same when she has carried him in round two: into the flower. Round one alone ends with her carrying him off.

**From round two into round three** (`the-second-seam-upright.jpg`): not the same again. Page six read, she yawns, looks at him, misses the bough with one foot, swings, has it again; then she is off, without him. He hangs there, wakes by himself, and the dark is one step thinner, and stays so in round three. 3.1 s, no word.

**Her wings** (`monarchHum.ts`): a soft fan of air every 0.42 s while she is on them, louder the nearer; hanging or reading, none. Loudest 0.4 s: -35 dB right beside him, her hum there -26, a plain effect about -18. In `her-hum-one-meeting.mp3` with the hum. Nobody has heard them.

# Round two: the way over is only there for a sleeper
**Not fun yet: only my scripted hands and a finger script have played this version.** Written 8:08 PM ET, 12-24, after W8-PITCH-1's notes and the lead's rulings on them. Pictures: `round-two-upright.jpg` (the short road, he stands about by her, she stirs, looks up, he wakes and she comes), `round-two-sideways.jpg` (the long road, behind her back).

1. **It begins with him hanging in the first flower**, and begins there again after she has carried him or he lost his last heart. 
2. **Awake, no dotted outlines.** Most of the fireflies sit along the dream's boughs; nothing else hints.
3. **A flick within half a second of catching a flower does nothing.** After that he hops off as before.
4. **Which flower to wake in.** She hangs between two flowers, three places in all. How far she hears is drawn, before he is in it: half a round, 300 px from her head, on the side he comes from, her ears turned that way. Rings of sound run out from her and end at its edge. The long road under her, and all that is behind her, lies outside it, and the drawing is the rule to the pixel.
   - **The near flower**: the short road, with its one leap from the second place on. She stirs as he comes: it fills from her outward in 2.8 s (Easy 4.4). He is awake before that, and has the page.
   - **The far one is behind her back**: down, along the long road under her, up the stair. She hears nothing. About 3 s longer.
   - Slipping past right under her does not help: once she stirs, her ears go with him.
   - **She looks up**: asleep, she touches nobody. She goes on to the next place 2 s later. Who opens his eyes just then has her coming at him from 790 px (the first visit of a page starts at 1,350).
   - Letting go before the second feather sends her to the far end.
5. The circle that opens is not touched.
6. **Only a flick into a flower catches it**: one begun within 85 px of it and not moving away. A hop past it, or a fall, does not (W8-PITCH-1: it grabbed them by accident).

8 hands a row, each with its own late thumb (0.25 to 0.67 s) and dice:
```
near, slip 20        won 8/8 median 44 s | she looks up 0 taken 0 hearts 0
near, slip 45        won 8/8 median 45 s | she looks up 0 taken 0 hearts 0
far, slip 20         won 8/8 median 51 s | she looks up 0 taken 0 hearts 0
near, stands 1 s     won 8/8 median 46 s | she looks up 0 taken 0 hearts 0
near, stands 2 s     won 8/8 median 53 s | she looks up 8 taken 0 hearts 0
easy near, stands 2  won 8/8 median 32 s | she looks up 0 taken 0 hearts 0
```
**Not sure:**
- **The risk costs time, hardly a heart**: my hands shut their eyes again when she comes, and lost none. Whether that is risk enough only a person can say.
- **Standing still in the dream still costs nothing** (asleep is the safe place): she moves on every 18 s (Easy 24), and that is all.

8-2's piece has one new line, off for 8-2: `bare` on its row, no outlines awake (`dream.ts`, `dreamPiece.ts`). The rest is done from 8-10's side.

# Round three: be there first
**Not fun yet by its own tester: W8-PITCH-1 said "not yet, by small things" of the version before this one, and "Nobody is beaten. Don't touch it." of the ending.** This is the version after their notes. Pictures: `round-three-upright.jpg`, `round-three-sideways.jpg`, `round-three-map.jpg` (what he sees asleep, three times). `src/game/monarchRound.ts`.

She stops for him no more: she flies her round, always the same. Awake he only hears her pass. **Eyes shut he sees the round, and her on it.** So he goes where she is going to be, hangs himself up there, upside down, and shuts his eyes. Dot's four beats count her last seconds, and only when it is HIS perch she is coming to. Shut: she hangs up beside him. At white: two pages. Open: she takes him (a heart, on Easy none; the first time nothing).

What the notes changed:
1. **The "put your thumb here" dot never shows while he hangs.** It told them to open their eyes there, and cost two hearts.
2. **"Be there first."**, Dot, at the first miss: she lands without him while he is within 380 px, or he jumps up beside her, or she lands three times running and he hangs nowhere (then again every seven, if that goes on). If his eyes are shut the line waits till they open. And who jumps up beside her takes hold and hangs there; who took hold less than 1 s before she lands is not taken.
3. **A second flick within half a second of taking hold does nothing.**
4. **The prize is seen.** Shut early, a second page sticks out of her book on the open side and both boxes on the bar glow; she reads the one, and the other goes back, slowly. From her second reading on; on Easy, which has only two pages, at the first. Never on the last page. No text.
5. **Once round is 10 s, not 21**: three perches, 3.3 s from one to the next, the wood smaller round them. The one after the next is easily reached, the next one hardly.
6. **Where she last read to him she passes by the next time** (`ROUND.skips`, 2: every second time), whether he hangs there or not, and the map he sees asleep shows it: no line to it, its ring faint. Without it the best perch was always the one he had just come from, and the round taught him to stay put.
7. **The upright map** stands in the middle and uses 62 % of the height.

One play a row ("after, 3": goes for the stop after her next one, shuts his eyes at the third beat):
```
normal next, beat 3       --- 149 s pages 1 taken 0 hearts 0
normal one after, 3       WON 36 s  hearts 0 longest wait 4.9   (at three different perches)
normal stays, at once     WON 53 s  hearts 0 longest wait 15.8
normal after, white       WON 27 s  hearts 0 two pages once
normal never shuts        --- 150 s taken 13 hearts 13
easy one after, 3         WON 28 s  hearts 0
easy stays, at once       WON 41 s  hearts 0 longest wait 20.3
```
**Not sure:**
- **My hands are quicker than the 1:10 the lead asked for the plain way**; they never hesitate. A person will say.
- Who always runs for her very next perch still never wins on Normal: he comes too late every time. "Be there first." is for him.
- Staying at one perch still wins, a third slower than moving: a one-thumb child can.
