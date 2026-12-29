# 9-9, The Drake's Hoard: what needs paint (for ART-W6; ENG-W6MUD, Tue 12-29)

The level is played in gray. Every picture below is a NAMED STAND-IN drawn in code; the code draws the state, so a picture needs no text and no arrow. Sizes are world px (Pokey is drawn about 80 high, his body is 48).
Rules that must survive the paint: each thing is known by its SHAPE, never by its colour alone; each is seen at 390 px wide, upright; nothing gray stays.

## A. The three things (pieces/twoHandsPiece.ts `drawThing`), about 34 high, standing on the floor
1. **The lid**: round, 30 across, a knob in the middle. A pot's lid, iron or tin.
2. **The stick**: 34 high, leaning, one short twig off it. He bounces on it (9-1's own stick, if it is that one).
3. **The sock**: one very large sock, 36 high, two stripes. Somebody lives in it: two eyes over its rim, open and shut, looking at him or not.
   Each as: lying; in his hand (0.92 of its size); and as a clean outline in the dust (its place, see 4).
4. **Its place**: a dusty slab at the wall, 56 by 58, with the dark outline of the one thing that always lay there. Three of them (lid, stick, sock); each empty and filled; it lights up once as the thing goes in.
5. **The lid's place, where coals live**: the same slab, the outline a HOLE with a glow in it as long as no lid is on it.

## B. Doors and what works them
6. **The barred door** that goes up: 20 wide, 108 to 170 tall (it slides up into the wall; draw it in one height that can be cut from above). A cord runs from each place to its door, dark, and lit when the door is open.
7. **The door that falls shut behind him**: the same, 150 tall.
8. **The board with two hooks**, 130 by 18, 92 over the floor, at the end of each of the six rooms; what he still held swings on them.

## C. The hoard's floor plan
9. **The coal**: 30 across, dark, glowing cracks, it turns as it rolls. **Its light runs along the floor 260 px before it.** That light must stay plain to its end: upright it is the only warning he has (1.0 s).
10. **The hot floor**, 460 to 790 long: World 9's heat piece draws it where it is hot (pieces/heatPiece.ts); it needs its own look here, seen from both ends.
11. **LOOSE BOARDS** over a shaft, 102 to 260 long, 14 thick: planks 34 wide with LIGHT BETWEEN THEM, no two quite level. They dip under him and tip for what falls through. One plank, two or three kinds.
12. **The pipe**: 480 long, its top 84 over the floor, 34 clear under it. The stick in it must be SEEN: a pipe broken open along its side, or a row of bars. The wall between the two cellars has the same slit, 140 long, and a coal is seen going through.
13. **The rope**: rolled up at a ledge's lip (a small roll, 18 across), and hanging, 230 long, a knot every 34.
14. **The low roof** over a passage: 108 over the floor, 510 long, in two rooms.
15. Vines: World 9's own (five: 230 to 280 high).
16. Floors, walls, ledges (230 high), the loft (280 high), stairs of three (77 each): World 9's stone (`w9-thread-stone`) if it carries a house; inside it is SOMEBODY'S HOUSE, tidy at one place, given up on at the next.

## D. The last room (pieces/visitPiece.ts)
17. A twig with one green leaf on a cushion, on a block 52 wide, under a glass, about 108 high in all.
18. The table for two: 140 long, 66 high. **No cups, not one** (the journal says so). At its left a small new chair, 104 high; at its right a very large one, 236 high.
19. The door, 176 tall, no lock; beside it a sign on which all words but WELCOME are scratched out.
20. A page (52 wide lying, 26 by 34 in his hand), and seven of them that slide out under the door.
21. The one in the sock, hopping along beside him; then in his hand.

## E. Behind it all
22. The far wall and the middle: a hoard of ordinary things kept with care (lids, socks, sticks, chairs, jars), on shelves, dust, one lamp here and there. Quiet: he must find three small things in front of it. Nothing back there may have the outline of a lid, a stick or a sock on his own height.
23. Him in the sock, hopping on one leg: the code draws the sock over his lower half (56 wide, 50 high); a painted sock of that size goes there.

NOT to paint: Pokey, Dot, petals, flags (the game's own).
