# Up and over in one stroke: after a flick up, a push decides which way he goes (ENG-STEPFOOT, Thu 12-24)

Commit `caf71f989fe42c07f9a70ed60ef5c6d58a77348a`, one commit on ENG-W6LIGHTS' `e23be3af57` (reachable on t-eng-stepfoot).
It touches `src/game/touchGestures.ts`, a new test file `src/game/upAndOver.test.ts` and two tools. No level, no engine rule, no picture.

## What was wrong, and what a player feels now

| One finger | Before | Now |
|---|---|---|
| Middle or right half: flicks up fast and goes over sideways, held | he jumped straight up and the finger was deaf | he jumps and goes that way |
| The same, a little slower, over at once | he ran and lost the jump | he jumps and goes that way |
| Either half: runs right, flicks up, slides back left at once, held | he ran on to the right | he turns |

The rule, in the lead's sharper wording: a push he means steers, the flick's own curl does not.
After the flick has ended, a finger 30 px or more over steers him once it lies still or goes 30 px further (never before 150 ms), or once it is still down after 260 ms.
A running thumb that slides back after its flick follows the same rule. The steering half steers at once, as it always has.

The price: when the thumb goes over right after a quick flick, the right half hears it 0.17 to 0.29 s later, where the left half takes 0.03 to 0.09 s. That is what telling a push from a curl costs.

## Checks

| Check | Result |
|---|---|
| READ-1's tables on the recogniser (`table-a3.txt`, `table-b2.txt`) | no DEAD, no RUNS ON, one jump each time |
| READ-1's page script, both ways up, old beside new (`page-read1.txt`) | old: +0 and "no jump" from the middle and right half; new: every cell jumps and goes that way. Turn back: old 23 of 30 cells wrong, new 30 of 30 turn |
| `tools/qa/upAndOver.mjs`, real touches, both ways up, both hands | 312 of 312 (pushes, curls, turns, kicks) |
| `tools/qa/twoThumbs.mjs` (ENG-W6LIGHTS') | 56 of 56 |
| Control tests (29 files) | 328 of 328; 9 of the 16 new ones are red on the old rules |
| Planted faults | each part of the rule taken out or bent makes a test red |
| Kicks, 54,000 strokes (`kicks.txt`) | 0 lost |
| Kicks that hook, 54,000 (`kicks-hooked.txt`) | 2 lost, both rising 0.7 to 0.85 of their width, where 96 % already read as jumps |
| Jumps in 27,000 flicks from the right half that go over (`jump-kept.txt`) | old 478 lost, new 32, all 32 with something near enough to kick |
| Lean of a slanted flick (`lean.txt`) | as before in every row from 35 degrees over |
| READ-1's side-by-side suites and random orders | nothing lost; nobody dead or stuck |
| The lock (`lock.txt`) | 0 of 3,264 builds moved |
| Generality check, tsc | pass |
| The whole test set | RUNNING as this is written; I send its result on |

## The recorded touches (ENG-W6LIGHTS' replay, 79,402 touches, jump help off)

| | Old | New |
|---|---|---|
| Pushes that go on after a right-half flick: heard | 37 % | 77 % (241 of 311) |
| Pushes that lie there: heard | 15 of 33 | 38 of 42 |
| Curls that steer | 5.7 % | 4.7 % |
| A running thumb that slid back 30 px and stayed: obeyed | 152 of 152 | 148 of 148 |
| Turns shorter than 0.2 s after a running thumb's jump (a twitch) | 116 | 86 |
| Turns of 0.2 s or longer | 204 | 189 |
| Jumps, punches | 41,770, 13,463 | 41,806, 13,476 |

Not heard are 74 pushes (70 that go on, 4 that lie there): 53 lift within 0.26 s of the flick's end, too short to tell from a curl; 12 more within 0.4 s; 3 are on a vine; 2 are under 30 px from where they landed; 4 stay longer, and I have not looked into those.

1,109 touches read differently. All of them, by number and kind, old and new: `recorded-touches-by-kind.txt`.

| Touches | What changed | Why |
|---|---|---|
| 255 | steers after its flick, did not before | fault 1 |
| 222 | one turn fewer after its jump | a curl, or a slide back too short or brief to prove itself |
| 196 | the same ways and jumps, a stop more or less | he turns without standing first, or the lean is read a moment earlier |
| 160 | ran a moment, then jumped; now only jumps | the "run" was the lean of the flick itself |
| 93 | turns after its jump, was stopped or ran on | fault 3 |
| 63 | jumps first, then steers; was the other way round | the flick is heard as a flick at once |
| 46 | on a vine | the finger that jumped still holds the steering as he grabs the vine |
| 32 | a jump more | a flick the old rules missed; the same thumb flicking twice |
| 14 | a punch more | a tap beside a finger that had flicked was ignored |
| 26 | another way, a duck, the rest | mixed long touches |
| 1 | a jump fewer: 45550 | right as it is: the flick before it (45549) now jumps itself, and this finger only trembles |
| 1 | a punch fewer: 77105 | a real loss, below |

No kick and no mega is fewer.

## What is still rough

- **77105**: a tap right after a steering thumb's lift is not a punch, because it counts as re-planting that thumb. That is an old rule of the steering half; here the thumb before it had just taken the steering. One touch in 79,402.
- **18 touches lose both the short run and the lean** (10187, 12508, 13575, 20497, 25369, 27966, 41434, 46157, 49967, 61447, 62055, 68900, 68970 and 5 more): a flick that starts straight up and leans late. He jumps straight up. 39 lose the lean in all, 20 gain it.
- **A slow, slanted rise from the right half may now jump where it only ran**: 25047, 25048, 46990, 52324, 64519, 77858. The steering half has always read such strokes as jumps.
- **With something near enough to kick**, a slanted flick that goes over at once can still lose its jump (32 of about 8,000; the old rules 145). Curing it would have turned about 340 hooked kicks into jumps, so I left it: a kick is worth more.
- **Found, not touched, old**: while one thumb runs him, the other thumb gets one jump per touch. If it stays on the glass, sinks back and flicks again after he has landed, nothing happens (with jump help off, in the air too). The steering thumb can do it.
- Kicks are not in the recordings, so their proof is made strokes and the real page, not players. All of this is counted, not felt: it wants a real thumb.

## Learned

- A curl and a push cannot be told apart by how far they go, only by what the finger does afterwards. I built the distance rule first; the recordings threw it out in ten minutes.
- "Nothing lost" in my own strokes was not enough three times: the list of real touches showed the lost lean, the lost second flick and the twitch. Ask for the list, sort it by kind, and read the biggest kinds first.
- A page script must time its strokes by the page's clock: mine turned a 60 ms curl into a 160 ms one and blamed the rule.
