# Pokey's shape on the ground: a question for Matt (ENG-W5T, Wed 12-30)

Not joined to anything. `POKEY-SHAPE.jpg` is the picture; `WHAT-SITS-ON-HIM.jpg` is what moves with it.

## Not right yet, if the answer is yes
Two riders are drawn at a fixed height that was set on the flattened Pokey, and his head is now about 10 px higher:
- 8-3, the baby he carries home (`pieces/babiesPiece.ts`, `p.y - 96`): it sinks behind his head and half its jar is hidden.
- 8-9, Dot asleep on his head (`pieces/woodVoicePiece.ts`, `p.y - 78`): her chest comes down to his brow.

Both want `headTop` (heroSprite.ts), which 8-6 and 8-10 use already and which goes with his shape. I have not changed them.

## It is so
On f0f7c66c3f, standing and running, he is 1.113 wide and 0.885 high on every step, in 1-1, 4-3 and 9-3. The landing squeeze is set again on every step he stands on a floor.

## The cure
`engine.ts`, "Squash on landing": only on the step he comes down out of the air. A hop lands at 1.18 x 0.81, as before, and he is back to his painted shape in about a third of a second. `landShape.test.ts` is red 3 of 3 without it, green with it.

## What else moves
- His way through a level: nothing. 800 steps walked and hopped in all 102 levels, with and without: the same places to the last digit. In none of them does the squeeze stick.
- His shadow, where he has the flat disc: about 11 % narrower, with him. The bag is part of his picture and goes with him.
- Held things stay where they were and still sit right: 9-9's sock, stick and page. 9-6's shorts sit a little low on him. The firefly beside him comes closer to his head.
- He is as big as before (the area is 1.5 % more), but taller and slimmer: on a phone upright about 78 px high instead of 69.

## Checks
287 of 287 tests (this one and the 32 files that name his drawing or his squeeze); draw check on 1-1, 4-3 and 9-3, both ways up: PASS; types and generality clean.
Not run: the paint check (it looks at ground, never at him), the screen check, the long list. Not seen: the small one on his back in 8-9, 8-10 (its page did not come up in time; by the code Dot follows his head there), and 3-10's light, which is not in this base.

How the pictures were made: the two built pages, the clock stopped, a real thumb. `WHAT-SITS-ON-HIM.jpg` is the development page with each thing put on him by hand, and "before" there is his old shape set by hand.
