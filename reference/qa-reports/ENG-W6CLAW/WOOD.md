# World 6's old wood, for level builders: decks, posts, rope, wet roots

Every row here is a picture. None of it changes where he can stand, but for the floor itself.

## A deck
A thin floor (`thin`, no `hung`, no `planks`) is drawn as deck planks by itself. Its ends are picked by where it lies, and never match its two nearest. No row.

## Posts under it
`{ n: 'stilt', x, b, w, foot, v: 0 | 1 }` in a water's `dress`. `w` 16 to 28.
- `b` anywhere behind the planks: the lashing sits right under them by itself.
- `foot` on the ground (its top + 6), or in the water: then it goes down by itself, and fades out in gray.
- A tide may rise over it, deck and all.

## The order, always
What a water is dressed in, then posts, then floors, then him. A taller stand's posts are behind a lower one's. This covers a water's `dress` only, not pictures laid another way.

## Rope
- Hanging alone, to look at: `{ n: 'rope', x, top, b, w: 8 }` in a water's `dress`. Put `top` behind something that holds it.
- Under breaking planks or a hung board: `ropes: true` beside `planks: true` or `hung: 'board'`: brown rope up to the floor over it, or out of the picture. `ropes: y` ties it at that height
  round a peg: only where something painted stands there. In the open sky a peg looks wrong. A deck on two posts over it (6-4's hoist) is better.
- A liana has leaves and means: climb this. Rope does not.

## A root still wet
`wet: 28` on a root in a water's `roots`: the water stood that much higher a while ago. 14 px at the least, at most 24 under the root's top.

## Dot out of earshot
`dotFar: [{ x0, x1 }]` in the layout: between those x none of her general lines come up, and a find opens without her words. `dotAway: true` is the same for a whole level.
