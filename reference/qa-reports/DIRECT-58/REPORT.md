# DIRECT-58: 5-8 "Where She Stopped"

STATE is at the end of this page. The first build of the level and its checks are in PLAN.md and logs/. Everything here is CHECKED by DIRECT-58 unless it says REPORTED.

## What it is
A valley that breathes, the place where she stopped, and the walk away from it. `src/game/direct/level58.ts`; its tests `directLevel58.test.ts` and
`directLevel58Walk.test.ts`; its pieces `w5Moon.ts` (the breathing flowers) and `w5Pads.ts` (the leaves).

## The second look (12-22, 10:53 PM on; the lead's LOOK-AGAIN brief)
Played on the BUILT page. Faults found and cured, worst first:
1. The door was jammed on the level's edge, half under the menu button. It stands on a broad bank with a screen of ground past it, a step down.
2. Nobody could fail. THE WAVE is the hardest place now, x 21,339 on, 77% through: six steps there in the light alone, each flower opening
   1.2 s after the last and a note higher, a flag at its foot and one on its far bank.
3. Too long with nothing asked: the first web of leaves (16 s of waiting) became a small light crossing; the second web's round starts as he
   reaches the lip; beat 3's rests are shorter; the opening is 300 px shorter.
4. Flags 20 to 16, none beside the carving. Easy has a heart where a flag went.
5. The opening's one-body trenches are out; the bough no longer runs into the flower; every moon flower stands on earth, not on a log in the air.
6. The posts were flat slabs. They are trees now: World 5's painted tall trunk down the body, bark and knots, roots where one stands on ground, the
   mist where none is (`w5MoonLook.ts`, own commit, every World 5 moon step). The furrows and knots are code-drawn into the painted trunk.
7. The logs hung in the air on nothing. Every one hangs by silk from above (`Floor.hung`), the crumbling ones too (`protoArt.ts`, one line).

## The pieces changed (the lead's rulings)
- `w5Moon.ts` `MoonRow.onward`: a wave is judged the way he goes only. The 15% floor did not move. Allowed only with a flag on its far bank.
  Plants in w5Moon.test.ts go red with the flag gone, the word gone, or the light too slow. Only 5-8's wave needs it.
- `w5Moon.ts` `MoonHost.note`: each flower of a wave is heard as it opens, 0 up. Which note and when is tested; nobody has listened yet.
- `w5Pads.ts` `PadRow.wake`: how near he must be for a web's round to start (160 to 620 px; 620 as before where no row says it).

