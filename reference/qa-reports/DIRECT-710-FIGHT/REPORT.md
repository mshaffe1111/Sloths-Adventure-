# 7-10, the Golem, on the engine (DIRECT-65), 12-23, 8:12 PM ET

**State:** the whole fight plays in the real engine, gray, as toy 7-76: the minute that hurts nobody, three rounds, his itch and his line. On t-direct-65, on World 7's second base fa69c7ebd. The plan and the rulings: `reference/design/v2/w7-10-minutes.md`.
**Next step:** READ-1 plays round 2 once more, on the button, sideways.
**See it:** `python3 tools/testlink/build.py --toy golemfight`, or `window.__play('7-76')` on a dev server. Pictures: `on-the-buttons.jpg` (newest), `whole-upright.jpg`, `whole-sideways.jpg` (before the last cures).

| File | What |
|---|---|
| `src/game/golemFight.ts`, `golemHoles.ts`, `golemSentence.ts` | the rules of rounds 1, 2 and 3, pure |
| `src/game/pieces/golemPiece.ts` | the same on the engine and drawn; it extends ENG-W7DIG's hand |
| `src/game/direct/golemRingHarness.ts` | the room |
| `tools/inspect/golemRing.ts` | scripted hands: none (round 1), `--two`, `--three` |
| `tools/testlink/golemfightshoot.mjs` | one finger through the glass, the whole fight; `pad` on the buttons, `small` at 320 x 568 |
| `tools/perf/golemdraw.mjs` | the draw check, moment by moment, on the gate's limits |
| `src/game/golemFight.test.ts` | 28 tests |

## READ-1's four finds (f440ad823), cured
| Find | Now |
|---|---|
| Round 2 has no end one can see; a lit sign goes gray again | a sign is stone till it is lit, then a gold sun for good; The third: the storey turns gold, he laughs, and 1.4 s later his hand fetches Pokey |
| The white wave is not shown before it hurts, and runs behind his hand | 0.6 s of trembling floor from the fist outward; the wave in front of the hand, 36 px high (it still hurts only below 22). The slab turns gold from 1 s before the knock till the wave is by |
| Nobody asks him to begin | after 4 s the giant taps the floor twice and waits; again every 6 s till something is done |
| Who jumps and stays is landed on, and the reason is gone | the ring's rim stands whole on the spot till the hand is there, and 0.35 s longer |

## After READ-1's second play (t-read-1 50cc93d83: 3:02 by touch, 3:42 on the button) and the lead's rulings
| Ruling | Now |
|---|---|
| Round 2 says neither when to punch nor when to jump | a knock on a slab answers: it gives, crumbs and a flicker of light fall through, and a FOOT blinks on it. Every print of the giant's shows what it will be, a foot or a fist. (In round 2 the prints were drawn under the slabs and could not be seen at all) |
| A fallen stone never lies over a sign; one knock lights it | what falls on a sign bursts and lies in crumbs to its sides; one knock, always |
| On the button, upright, the buttons lie over the fight | the view stands higher: in all three rounds the floor and every sign are over the top of Kick, at 390 x 844 and at 320 x 568. The see-through thumb pad still covers a little of the left foot of the room on the small phone |
| Nobody saw him itch | between copies his hand goes to the rune on his chest and stops short of it, straining; at every crack, sign and sentence he shuts his eyes and sighs, his smile wider each time; at the end he scratches that rune |
| The arm needs its shoulder | both shoulders, always there |
| Sideways his laugh has no eyes | he bends down to look into his hole, and the view draws back |

**The other boss levels have the buttons' fault too** (looked at, thumb pad on, upright): at 320 x 568 the floor of 1-10, 2-10 and 5-10 lies under Kick; at 390 x 844 1-10 and 2-10 only touch its top. An engine line, not mine. `padClear` in `src/game/padControl.ts` says how far down a screen is free.

## CHECKED
- A finger on the built page, real touch: upright Normal, upright Easy, sideways Normal, all to the end, no page error. 83 to 93 s for one who knows it. Dying in round 1 brings him back to round 1.
- Scripted hands, both settings (median seconds, hearts lost, Normal):

| Hand | Minute + round 1 | Round 2 | Round 3 |
|---|---|---|---|
| knows it | 27 s, 0 | 7 s, 0 | 24 s, 0 |
| ordinary | 29 s, 0 | 12 s, 0 | 28 s, 0.5 |
| child | 32 s, 0 (one that watches: 41 s, 0.9) | 15 s, 0 | 30 s, 0.5, the slowest 49 s |

- Hit twice running by one place, the third time is free, in round 3 as in the first two.
- Who never stands still or never knocks in round 3 loses nothing and gets nowhere. On Easy round 3 costs no heart at all.
- On the thumb pad and its buttons: upright, sideways and at 320 x 568, all to the end with five hearts, 88 to 90 s.
- The draw check: every moment inside the gate's limits, both ways up. Drawing takes about as long as 7-3 on the same machine (upright 32 to 36 ms against 33, sideways 57 to 83 against 67, processor slowed 4 times, no graphics card, the test suite running beside it: only the comparison means something).
- 118 near tests, types, generality. The lock: only 6-5 moved.

## Found by the finger, not by the bots
**A quick second tap on the last place threw away every knock before it.** The finger never got past the third sentence, seven tries running. Twice on one place is once now, and the wandering since is forgotten.

## Not done, not known
- **Length:** READ-1 needed 3:02 and 3:42 with time to think left out. The lead: the length is right, add nothing.
- A light tap (47 px) does not climb a stair (86): he has to hold it. It costs nothing but the try.
- Dying was tried by finger in rounds 1 and 3 (both come back to the same round), not in round 2.
- **In the real app** (looked at from the start, upright and sideways): the card at the start says "7-76, The Open Door, reach the shrine", and the bar at the top never moves and hides the top of his face. Both belong to the level's place in the list, which it does not have yet.
- No real phone has measured the frame time.
- The whole suite, not quite through yet (2,773 passed when I read it): six tests fail, and fail the same way on World 7's base fa69c7ebd without any of this. `artUse.test.ts` (eight unused World 5 pieces); and five in `continueDoubleCountSaved`, `flagResumeRun` and `frameErrors`, whose stand-in input has no `takeThumbs`. It started before the last cures; the near tests ran after them.
