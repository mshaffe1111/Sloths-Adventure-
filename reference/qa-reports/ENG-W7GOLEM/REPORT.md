# ENG-W7DIG: the minute before the Golem's fight (7-10's first toy), 12-23

Branch t-eng-w7face. The sheet: SCOUT-W7's `w7-10-minute.txt` (t-w7-scout 7a44c0747). Gray, one room, no hearts, no ring, no words. CHECKED = I ran it or looked at it.

**Play it:** `python3 tools/testlink/build.py --toy golem`, then serve `tools/testlink/dist-toy-golem/` (74 files, 21 MB). Built only, not put anywhere.
The "•••" chip: start again, Normal or Easy, sound, its breath on or off, where a hop is remembered, the plays written down.

**See it:** `golem-upright.mp4`, `golem-sideways.mp4`: 40 s each, a real finger on the built page (the pale dot), the game's own sound. `golem-upright.jpg`, `golem-sideways.jpg`: the same play in stills.

## Worst first
1. **Whether a child laughs, or makes it do something silly on purpose, is not known.** A script has played it, and the lead by touch. That question is why the toy exists, and no child has answered it yet.
2. **I cannot hear.** The breath and the bumps are on the films' sound track and come when they should by the clock; what they sound like together is for an ear.
3. **A climb comes back late to see:** he must come down and look up. The hand goes up the vine a breath after him, while he may be back on the floor.
4. **For up to 0.3 s after it has landed on him, or when he runs into it, the hand is drawn over him** while it lifts off. It has no body and cannot hold him.
5. **Two hops close together:** the first print goes out, the hand bumps, and the breath goes on for the second. The still tenth of a second before the first bump is there too; the sheet does not say if it should be.
6. The hand, the giant and the room are code-drawn stand-ins.

## What the hand did in the first ten seconds that nobody had told it
He hopped once beside the open palm and walked off to the slab. The hand turned over, hopped on the empty spot he had left, shook the hall, and then came after him and stood waiting beside the slab.
He hopped twice on the slab and ran off to the right. **It put one finger up, stepped over his head with the finger still up, and hopped twice on the slab all by itself, the hall shaking, with nobody there.** Then it trotted back to him.
Nothing in the code says "wait", "follow" or "over his head with a finger up"; it only goes where he was.

## The open question: where he LANDED, or where he TOOK OFF
**Where he landed reads better, and is what is built.** The print then lights under his own feet with his own thump; the hand flies his arc, as high as he went, and comes down on the glowing print.
From the take-off the print lights behind him when he is already in the air, and the hand comes down while its own arc is still going up. One thing is better there: finger, eyes and print answer the thumb at once,
where landing makes them wait for his feet, about 0.6 s. Both side by side, the same thumb: `landed-or-took-off.jpg`; the chip changes it.

## How it does what the sheet asks
| Asked | Is |
|---|---|
| 2.0 s, Easy 2.5, game time | the game's own steps of 1/30 s; a pause holds it, a slow phone cannot make it early |
| Walk, hop, punch, climb, in the same place, in order, none left out | yes; a hop comes back as high as he was |
| Stops 74 beside him | and with no room there it goes over his head to the other side |
| The hall shakes, dust comes down | at each of its hops; a punch shakes a little |
| One finger, wide eyes, the print, on the frame he does it | yes. A swing reaches the hand one frame (1/30 s) after his arm starts |
| One breath, never two | in from the first thing, out once as the last lands; ENG-W6MUD's own sound, at the nearest distance |
| Nothing harder with the sound off | CHECKED: with its breath off the same play is the same to the letter |
| Palm up till he hops or punches | yes; walking or climbing alone never wakes it |
| Rolls over, "Oof!", up in 0.7 s | his thumb does nothing meanwhile; then half a second in which nothing rolls him again |
| 440 wide | with 30 px of wall seen at each side, or half of him was cut off when he stood at it upright |

**Added by me, small:** upright the giant is 1.4 times as big and his head higher, or the upper half of the phone was empty.
**The lead's wish after playing it by touch (5:22 PM, accepted):** the hand is clear against the wall all the way up the vine. Upright his head hangs higher, sideways it stands to the left; a test holds it.
Keep when he is painted: the smile that widens a little each time.
**A hop on to the vine** is not a hop that lands, so there is no print and no bump: the hand goes up in his arc and on to climbing.

## CHECKED by machine
- **A thousand plays that try anything** (`tools/inspect/golemPlays.ts 500`), the real engine, 500 on Normal and 500 on Easy, every second one on the page's own loop with slow, uneven frames and a pause in the middle.
  The checker keeps its own book of where he was. **14,830 hops and 24,749 punches, 39,579 came back, once each, in order.** None landed anywhere but where he had been one breath before, to the frame.
  He was never under the floor or in a wall, and after each play he walked to both walls past the hand. It landed on him 4,069 times.
- `src/game/copyHand.test.ts`, 11 pass, 80 such plays in it. 23 planted faults, 22 red; the last (a rounding hair at the end of a roll) can no longer be reached and changes nothing.
- The finger script on the built page, both ways up: 13 of 13 came back, no page errors. tsc and generalitycheck clean.
- The lock: 100 of 100 stages unchanged; the game build and its size check pass (dc0aad0c9).
- Checked for the take-off setting: one test and the film only, not the thousand plays.

## New in the engine, all asleep on every other stage
`room` (a stage that is one room: seen from wall to wall), `limp` (a piece has him on his back), `swings` (how often he has swung). The breath is ENG-W6MUD's e2a757786, its files as they were.

## Ideas for the fight, written down and left
- The print is a target he paints: whatever he wants hit, he stands there, does it, and steps off.
- Two prints, and it must be quick: he can make it run from wall to wall.
- On the vine he can lure it up high, and it comes down hard when he lets go.