## The third look (12-23, 6:26 AM on; the lead's order of the day), base J8 2aefee463
1. THE HAND is a shared tool now: `tools/difficulty/hand.ts`, version 1, frozen for this release (b47e34665). Its habits are guesses.
2. THE POSTS stand forward: half the night's blue on their bark, so they are brown before the blue trees (look-again/posts-forward/, 5-9's too).
3. He seemed to stand on a stripe of trunk at x 8,308, 9,863 and 11,293 (found by ENG-W5D's floorsee): a post was painted over a hanging bough. Posts over
   a drop are drawn before the floors now. floorsee passes there, both shapes.
4. THE FULL ASK (x 17,933 to 21,109), thirteen hops with no flag, was the hardest place for a late thumb, not the wave. A flag stands on the first
   bank between, and the middle step of the third flower is whole (the lead's ruling).
5. A TIMING HE COULD NOT SEE: a sure hand fell 8 to 10 in 100 at the first drop, because nothing showed how late in the light it was. A flower now
   folds to two thirds of its width over the last part of its light, its glow shrinking with it, and in the last half second the petals dip and shiver
   (look-again/one-light-five-moments-*.jpg: five moments of one light). The rules did not move. The frozen
   hand does not read this sign; a scratch copy that does not set out in the last 40% of the light fell 0 in 100 there (sure), 4 (ordinary).
6. The flowers' light pools fought over three kept pictures and were stretched anew every frame at the wave. Four are kept now, by width.

## How hard is it, Normal (hand version 1, 300 crossings each; logs/j8/hand-v1-normal.txt)
- Tries lost in the whole level, summed from the falls: sure hand 0.5, ordinary 1.0, child 4.0. The page asks grown-up 1, kid 2 to 3; the lead ruled to
  leave it at 4 or less. A guess at a child's thumb, so the real kid is somewhere between the bots' 0 and that.
- The hardest places, misses in 100 (sure / ordinary / child): the wave 5 / 11 / 73, most of the child's onto the low bank, 23 fall; the full ask after its
  flag 5 / 11 / 49, before it 4 / 13 / 40; the first drops 8 / 10 / 35 and 6 / 11 / 37.
- The bots lose no try on either setting. They watch and count perfectly.

## For Matt's hands first (the lead's words)
"Does the three-step walk between two lights feel like something?" That place is now the wave of six: ask it of the wave.

## Found, not mine
- At the finish the camera settles on him and, sideways, the door orchid's tip goes behind the progress bar. The lead: every world's, written down.
- Upright, the sky's top strip is speckled purple with an edge under it (look-again/before/6-sky-edge-and-soil-up.jpg).
- levels.test judges old stages without a browser page; with one, 2-8 lays 7 flags with gaps up to 3,438 px (told the lead, 3:15 PM).
- The small crumbling logs hang in the air: a drawing other worlds use too.

## Learned
- Play the whole level on the built page at full size before saying it is done. Every test was green on a door under the menu button.
- Zero tries lost by the bots says nothing about a timing place. A late thumb showed in minutes what no bot could: the petals sat him down.
- A light that comes slower than he hops makes him stand on soft ground. Set a wave near his own pace, about a second a step.
- A line laid on a moment is dropped once the moment's place is off the screen: lay it by place.
- A lesson that a new save tells cuts into a joke laid beside it: teach the thing earlier, over safe ground.

## STATE
1:27 AM ET, 12-23. The level is at 8b650b26121649c09623e256eef257d4ad867c6d on t-direct-58, on J7 (50bc1c35); sent to ENG-W5JOIN. The lead ACCEPTED it. Stopped for
the night; nothing starts until Matt says so.

CHECKED on 8b650b26: castBots seeds 1 to 40, five players, both settings, touch: 360 of 360, 0 hits. Built page, adult Normal, upright and sideways: door,
0 hearts, 153.6 s. drawcheck PASS both ways up. 114 test files near this work: 107 green, 7 red (w5Fair, w5Lips, w5Order, w5Play, w5QA5, w5QA6,
w5SpiderView). INHERITED FROM J7: the same seven are red on 50bc1c35 without this work, with the same messages; not run on live main.
CHECKED on 18d7640b, one ledge before it: built page, child Easy, upright and sideways: door, 0 hearts, 329.5 s.
CHECKED on 2531065b, before the new posts: frame time with pairwalk against 4-3 (bar 1.2x): sideways 0.92x middle, 0.86x p95; upright 1.09x middle, 1.03x to
1.16x p95. One frame of 219 ms upright in one walk of two, not repeated.

CHECKED on c982bfaf8 (12-23, J8 2aefee463 merged in; the level is unchanged since):
- castBots 360 of 360 to the door, 0 hearts (five kinds of player, both settings, 40 seeds; logs/j8/castBots-5-8.txt).
- The BUILT page, start to door, upright and sideways, 0 hearts: a grown-up on Normal, 155 s (look-again/play-j8/, a still every 3 s, all looked at); a child
  on Easy, 334 s.
- Frame time against 4-3 with the folding flowers (5e2931f05), in turns (bar 1.2x): upright 1.05x middle, 1.11x slowest twentieth; sideways 0.95x and 1.03x.
  Slowest place: the wave, x 21,000 to 23,000. One frame of 113 to 135 ms at x 10,506 (sideways 10,173), on J8 too. REL-51 has it.
- The lock on 102 stages x 16 layouts x both settings against J8: only 5-8 moved.
- The level's 14 tests, the moon's 23, types, generality.
NOT RUN by me on this head: the whole unit suite (ENG-W5JOIN runs it on the join).

LEFT, worst first
1. A person's hands on the full ask and the wave. The hand's habits are guesses.
2. An ear on the wave's notes: only the calls are proven.
3. The one long frame at x 10,506 and the wave's cost (REL-51).

## 4-9's two glides (the lead's extra job, 12-23; accepted by the lead)
At x 27,908 and 29,629 he left a short ledge toward bare wall: the ledge he flies to is round the tower's side (found by ENG-W5D's waysee; Matt of 4-9:
"Dont know where to climb"). Each glide has a petal in the open on the line he flies and one where he goes out of sight (4-9-glides/, old beside new).
The four were ring 5's own; the count stays 61. The longest stretch of the ring with no petal grew from about 1,550 to 1,900 px, with the door in it.
waysee: both led, both shapes, both settings (4-9-glides/waysee-after.txt). The lock: only 4-9's petals moved.
castBots seeds 1 to 40, five kinds of player, both settings: 360 of 360, 0 hearts. Built page, a grown-up on Normal, both shapes: door, 0 hearts, 201 s.
