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
@@STATE@@
