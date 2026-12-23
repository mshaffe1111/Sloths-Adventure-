# DIRECT-64: 6-4 "Low Tide". State, 12-23, 11:48 AM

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
- Asked of the lead: a fish the sea forgot, leaping out of two or three puddles, rings first. No answer yet.
- With the long puddles: 6 of 6 runs home on Normal (adult, kid, expert, seeds 1 and 2), 2:13 to 2:29, nobody lifted; three of them were put back by a puddle, four times in all. The stills and the table above are from just before.

## Rough, named
1. A black slab under the door's ledge, on the first screen and the last. I looked for what draws it and have not found it.
2. The gray puddles are blue-gray, not of this evening.
3. No mast, table, chair, Dot on the door or footprints yet: their builders have them. Nest, crossbar, landing and steps are gray stand-in stumps. Four rocks and a boat hang in the air (ART-W6 has it).
4. The digging line stays up past the first wall: the cure (`dug:first`) is in ENG-W6MUD's new hash.
5. In the pictures I set him down from place to place, so some lines show where he would not hear them ("One chair" on the way home). The lines get their own trace.
