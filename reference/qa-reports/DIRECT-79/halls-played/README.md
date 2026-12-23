# 7-9's halls again in gray, played (DIRECT-54, 12-23; SCOUT-W7's page, t-w7-scout b87c687f1)
Real keys in real time, 390 x 844 and 844 x 390, a script hand that knows the way. "Stands" = feet on the ground, thumb off. Nobody's thumb.
| hall | s | stands, hops for petals | longest | stands, never hops | longest | thinks 1.2 s each time: s, stands, longest |
|---|---|---|---|---|---|---|
| 1 | 4.5 | 0.3 s, 7 % | 0.3 s | 0.6 s, 14 % | 0.3 s | 5.5 s, 2.0 s, 1.2 s |
| 2 | 9.1 | 5.1, 56 % | 2.0 | 6.3, 69 % | 3.1 | 11.8, 7.8, 2.0 |
| 3 | 6.0 | 3.5, 57 % | 2.1 | 4.1, 68 % | **3.8** | 7.5, 4.9, 1.9 |
| 4 | 19.0 | 9.4, 50 % | 2.6 | 11.3, 59 % | 3.7 | 27.1, 14.3, 2.4 (one wrong ride) |
| 6 | 15.0 | 9.0, 60 % | 2.0 | 12.8, 81 % | 3.4 | 17.7, 11.7, 2.0 |
| **new 7** | 13.5 | 8.2, 61 % | 2.0 | 10.0, 74 % | 3.4 | 16.1, 10.8, 2.0 |
| 8 | 18.5 | 11.3, 61 % | 2.1 | 14.7, 78 % | 3.4 | 22.2, 15.0, 2.1 |
| **all** | **86** | **47 s, 55 %** | **2.6** | **60 s, 69 %** | **3.8** | **108 s, 67 s (62 %), 2.4** |
Sideways the same to a tenth. **Under 4 s everywhere, also for one who never hops. Still far over a fifth.** SCOUT-W7's own hand says the same (42 to 62 %; hall 1 differs, there it waits for the three). *(The first version of this table, 4:35 PM, was wrong: my script counted a second of standing after each hall was already won.)*

**Is it better? Yes.** The petal gives every ride a moment that is his, and in hall 6 "hop, hop, hop" down three floors is the best thing in the level. Hall 1's door with four lights says the rule before the first stone: keep it. The moss goes up twice in all, hall 1 and the end, and now the end is worth it. On the wrong ride three heads go down, then to him: right.

**Faults, worst first**
1. **It is under two minutes now.** Without 7: 72 s of halls, about 14 for the brow, some 2.5 between two halls: **about 1:45 (SUM).** By the ruling 7 comes back.
2. **Hall 4 sends off whoever looks first.** He comes in standing on A; 1.4 s without a thumb, and all four are on a wrong ride. Cure: the piece he came in on goes by itself only where that is right (6, 8).
3. **Hall 1: they sleep.** "He's asleep" is out of 7-9. Awake, spears up, looking at the door he comes in by, and still late.

## A new hall 7, instead of "Both walls" (`models/hall7.py`, tried on the page, `new-hall-7.jpg`)
**The door is right over his head again, as in hall 3. But the way up begins with going DOWN.** A down, B up, C up, and home over the floor above. Three pieces, each once, no hand in any wall. 13 places, none a dead end; trying anything at all: 47 rides, as many as the hard hall wants or more. 13.5 s, stands 61 %, longest 2.0.
`{H:4, cols:[[1],[2],[1]], solid:[[0,0],[1,0],[0,3],[1,3],[2,2]], hd:[], in:[-1,1], out:[-1,0]}`
It stands well between 6 (the push meets the hands) and 8. (Played with the first ride going by itself; ruled since: a petal over the first piece, and his hop sets it off.) **With it about 2:00 (SUM), not safely over.** The engine decides (DIRECT-59); if it is still short, "Both walls" comes too, before anything is made longer.
