# 8-10, the Monarch, in gray: rounds one and two (DIRECT-65)

**ROUND TWO is at the end of this page.** What follows first is round one.

**Not fun yet: only my scripted hands and a finger script have played it, no person.** Written 6:40 PM ET, 12-24.
Build it: `python3 tools/testlink/build.py --toy w810`. Pictures: `round-one-upright.jpg`, `round-one-sideways.jpg`.

## What is there
Three pages (Easy two): she comes from ahead, then from behind, then from above, one bough up. Hearts, a life, back in the middle; what was read stays read. The first time cannot be lost.
**The nearer she is, the more she reads:** a little past the third feather Dot hides her eyes; let go then, and she reads two pages in one visit. A tap turns a page.
**Where she hangs, only shut eyes show:** from page two on, either side of him, by a coin. Awake he does not see her until he has seen her asleep.
Taken, not rebuilt: DIRECT-59's thumbs on the glass and freshThumb (2a7f723b1); ENG-W6BASKET's tap hook and lids (746a63a41).

## Changed against the plan, and why
| | Plan | Here | Why |
|---|---|---|---|
| Dot's feathers | 650, 480, 330 px, she at 200 px/s | 1000, 760, 500, she at 300 | the plan counted the hop at the end against him; in the engine he hops as he runs, and got to her from the first feather every time. The seconds are the plan's |
| Her breath, if he only blinked | 2.0 s | **0.8 s, Easy 1.4** | the lead's yes, 12-24. With a coin alone, a blink and a lucky run was as fast as looking (34 s against 33). Now it is 69 against 33 |
| The wood | about 2,200 wide | 2,960 | the steps up are each as long as a running hop: at 86 and 130 px a finger flew over them |
| A perch | every 160 px | every 105 | or she had only one side to hang on |

## Checked, real engine, 24 dice a row, 120 s at most
| Normal | won | seconds | visits | hearts lost |
|---|---|---|---|---|
| lets go at the first feather | 15 of 24 | 91 | 10.4 | 0 |
| second feather, child / ordinary | 24, 24 | 35, 38 | 3.0, 3.5 | 0 |
| third feather, child / ordinary / sure | 24, 24, 24 | 28, 33, 32 | 2.0, 3.0, 3.0 | 0 |
| dares, 0.6 s / 0.8 s after the third | 24, 24 | 32, 32 | 2.5, 2.6 | 0.2, 0.6 |
| a slow thumb, 1.0 s / 1.4 s | 24, 24 | 55, 92 | 5.4, 9.3 | 2.5, 6.3 |
| blinks, does not look | 24 | 69 | 8.0 | 0 |

- On Easy every row is 24 of 24, 16 to 51 s, no heart ever.
- Who never lets go never wins and is never stuck. Who touches nothing is never touched. Sixty random thumbs, 90 s each: nobody touched with his eyes shut.
- One finger on the built page, all won, the level ends: upright, daring, 28.6 s; sideways 35.9 s; Easy upright 23.7 s. (This finger is told where she hangs: it proves the way, not the seeing.)
- Five hearts lost are one life; he comes back whole (by finger on the build before the last two cures; the code of it is the same, and has its test).

## What I am not sure of
1. **Daring wins a visit, not seconds.** Two visits instead of three, but now and then he is carried back: on average it is no faster. A person will say if the greed is felt.
2. **Her hum is in** (`src/audio/monarchHum.ts`), and I cannot hear it: listen to `her-hum-one-meeting.mp3` (she comes from the right, he shuts his eyes at 3.9 s, sleeps at 5.6). Three low notes, 220, 185, 147 Hz, down the chord of whatever tune plays, a phrase in 2 s. Loudest 0.4 s: far -33 dB, near -26, asleep -23; a plain effect is about -18. Until he has seen her it comes from neither side, so it never gives away where she hangs. The toy has no music, so under the tune it is not yet heard. No wingbeats yet.
3. Two seconds with the eyes shut, two or three times: only a hand can say if that is calm or dull.
4. Not measured on a phone.
5. "Rest a thumb to sleep" (w8-boss.md) is not in: no such setting is in this tree.
6. `pieceSounds.test.ts` is red in this tree, not by 8-10: 8-2's dreamPiece plays a vine, a knock and a chime that have no line in its list (nor at 2a7f723b1).

---

# Round two: the way over is only there for a sleeper
**Not fun yet: only my scripted hands and a finger script have played it.** Written 6:59 PM ET, 12-24. On the toy it follows round one by itself; the chip, top left, goes straight to it. Pictures: `round-two-upright.jpg`, `round-two-sideways.jpg`.

**8-2's piece as it stands** (2a7f723b1, not a line changed): four flowers over a drop, a stump under each. He hangs, lets go, and crosses on the dream's boughs to the flower she hangs by; there he lets go again, and wakes beside her.
**One rule carries over from round one, how near he lets her come:** she takes the flower she has just come by as his eyes go. Let go early, and she is two flowers off; late, and she is at the next one; at the last moment, and she reads two pages.
In the dream he sees her, a ring round her for how long she will still read (16 s, Easy 22). Out of the picture she is at its edge, on her side. When the ring is empty she moves on to another flower.

| Normal, one play a row | won | s | visits | his way over, s |
|---|---|---|---|---|
| lets go at the first feather | yes | 41 | 3 | 5.8 |
| second / third | yes | 37, 39 | 3 | 3.5 |
| dares | yes | 31 | 2 | 3.5 |
| goes 3 s the wrong way each time, falls 4 times | yes | 52 | 3 | 6.7 to 9.6 |
| never lets go | no, a heart each time | | | |

One finger on the built page: upright 40.1 s, sideways 39.6 s, Easy 30.1 s; both rounds in one go upright (36 + 40 s) and sideways on Easy (24 + 30 s).

**For the lead**
1. Page four, "He let the lights go up to bed. He did not see that one stayed.", has 15 words, and the law is 12. The short one from the same row of w8-journey.md is in: "He put the jar down. The lights went up to bed."
2. I doubt it is hard enough: nobody who heads for her loses a try, and the ring never ran out on any hand but a lost one. The dream road is plain on purpose, one bough between two flowers; there is room for more.
3. In play the sketchy numbers of round one hold here too: a bough shorter than a running hop is flown over by a finger. Every one here is 144 px or longer.
