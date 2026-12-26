# 8-1 "As the Light Goes": turnover (ENG-W5T, Sat 12-26, 4:20 PM ET)

**It is in the common tree for tonight's release.** Hash 15b0dd272ea9c272c9122dcea66a61c8508cf823 on t-eng-w5t, joined by ENG-W6MUD. That is 4b2c55292edf3f8781e216850b3898c2eb580d7d and two tests of mine set right.

## Since then, for 0.10.29: the golden tree (trees 17 to 20), cfd1158fa26219a0cbe61fd1d3fb66697e075d6b
- A leaf there shakes twice as wide, rocks, and shuts 0.6 s later (0.9 on Easy). The first leaf is one plain hop up. The shadow is patient after two falls at one tree, it was five. On Easy Dot says how at the first leaf that has to throw him.
- A thumb 0.5 s late that does as Dot says: up every one of the four trees at the third try at the latest, both settings (ENG-BOTS2's child, 40 plays each from the foot); 0.7 s late on Easy too. Before: five tries each at trees 18 and 19 on Normal.
- By touch on Easy with that slow thumb, both ways up: third try, second, first, first. The whole level by touch on Normal: 2:15 to the card.
- The journal: a fall that costs nothing is kept in the record (`FirstClear.ff`), and "Not one fall" and its like are said to nobody who has one.
- Draw check of 8-1: PASS. NOT run: clipcheck, the long list.
- **Trees 12 and 14 on Easy, cured in 4b0880368f4b49f472d0a81181f674715c113f0c:** it was the leaf, not the hand. Thrown on, he came down on a leaf that was folding already and shut 0.45 s later. Those leaves shake 0.9 and 0.6 s longer now (`Fork.slow`, Easy only). The child 0.5 s late that does as Dot says gets through the whole level in 24 of 24 plays, it was 5.
- **Then, with the lead's yes, trees 9, 10, 11, 13 and 15 too (0.6 s, Easy only): a219bd8222cdae568637673b4d197af205cb8035.** The slowest child loses 1.5 tries a play now (3.8 before), who does not wait 1.0, a child 0.3 s late 0.6. Easy 133 to 136 s. Draw check of 8-1 PASS. READ-2 reads it cold on Easy.
- **"I'll wait!" is true, and a leap just after the leaf shuts still throws: 4fc64eaa8d76c1841e00f0383e2c2132bf8ab495, the last hash.** While the throw's card stands, or any that says it waits, the shadow and his leaf hold: 3 s at most once it lies there, 1.5 s while Dot brings it; then the leaf shakes its whole time anew. `guideShown.ts` guideCard/cardNow tells the pieces which card stands (`PieceHost.card`). A leap up to 0.2 s after the shut throws as high as one before it, within 20 px. 117 tests, both hands 24/24 on Easy (1.5 and 1.0 tries a play, as before), draw check 8-1, by touch from tree 18 both ways up. Not run: build, clipcheck, the long list.

## Checked
- On 4b2c55292: build, chunkcheck, artcheck, knowncheck, and the draw check over the whole list of levels: PASS.
- 337 test files on 4b2c55292, those that name 8-1 or the background first. Six were red: two of mine (cured in 15b0dd272), three of 8-6, one of 8-4 and 8-6. Stopped there on the lead's word: the joined tree runs the list.
- SCOUT-W6 on 4b2c55292: yes. ENG-BOTS2 on 7b0127196: nothing against it; play has not changed since.
- ENG-W6MUD: the draw check of 8-1 on the joined tree passes, both ways up.

## NOT checked by me
- clipcheck on this version: stopped half way, it runs on the joined tree.
- The gen2 tests, and the rest of the list. A real phone. Sound. Nobody has played it by hand on a phone.
- Frames beside 4-3 since the light is painted the new way.

## After the release, dearest first
1. Leaf 74 (tree 19, x 13685) on Normal: who stays on it loses 11 of 27. Then 79 and 80 (tree 20): 4 and 3 of 12. It is not one number; ENG-BOTS2 tried two, I five (`w81-level/tries.md`, their `childs-thumb/8-1.md`).
2. Sideways, as the last sun goes out, one bush right of him stays orange for half a second (SCOUT-W6, READ-4.md). The gold lies in the evening's paint until the night's is in.
3. One gradient is still made each frame while the last sun goes out (`drawLastLight`).
4. Dot says nothing after many falls in the tower; "Kicking the air?" comes there, a tip of the whole game's; the night bird could do with a moonlit rim (SCOUT-W6). SCOUT-W6's words for the throw: "Too high? Stay on the leaf. When it shakes, jump!" The lead's to say.
5. From before: the sound commit 1927843810f088d1db9f8babbdfdce8bf1410fb2; "a card stays where it was put until it could be read there once" (`lines-stand-still/`).

## How it works now, for whoever goes on
- The level: `direct/level81.ts` (Pokey's line), `direct/sunHarness.ts` (every tree, the night road), `sunLeaves.ts` (the rules), `pieces/sunPiece.ts` (play and picture), `sunStamps.ts` (its glows).
- The gold: `scenery.ts` LIT, a grade 'lit:r, g, b, a|...' that is laid into a background strip once, as it is fitted. Asked for by `hourBy().lit`.
- Its hand: `tools/inspect/sunHand.ts`, in `wayHands.ts`. By touch on the page: `sunTouch.mjs`, STAGE=8-1, FIND=1 for the leaf.
- Pictures: `w81-level/`.
