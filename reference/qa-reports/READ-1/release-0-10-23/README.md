# READ-1: 0.10.23, both thumbs and the played sounds

12-24, 1:46 PM ET. On 2b926e525 (t-eng-w5join), Normal. 1-1, 4-3, 5-7, 6-7 and the boss of 1-10 (Venom Fang), upright with the plain screen and sideways with the drawn pad. Fingers are real touches on the real page.

## In one line

The left thumb never goes dead any more, and every deed asks for its own sound. One old picture fault at the bosses, two old corners of the right thumb. Nothing I found is new in this release, except that corner 2 comes up a little more often.

## Does a thumb ever go dead?

**The left (steering) thumb: no.** I threw random two-thumb orders at the game's own touch code, the same 40,000 games on both versions:

| | main today | 0.10.23 |
|---|---|---|
| left thumb pushes, he does not go | 1,521 of 23,532 | **0 of 23,532** |
| right thumb pushes alone, he does not go | 4 of 8,086 | 12 of 8,086 |
| something still held when both are up | 0 | 0 |

On the real page, random orders in all five levels: 109 left pushes, 30 right pushes and 124 flicks on the plain screen, about 180 pushes and 140 jumps on the pad. No dead thumb in any of them. (Three flicks on 5-7's net climbed instead of jumping: Matt's rule. One pad push at the boss did nothing; it did not come back in four tries, and another like it was the moment the boss fell.)

Also fine, both ways up: a thumb held through a lost life; back from the pause menu; Continue after the last life (at the flag, three lives); a thumb put down on the title card or on Dot's card; a flick on Dot's card.

**The right thumb: two corners, both old.**
1. **Rested, then flicked up without leaving the glass: no jump.** While the left thumb is down, a right thumb that has rested even 0.1 s and flicks up jumps only as it LIFTS; if it stays on the glass, nothing comes. In the random orders 41 in 100 flicks that stayed did nothing, the same on main. A child who parks the thumb falls into the pit and says "I did jump!". With Jump Help on the code reads it as a jump; the default is Off.
2. **After the left thumb has taken over from it and lifted, the right one can be dead until it lifts.** For example: right slides up (he jumps) and stays; left runs him, lifts; right pushes: nothing. Seen on the real page. Rare: 12 of 8,086, 4 on main.

On the pad, a second thumb laid on the pad's half does nothing after the first one lifts, until it is put down again. A child changing hands would meet it. Small.

## Does each deed ask for its own sound?

**Yes.** On main 26 names ask for the log's knock: jump, second jump, mega, petal, leaf, fruit, heart, hurt, climb, flag, respawn, bounce, the menu taps ... Here each asks for its own. Every recording the game can ask for is loaded: 12 animals, 6 kinds of hit, 39 puzzle deeds.
Heard of (in the log) in play: steps on moss, stone and wood each their own; jump, second jump, landing, punch, kick, mega, petal, flag, splash, hurt, respawn, vine, climb, kettle, log, glide, wind chimes, hit on soft and on armour, the boss's tell and roar, the shrine, pause in and out, back.
Not met in play, only checked by name: heart, fruit, leaf, extra life, rock, bounce, crumble, thorns, a freed animal, an animal's fall.

## The find you did not ask for

**Upright, the boss's name is written over the lives.** Still `1-boss-name-over-lives.jpg`. It reads "VENOM3FANG", at 360, 390 and 430 px wide. Shadow Prowler (3-10) has the same places, so the same clash. Not new: none of the files that draw it has changed since main, so it is live today. Sideways it is clean.

## Weighed, not finds

- With a thumb held down, a second finger can't open the menu: the browser makes no click then.
- A thumb that has slid up (he jumped), stays up there and flicks on higher does not jump again until it has come down a little: 990 of 11,797 flicks that lifted, 988 on main. There is a rule for it (sink, then flick), and most thumbs come down by themselves.
- At the boss, sideways, the snake's coils lie behind the buttons; her head, which is what one hits, is free.

## How far to trust it

- I first lifted the wrong finger in my own script and nearly reported two dead thumbs that were mine. Everything here is from after that was put right.
- Each random game on the real page starts from a place I put him on, with full hearts. The big table is the touch code alone, without the page (`two-thumbs.ts`, here beside this).
- Headless Chrome, not a phone: no palms, no sweat, no real ears. How loud or how pretty a sound is I can't say.
- I did not play these levels to the end.
