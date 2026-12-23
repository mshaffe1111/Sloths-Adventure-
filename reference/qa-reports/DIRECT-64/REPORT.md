# DIRECT-64: 6-4 "Low Tide". State, 12-23, 11:54 AM

**State.** The real level is written (`level64.ts.txt`, `level64-rows.diff.txt`) and is played out and home by every bot, in a throwaway copy. **It is not in the game's files on this branch yet**: it needs ENG-W6TIDE's 62730b9ee and ENG-W6MUD's
ac59ce5cc in the base (this branch stands on c820d7ff4, where the row is refused).
**Exact next step:** when that base is announced, merge it, put the two files in, and run the bar.

The copy: ENG-W6TIDE 12e25dd5e, ENG-W6MUD 5ea10d014 and its for-tide.patch, joined by me. For the pictures only: ART-W6's copper strips, my water tint, my stand-in light.

## Counted (real level, bots, `touch`)
| Bot | Runs | Home | Lifted | Time |
|---|---|---|---|---|
| adult | Normal 1 to 3 | 3 of 3 | 0 | 2:11 |
| kid | Easy 1 to 3 | 3 of 3 | 0 | 2:10 |
| expert | Normal 1, 2 | 2 of 2 | 0 | 2:22 to 2:24 |
| child (slow) | both, 1 | 2 of 2 | 0 | 3:09 to 3:22 |
Just before the ribs were widened: 24 of 24 home, 0 lifted (kid on Normal too, seeds 1 to 7, 2:11 to 2:13).
- **The first whole run was 1:52.** Under 2:00, so the way home got one new place: the ribs of a great wreck (x 9700 to 11,700). Out he climbs the hill between them; home he dives under one, over the hill, under the other.
- **The door past the mast:** 0 of 2592 leaps from the water reached it at 1030; 0 of 90 from the barrel or the landing on today's stair.
- **The stair to the door** is now barrel, crossbar, nest, door, each beside the last and a plain hop up. Three earlier shapes made the bots fall back; each fell the way a child would.

## How hard: MEASURED, and too easy
By the shared hand (version 1.1, t-direct-58; 150 crossings each; about, not exact). I checked that it sees the gray water: my copy counts each time the water puts him back.
| Where | Child misses in 100 | Ordinary hand | Easy, child |
|---|---|---|---|
| nine single puddles, 130 to 165 px, as first laid | 0 to 3 | 0 to 3 | not run |
| **long puddle one**, x 5870 to 6535, on two narrow roots (new) | 9 | 0 | 0 |
| **long puddle two**, x 6700 to 7330, on two narrow roots (new) | 19 | 0 | 0 |
| crossbar to nest | 13 come down on the landing | 17 | not run |
- Added up, the flats cost a child about 0.4 tries. My plan aimed for 1.5 there and 5 over the whole level. **Not there yet.**
- The gray in the crux now starts 570 px behind him and comes at 115 px/s (the piece allows 118). Whether it catches a child I can't measure: the hand cannot swim. No bot was caught on this layout.
- **A fish in each of the last two puddles** (the lead's yes), rings first. Somebody who hops without looking is caught 27 and 38 times in 100 (55 leaps each, spread over the fish's beat), for one heart. Bots read it and pass. A child who half looks lies somewhere under that; not measured.
- With the long puddles: 6 of 6 runs home on Normal (adult, kid, expert, seeds 1 and 2), 2:13 to 2:29, nobody lifted; three of them were put back by a puddle, four times in all. The stills and the table above are from just before.

## The lead's six, from the stills (`first-puddles-stair.jpg`: 8 places, both shapes)
1. **The black slab: FOUND AND GONE.** Wood 50 to 89 px deep is taken for earth and painted down to the bottom of the picture (`terrain.ts` terrainLook, `protoArt.ts` bankPainted from 90 up). Three ledges of mine were that deep, one at the wreck's bow too.
   Now 90 and more, and the level file refuses anything between.
2. **Floating stumps:** the landing, the top step and the door's ledge are one root stair out of the bank now; the step by the two walls stands on the ground, the next is a lip of the rock. **One stump is left: the mast's place**, until ENG-W6TIDE's mast is in.
3. **Sand cut off straight:** the tide's drawing, where a floor goes under wood or a step (x 2090, 9800, 12,200). Told ENG-W6TIDE. The square light at the last wall was my stand-in; ENG-W6MUD's real light replaces it.
4. **The green-brown block at the right edge of 21** is the front of the gray behind him. The base says muddied water runs to the bank now; I look again there.
5. **"It's awake. Swim!"** is said once and stays 5.9 s, both shapes, timed in the page. The five places were my own camera jumping on every second.
6. **The blue-gray puddles:** ENG-W6A's base e777cf925 lights gray by the hour; not seen on my level yet.

## Rough, named
3. No mast, table, chair, Dot on the door or footprints yet: their builders have them. One gray stump stands where the mast's nest will be. Four rocks and a boat hang in the air (ART-W6 has it).
4. The digging line stays up past the first wall: the cure (`dug:first`) is in ENG-W6MUD's new hash.
5. In the pictures I set him down from place to place, so some lines show where he would not hear them ("One chair" on the way home). The lines get their own trace.
