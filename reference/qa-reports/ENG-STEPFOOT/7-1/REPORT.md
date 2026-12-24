# 7-1's nine beats, in gray (ENG-STEPFOOT, 12-23)

**DO NOT MERGE THE BRANCH t-eng-stepfoot WHOLE.** Its tree is World 7's toy; the merges on it only make World 6's commits reachable, and a whole merge would drop 47 of World 6's files (DIRECT-58 found it). Take single commits by hash. For World 7, in this order, on t-eng-w7face's 7e569b327: `53b14502d`, `4a13f8db8`, `1c17d3c0c`, `de0bbb22e` (the doorstep is a toe), `b7e2e91b0` (a gate's own rest) (719fd1186 is in it already).

## Beats 1 to 7 (1c17d3c0c), added in the evening
Pictures: `beat-1.jpg` (start, on the toe, the eye, the yawn, open, going in) and `beats-2-to-7.jpg`. On the toy page: *From the first door*; out of the seventh he goes straight on into the eighth. Dev build: `window.__play('7-88')`. Rows and every x: `src/game/direct/openDoorHarness.ts` (SEVEN).

| Beat | What it does now | Child's hand, Normal: least time to spare at the gate, of 40 plays |
|---|---|---|
| 1 | The toe gives 5 px, nothing happens for a breath (2.0 s, Easy 2.5), one eye, a second later the yawn, 0.9 s. It stays open. The view holds him, the petal and the whole face from the start, so treading on the toe moves nothing | no gate |
| 2 | Face on a block, three pillars, gate 300 on | 3.9 s |
| 3, 4 | One tile over a step of 40; then four in a row over a shaft that leads back up | no gate |
| 5 | Gate 700 on, one hop | 2.7 s |
| 6 | Near gate, then the far one | 1.8 s, 1.3 s |
| 7 | He must cross the tile, or it stays shut; it opens for good | no hurry |

All three hands, both settings, 40 plays each: 240 of 240 to the end, nobody hurt, 36 to 41 s for the seven. **They know the way and look for nothing**, so a real child has less to spare than the table says.

**Changed from the plan, for DIRECT-62:** he starts BETWEEN the petal and the toe, or he would have picked the petal up on his way in and nothing would call him back. If he runs farther than 520 px from the door while it says nothing, its eye waits till he is near again: else nobody sees it upright.

**Found by flying it:** a stone over a gate that is wider than the gate lets him up behind its edge and through (gate 2 and both of beat 6). The lay refuses such a stone now. On Easy the engine's landing help also nudged him on to a shut gate's hidden top; it now asks for room there first, as the lip's hoist always did. That second one is a line in `engine.ts`, so it touches every level. After both: 0 of 27,120 tries pass a gate of the seven unasked. Beat 8's gate, as published this afternoon, was never open to it: 0 of 9,744.

**Rough or missing:** the far face of beat 5 is not there; only one line of words, and only on the toy page. No person has played it.

**Checked.** On 4a13f8db8 (the commit with the engine line): the 485 test files that play the engine, 4,336 tests, 4,326 green, 1 todo, 9 red; the same nine are red on 53b14502d, the commit before (tools/validate/validate.test.ts 4, world1.test.ts 5). On 1c17d3c0c: lock 102 of 102, moved 0; drawcheck 8 of 8 (7-81, 7-85, 1-4, 4-3); the built page played by touch input in real time from the first door to beat 8, upright and sideways. On b7e2e91b0: tsc, generality, 53 gate, tile and door tests. NOT RUN: drawcheck on the seven beats themselves, a real phone, the tests that do not play the engine.

## Beats 8 and 9
DIRECT-62's plan (`reference/design/v2/w7-1-plan.md`, t-direct-62), laid as a toy: beat 8, the gate nobody reaches, and beat 9, the hard room. No paint, no words but one line.

**Play it:** `python3 tools/testlink/build.py --toy cracks`, then open `tools/testlink/dist-toy-cracks/index.html` through any small web server. Top left: the setting, *The hard room* to start at its flag, the sound, and *Plays*, where each play is written down in lines.
In a dev build: `window.__play('7-86')`.

## What was flown first
| Question | Answer |
|---|---|
| Does a low beam over a gap hold him? | **No.** Nothing in the engine is hard from below. Under a real stone roof (`roof: true`, new) at 110 px he still crosses up to about 400 px, Easy about 520 |
| Does height? | **Yes.** He gets up 194 px at most, Easy 214 |
| The room as laid: up any rise with its tile gone? | **0 of 31,500 tries on Normal, 0 of 31,500 on Easy:** from the floor and from a fallen tile, all along each rise, late second jumps, turning in the air |

The margin on Easy is 16 px (250, less 214, less the 20 of a fallen tile). It held in every try. If a later change lifts Easy's jump, this is the first place to break; the test in `crackTile.test.ts` watches it.

## What the hands say (`tools/difficulty/crackHand.ts`; its habits are guesses, so read "about")
- beat 8, normal, a sure hand, 40 plays: by his own foot he is 3.3 to 3.7 s late at the gate (the middle one 3.6); by the tile 40 get through, 31 s in the middle; hurt 0
- beat 8, normal, a ordinary hand, 40 plays: by his own foot he is 3.5 to 4.3 s late at the gate (the middle one 3.8); by the tile 40 get through, 32 s in the middle; hurt 0
- beat 8, normal, a child hand, 40 plays: by his own foot he is 3.7 to 4.8 s late at the gate (the middle one 4.3); by the tile 40 get through, 33 s in the middle; hurt 0
- beat 8, easy, a sure hand, 40 plays: by his own foot he is 3.1 to 3.5 s late at the gate (the middle one 3.3); by the tile 40 get through, 34 s in the middle; hurt 0
- beat 8, easy, a ordinary hand, 40 plays: by his own foot he is 3.2 to 3.9 s late at the gate (the middle one 3.6); by the tile 40 get through, 35 s in the middle; hurt 0
- beat 8, easy, a child hand, 40 plays: by his own foot he is 3.4 to 4.5 s late at the gate (the middle one 4.0); by the tile 40 get through, 36 s in the middle; hurt 0
- beat 9, normal, a sure hand who knows the way, 40 plays: 40 go out at the first try, 18 s in the middle; the others end at {}; hurt 0
- beat 9, normal, a ordinary hand who knows the way, 40 plays: 40 go out at the first try, 19 s in the middle; the others end at {}; hurt 0
- beat 9, normal, a child hand who knows the way, 40 plays: 40 go out at the first try, 20 s in the middle; the others end at {}; hurt 0
- beat 9, easy, a sure hand who knows the way, 40 plays: 40 go out at the first try, 20 s in the middle; the others end at {}; hurt 0
- beat 9, easy, a ordinary hand who knows the way, 40 plays: 40 go out at the first try, 21 s in the middle; the others end at {}; hurt 0
- beat 9, easy, a child hand who knows the way, 40 plays: 40 go out at the first try, 22 s in the middle; the others end at {}; hurt 0
- beat 8, normal, the quickest runner, every ledge: 3.9 s late at the best of 40
- beat 8, normal, the quickest runner, two at a time: does not get up that way in 40
- beat 8, normal, the quickest runner, two at a time from the first: does not get up that way in 40
- beat 8, easy, the quickest runner, every ledge: 3.5 s late at the best of 40
- beat 8, easy, the quickest runner, two at a time: does not get up that way in 40
- beat 8, easy, the quickest runner, two at a time from the first: does not get up that way in 40
- beat 9, normal: a sure hand who asks face A with his own foot and runs round is 6.9 s late at its gate at the best of 40, 7.1 in the middle
- beat 9, normal: a sure hand who asks face B with his own foot and runs round is 7.9 s late at its gate at the best of 40, 8.1 in the middle
- beat 9, easy: a sure hand who asks face A with his own foot and runs round is 4.2 s late at its gate at the best of 40, 6.5 in the middle
- beat 9, easy: a sure hand who asks face B with his own foot and runs round is 5.3 s late at its gate at the best of 40, 7.6 in the middle

They KNOW the way. This says the beats are fair and cannot be cheated; it says nothing about whether a child finds the way.

## What I changed in the plan, for DIRECT-62 to keep or undo
- **Beat 8's ledges are 112 px apart.** At 92 a quick thumb on Easy took them two at a time and stood at the gate 2.2 s before it shut. Two at 112 are 224, over his 214. A plain hop is 98, so each ledge is now a double jump.
- He is about 3.5 s late with a sure hand (Easy 3.3), where the plan says 2.5 and 1.1. So he finds the gate shut and does not see it shut before his nose. Fewer or lower ledges bring the two-at-a-time way back on Easy; a shorter road does not.
- **Beat 9's way round is longer than the plan's:** down past the room's right end, back under it, three ledges up into the road. By his own foot a sure hand is 4 s late or more, on Easy too.
- From behind gate A he can hop straight to T3 over the middle road. It changes nothing in the order.

## The pieces, for any level
| Row | What it does |
|---|---|
| `cracks: [{ x0, x1, y, lands, ledge?, hold?, home? }]` | **A cracked tile** (`crackTile.ts`). Holds 1.1 s from his first foot, whether he stays or steps back, then falls whole and lies on `lands`, 20 px thick. On a face it is a foot that never leaves. `ledge: 'left'` or `'right'`: a ledge in a wall, that side its wall. `home`: where he makes it whole again (a flag); a put-back does too. It never grows back by itself and never hurts him: under it, he is lifted on to it. At least 60 px wide, 88 px over what it lands on, nothing in between |
| `faces: [{ ..., answer: { x, floor, gate: 200 }, rise: 174 }]` | **A gate that answers late.** Opens 2.0 s after its face hears (Easy 2.5), in 0.4 s; he fits under it till 5.8 s (Easy 7.2): it sags, its eyes drooping, and drops. It never comes down on him. A weight holds it open for good. Come up to it shut, it opens its eyes, looks at the stone he should ask, and shuts them |
| the same row's `answer: { ..., rest: { normal, easy } }` | **This gate's own time open** before it sags (else 2.5 s, Easy 3.4). At least 0.3, Easy never the shorter. Its light and its sag follow it |
| `whole: { x0, x1, y0, y1 }` | **A room seen whole** while he is in it, at most 630 by 690 px. Upright and sideways |
| a floor row's `roof: true` | **Stone from below:** the only block that stops his head |

## Added later the same day (53b14502d)
- **The light runs back.** From the moment a gate stands open its light goes out of the line, evenly, from the gate down to the face: Normal 2.4 to 5.8 s after the ask, Easy 2.9 to 7.2. By the gate, never by him. A tile on the face keeps it lit. Asked again meanwhile, it is lit from the face again and the gate opens when it arrives.
- **Beat 8's line goes up between the ledges**, in view all the way. He meets the light between the third and the fifth ledge of seven (20 plays each: Normal, a sure hand 4.0 to 4.3, a child 3.0 to 3.7; Easy 4.3 to 4.6 and 3.3 to 4.6). For it three ledges moved: the first by 6 px, the fourth and sixth by 86.
- **The hard room is clear of the progress bar:** upright its roof is 144 px down the screen, sideways it stands from 60 to 92 in 100 of the width. The level must leave 190 px of its own over such a room and 160 to its right, or the view cannot go there: the lay says so.
- **Sounds:** a short stone clunk on the low note as a face hears him, and stone grinding, not rope, as a stone moves. Nobody has listened to them. The slower grind (`speed: 0.6`) waits for ENG-W6LIGHTS' number to be on this base.

## What is rough, or open
- **Whether stepping BACK is fun is not known.** No person has played it. The hands know the way.
- Easy's margin in beat 9 is 16 px; the room at rises of 260 would be 660 tall and still fit the view.
- Upright, the room fills the upper half of the screen, the way round the lower half.
- The gates have World 7's gray face and nothing else; the ledge look (`ledge`) is drawn but laid nowhere yet, so 7-2 is its first real use.
- A fallen tile is a step 20 px high that he runs past in front of, as he does a face on a block.

## Checked
Code: 719fd1186942689e95c954341226ba79ff05aaaa, on t-eng-w7face's 564b2982f.
- CHECKED: tsc, generality, 430 tests (these pieces, World 7's others, every hand-made level's own). Lock 102 of 102 stages, nothing moved: run on b8d14a84a, before the last changes to the toy and the tile's view, none of which lay anything in a level.
- CHECKED on the built page, with keys, in real time, upright: the hard room to the way out in 18 s, and the play written down.
- NOT RUN: drawcheck, the whole suite, a real phone, touch from end to end.

## The loose road: a wave of tiles (39b85b87b5d512e896ed9d081ec22df82b8410da, on t-direct-64's 0e7b57059; 7:47 PM)
Picture: `loose-road.jpg`. Dev build: `window.__play('7-98')`. Row: `wave: { of: <x0 of the first tile>, after: { normal, easy } }` on every tile but the first, seconds after the first one lets go.
His foot on the first sets it off after the usual 1.1 s; each next one goes in its turn, trodden on or not, or 1.1 s after his own foot, whichever is first. Each shivers 0.6 s before. All whole again at `home` and at a put-back, and the wave waits for his foot again.
**The sound** follows how far off the tile is: 14 dB softer from 260 px on, full from 80, and from the side it is on. On a straight run each is louder than the one before (Normal at 320 px/s, Easy at 300).
**How hard it is:** at 320 px/s a hand may let go of the glass once for 0.23 s on the whole road (Easy, 300 px/s: 0.43 s), wherever it does. The lay refuses a wave that leaves a straight run less than 0.2 s.
**Checked:** 4 new tests, 8 planted faults red. With the wave put into 7-1's own ten tiles (not committed): its level tests and the tiles', 30 green. On b1decaf7a, the same change on my own base: 286 tests green, lock moved 0, draw limits 4 of 4. **Not checked:** heard by nobody, on no phone; no person has played it.

**Upright (8a3109e90e453a3757f0bc7ff591cc102264bf82, on t-direct-64's 46e7b9f43; 7:52 PM):** the falling tiles were off the left edge. While the wave runs and he is on its road the view now keeps 230 px behind him and 150 before him. Picture: `loose-road-upright.jpg`. 33 tests green, DIRECT-64's level with it; draw check not run on it.

## The landing line changed 5-8, and is cured (738dfbdb3b03437497443d212f1bed4135cb0dfc, on b7e2e91b0; 8:36 PM)
REL-52's find. My engine line of 4a13f8db8 ("a jump that falls a little short is not nudged on to a top another block stands on") was meant for a shut gate's hidden top. World 5's flowers are pairs, a plank and its own bloom, which rises 30 px over it: with the bloom up, the plank no longer caught a jump that fell a few px short.
- **Can a player skip the moonflowers near x 16,650? No.** Only the search got there: one catch missed at x 10,696 sent it another way, and by luck it stood near the dark flower at x 15,349 until that had lit its three steps, as it does for everybody.
- **What a player did feel:** in 5-8 a jump up to a few px short of a plank under its risen bloom fell past it. That is gone: the line now holds for gates only (`Platform.shuts`, set by faceStone.ts and greatDoor.ts and nothing else), so no other level is touched.
- **Checked:** w5ReachPieces 8 of 8, its test untouched; 53 tests of the gates and tiles, one red without the line; the same on t-direct-64 with 7-1 whole, 42 green.
- **Why my wide run did not show it:** the test was red on 4a13f8db8 already. It is on my list of 770 test files; I ran 485 of them and said so, but not that this one was not among them.
