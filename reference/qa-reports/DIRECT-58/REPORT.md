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

## How hard is it (told as it is)
- The bots lose no try on either setting. They watch and count perfectly.
- A hand with a person's lateness (look-again/hand.ts.txt, 300 crossings each, my own guesses at the habits): sure hand 10% fall, ordinary 16%, the
  child on Easy 0%. Easy has a low road under both light crossings.
- At 1.35 s a flower the surest hand was sat down by the soft petals half the time: that is why it is 1.2.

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
NOT RUN: the rest of the unit suite (about 970 files), the lock, seedlist, frame time with the new posts.

LEFT, worst first
1. The posts' bodies are the same blue as the big trees behind them (look-again/after/posts-and-silk/easy-wave-08211-up.jpg): a warmer bark, or a thin moon
   edge on one side as 5-7's crowns have (the lead, 1:10 AM). In w5MoonLook.ts.
2. The built page, start to door, on the joined build, both settings.
3. The whole suite and the lock on the join; pairwalk again with the new posts.
4. A person's hands on the wave. No bot can say if it is hard enough; the hand script is rough.
5. An ear on the wave's notes: only the calls are proven.
