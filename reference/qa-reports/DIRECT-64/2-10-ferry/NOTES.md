# 2-10 THE FERRY, three rounds in gray (DIRECT-64)

**Older than TURNOVER.md: read that first. The numbers, hearts and Easy rules here are from before the guardians' frame.**

Written 3:40 PM ET, 12-26. `python3 tools/testlink/build.py --toy w210`; the three rounds are in the menu, top left. The rule: `src/game/ferry.ts`; carried and drawn by `src/game/pieces/ferryPiece.ts`; its test `src/game/ferry.test.ts` (12). It stands on 8-4's tree 6cb07219fed84f71f11bcb1151d0fd95dd357d01. Only the rules: how the rounds follow each other, the hearts on the screen and the end come from ENG-W6HERD's frame.

**In one line: uphill is safe, in every round.** In round one against him, in round two for the great throw, in round three to hold him level.

| Round | What he does | By a hand 0.3 s late |
|---|---|---|
| 1, at the bank | tips him to the teeth three times, each steeper; up at the tail the teeth snap at nothing | 25 s |
| 2, on the river | tips either way. Between the tips he bites: jaws up, a breath, his chin slams down, and the tail end throws Pokey. Seen close to the teeth he bites with all he has, and that throw reaches the liana. Two of those | 25 s; 33 s by touch |
| 3, the ferry | three from the village step on, one after another, and walk to where Pokey stands, to see what he is looking at. He swims only while he is level and nobody is in the water. Over there all three get off: "Upside down!" | 45 s; 54 s by touch |

## The lead's rulings
- **A held thumb never wins a round:** a test holds it to either end for 70 s, all three rounds, both settings.
  - Round one: who pushes on against the tail while it pushes him back is tipped the other way.
  - Round three: who stands at one end for 5 s has them all come over to him.
- **Standing still on Easy:** after two misses the water rocks him up. He comes through round one in about a minute, round three in about a minute, round two in about 83 s. Only if no thumb pushes; else it would win for a held one. On Normal nobody helps.
- **Pokey never under 44 px:** least 44 to 46, middle 46 to 48, in all three rounds both ways up. The one exception is his somersault in the air, when he is curled up. The back is 410 px long now.
- **Round two throws him from the tail, and tips both ways.**

## W8-PITCH-2's play of round one, cured
- **The bite is one now (8-the-bite.jpg):** with the tell his head turns back over his shoulder and the mouth opens to Pokey. He slides in, it shuts, one beat, and he is spat out. In round two he turns back for the great bite too.
- After a bite he comes down at the middle, not at the tail, which used to throw him off again.
- Before the last tip nobody is thrown off the tail at once: the tell comes first, and he may walk down by himself for 2.6 s.

## Worst first
1. **Round three asks for a steady hand.** Mine, which only runs against the slope, needs 45 s and two of them fall in; one that thinks ahead needs 25 s and nobody does. Whether a child finds it fun or fidgety only a child can say.
2. **Does a child see that going close makes the bite bigger?** His eye and his jaws grow as Pokey comes near, and after two small throws the line says "Go close! He bites harder!" No stranger has played it.
3. **Sideways, while he hangs on the liana, the teeth are out of the picture.** Nothing can happen to him there, and he comes back to them as he falls.
4. **A dunk at the tail end costs no heart.** The paper says the water does. I left it free: from round two on there are two sides to miss on. The lead's to say.
5. The far bank only shows for the last few seconds: until then only the reeds say how fast he swims.

## His painted pictures (3-his-painted-pictures.jpg)
At half as big again a little soft, but they hold; his shape does not: a humped back of about 290 px, a curled tail, holes under the belly. ART-W6 is asked whether the back can be made from our own paint.

## Checked, not run
- CHECKED: tsc, generality check, its own 12 tests, `setDowns`, `pieceSounds`. By touch on the page, a scripted hand, to each round's end: Normal upright, Easy sideways. The 58 neighbouring test files ran on round one only.
- RED ON THIS TREE WITHOUT ME: `levels.test.ts` (8-6), `safeStart.test.ts` (8-1), `heldUp.test.ts` (8-4's climbs; DIRECT-68 has cured that one on f14d13ef7).
- NOT RUN: the whole suite, drawcheck, sound, a phone, Normal sideways, Easy upright.

Pictures: 1, 2 and 8 are round one, 4 and 6 round two, 5 and 7 round three.
