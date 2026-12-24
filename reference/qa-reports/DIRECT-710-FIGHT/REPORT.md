# 7-10, the Golem, on the engine (DIRECT-65), 12-23, 7:39 PM ET

**State:** the whole fight plays in the real engine, gray, as toy 7-76: the minute that hurts nobody, three rounds, his itch and his line. On t-direct-65, on World 7's second base fa69c7ebd. The plan and the rulings: `reference/design/v2/w7-10-minutes.md`.
**Next step:** READ-1 plays it cold again; then the lead decides how hard and how long.
**See it:** `python3 tools/testlink/build.py --toy golemfight`, or `window.__play('7-76')` on a dev server. Pictures: `whole-upright.jpg`, `whole-sideways.jpg`.

| File | What |
|---|---|
| `src/game/golemFight.ts`, `golemHoles.ts`, `golemSentence.ts` | the rules of rounds 1, 2 and 3, pure |
| `src/game/pieces/golemPiece.ts` | the same on the engine and drawn; it extends ENG-W7DIG's hand |
| `src/game/direct/golemRingHarness.ts` | the room |
| `tools/inspect/golemRing.ts` | scripted hands: none (round 1), `--two`, `--three` |
| `tools/testlink/golemfightshoot.mjs` | one finger through the glass, the whole fight |
| `src/game/golemFight.test.ts` | 26 tests |

## READ-1's four finds (f440ad823), cured
| Find | Now |
|---|---|
| Round 2 has no end one can see; a lit sign goes gray again | a sign is stone till it is lit, then a gold sun for good; a slab that falls on a sleeping one leans over it. The third: the storey turns gold, he laughs, and 1.4 s later his hand fetches Pokey |
| The white wave is not shown before it hurts, and runs behind his hand | 0.6 s of trembling floor from the fist outward; the wave in front of the hand, 36 px high (it still hurts only below 22). The slab turns gold from 1 s before the knock till the wave is by |
| Nobody asks him to begin | after 4 s the giant taps the floor twice and waits; again every 6 s till something is done |
| Who jumps and stays is landed on, and the reason is gone | the ring's rim stands whole on the spot till the hand is there, and 0.35 s longer |

## CHECKED
- A finger on the built page, real touch: upright Normal, upright Easy, sideways Normal, all to the end, no page error. 84 to 93 s for one who knows it. Dying in round 1 brings him back to round 1.
- Scripted hands, both settings (median seconds, hearts lost, Normal):

| Hand | Minute + round 1 | Round 2 | Round 3 |
|---|---|---|---|
| knows it | 26 s, 0 | 9 s, 0 | 24 s, 0 |
| ordinary | 29 s, 0 | 14 s, 0 | 28 s, 0.5 |
| child | 32 s, 0 (one that watches: 41 s, 0.9) | 18 s, 0 | 30 s, 0.5, the slowest 49 s |

- Hit twice running by one place, the third time is free, in round 3 as in the first two.
- Who never stands still or never knocks in round 3 loses nothing and gets nowhere. On Easy round 3 costs no heart at all.
- 115 near tests, types, generality. The lock: only 6-5 moved.

## Found by the finger, not by the bots
**A quick second tap on the last place threw away every knock before it.** The finger never got past the third sentence, seven tries running. Twice on one place is once now, and the wandering since is forgotten.

## Not done, not known
- **No person has played round 3.** The scripted hands know the rules after one or two lost sentences.
- **Length.** The lead wants about 3:00 the first time. The scripted child needs about 1:35 with the wave and the lift; DIRECT-54's slowest hands on the gray page 2:15 to 2:35. A real first time is not known.
- A light tap (47 px) does not climb a stair (86): he has to hold it. It costs nothing but the try.
- Dying was tried by finger in rounds 1 and 3 (both come back to the same round), not in round 2.
- Sideways the laugh shows only its mouth; the gold storey carries it.
- The arm's upper end floats: it needs a shoulder when he is painted. Draw check, frame time and the whole suite have not been run on the fight.
