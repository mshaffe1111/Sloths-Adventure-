# 1-10, THE KNOT: round one in gray (ENG-W6LIGHTS, Sat 12-26, 4:10 PM ET). PAUSED by the lead
**The hash: 5fcd9c01b3479a652bd3f3ca2cd48503148db2ca**, on 0.10.27's frozen head 4f48819113c5dd87c27eb3c493d8579a6a3bce54. Not in any release. Design: reference/design/v2/bosses-1-2.md (W8-PITCH-2). Picture: `round-one.jpg`.

## The question that decided it: upright, does the loop fit, and how tall is Pokey?
**Yes.** The whole room is 640 px wide and always in view. Pokey as painted, measured on the page: **47 px on 390 x 844, 44 px on 360 x 640**. So the room cannot get wider than 640. Two boughs (round 2) have to share that width.

## The rule (src/game/knot.ts, pure, 7 tests)
- His body is the SHORTEST LINE from his hollow to Pokey, round whatever Pokey has run round, like a dog's leash. It never cuts through the wood; going back unwinds it.
- Who keeps moving leads him. Who stands is looked at: he rears 1.2 s (Easy 1.9), then strikes where Pokey stood. The first strike always falls short. His body never hurts.
- Two turns, either way round (Easy one): all that is left of him shoots out and ends a hand short: gk!
- Nobody is stuck: after 20 s without a turn Dot flies round the bough; on Easy after 40 s he follows her and does it himself. No heart is lost on Easy.

## Played by touch, on the toy's built page (a script's hand, no person yet)
| Hand | Result |
|---|---|
| Normal, 0.13 s late: 390 upright, 360 upright, sideways | home in 15.7, 15.2, 17.0 s, no heart |
| Easy, the same three | home in 13.5, 8.8, 11.6 s, no heart |
| Normal, 0.3 s late, upright | home in 16.6 s, no heart |
| Normal, 0.5 s late, upright | **not home in 60 s**, no heart |
| Easy, only left and right; Easy, only stands | home in 51 s both, no heart: he follows Dot |
| Normal, only stands, 14 s | 4 hearts |

(Times: till the page stops, about a second after he is tied.) The hand knows the way. The pitch guesses 35 s for a child's first time; nobody has tried.

## What I changed from the pitch
- No vine and liana yet: a low stump at the wall and the bough 130 up make the way round two single hops. At 150 up two hops cleared it by only 17 px, and by touch hardly anybody got up.
- The room is 640 wide, not 700.

## Next, when the lead says "go on"
1. W8-PITCH-2 and a cold reader play it: is gk! funny, does he feel LED?
2. Normal, slow hands: let him follow Dot there too, after about 70 s.
3. Join ENG-W6HERD's frame (rounds, hearts, end), then round 2 with two boughs in the same 640 px. That is the next real doubt.
4. Paint only after that: venomRig.ts lays his painted body along any line.

Not done: the full tests, a phone, sound by ear, round 2 and 3.

## To try it
`python3 tools/testlink/build.py --toy leash`; by touch: `node tools/inspect/leashTouch.mjs <out> round|stand|fro normal|easy` (the page on port 5214). In the running game: `window.__play('1-83')`.

Beside it: src/game/pieces/grayPiece.ts had divided the view by the zoom twice; every gray toy nearer than 1 had a black strip at its right. Cured in the same hash.
