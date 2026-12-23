# The waking pot (next release, not in): a breathing pot that has no quiet while he is near
Idea: ENG-BOTS2, 12-23. `waking-pot.patch` applies on this branch (w5Dare.ts, pieces/darePiece.ts); a level asks with `breath: { rest, wake: true }`.
Tried on 5-5, bots without their watching of a round, median stand in s, Normal adult: pots 1, 2, 4, 5, 6 fall to 0 to 1.3.
Why it is not in:
1. Easy: no bot gets past the second pot (x 5840). Not traced.
2. The pot at x 10170 gets worse (10 s): he flies in, lands at its foot, and the first pour is just over.
3. A pot that wakes only when he is very near (300 px) never wakes for one who stands back to watch it: he waits for ever. It must wake from further than anyone stands.
