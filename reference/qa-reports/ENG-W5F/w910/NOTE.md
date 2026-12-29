# 9-10, the Magma Drake: the gray toy (ENG-W5F, Tue 12-29)

Rounds one and two, and doing nothing, on the guardians' frame. Page: `python3 tools/testlink/build.py --toy w910` (Menu: Round one, Round two; round three is not built). Rules `src/game/drakeWall.ts` and `drakeFloor.ts`, picture `drakeWallArt.ts`, row and cast `src/game/direct/drakeHarness.ts`, tests `src/game/drakeWall.test.ts`. The coal of round one is ENG-W9FIRE's `tapCoal.ts` (6c2bd621b5) with one new field, `ends`.

## Mine, not in the design (each can go)
**Round one**
- As the wall drops he starts, hangs where he was for half a second, eyes wide, looks another way each time, and ducks. W8-PITCH-1: keep.
- One lull after the second stone: he looks whether you are still there. W8-PITCH-1: keep.
- Two stones: met within 0.46 s of its landing or out of Pokey's own jump, and no tap of his has missed since that coal set out.
- Scared off by a step he is up again about 2 s later, and throws nothing till then. A short push while they look at each other is a step, no tap that slid.
- After the lava, a thumb still held on takes him no further till it asks anew. He can tap all the while.

**Round two**
- One push or one flick is one hop to the next stone. Nobody walks off a stone by mistake.
- Only a coal turns a stone, Pokey's own feet do not (in 9-5 they do). With both, he would stand on red every other hop.
- A coal that lands on his stone costs nothing if he hops off within the second.
- A coal beside him that he does not reach costs nothing either; he only gets no stone for it. That is what stops the blind thumb.
- Whatever his thumb does while a coal comes down on his stone is the blow. Only a push of more than 0.25 s is a hop.
- 9-5's `FlipStep` is not used: the stones here do less.

## Hooks in the frame
`guardian.ts`, `guardianPiece.ts`: `fists` (a cast keeps his punch), `steps` (sound and dust each step), `GuardHim.swings` and `.blow`.

## Pictures, by real touch (`film.mjs`)
`round-one.webp` (an earlier hash, further off), `round-two.webp`, `round-two-missed.webp` (right held for ever).

## Not there
Round three, the scene before, the end. The page says WELCOME when round two is won.
