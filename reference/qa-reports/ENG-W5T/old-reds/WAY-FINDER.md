# The way-finder goes through floors: what the cure takes (ENG-W5T, 12-31; to be done after the last guardians are out)

**What is wrong.** `tools/inspect/route.ts` findRoute takes every link of the level check as a move. The check links two ledges by reach alone, so a link down may lie straight under him: the way then drops through
the floor he stands on (or past one in between). No player can do that. No level is wrong by it; what is read off the way is.

**How much, today.** 227 such moves in 33 levels, both settings counted (first layouts): `tools/validate/wayFaults.known.json`. Most: 10-3 and 10-9 (12 and 11 a setting), 1-5 (9), 10-1, 10-7, 1-2, 5-1.
Nearly all are detours for a petal: the plain way to the shrine has it in few levels (1-1, 2-7, 3-1, 3-7 among Worlds 1 to 4). None lands on a floor that hurts, none walks breaking wood longer than it holds.

**Who reads the way.** The first-timer and tier bots (their line and their next goal), the difficulty meter (which moves a level asks), the pacing and beats readers, the World 1 validator, the seed lists' quiet line.

**The cure exists.** ENG-ROUTE-a wrote it on 12-04 and it holds for towers that go down and for spires: `fallZones` says where a fall off a ledge really lands; a link down is kept only if it lands there; he
leaves by an end of the ledge. On for every level it is the one condition `laid || spire` in findRoute, and the same switch where the time of a fall is counted.

**Why it was put off, and still is.** It changes the way itself. Measured on 12-04 over 35 levels, ten layouts each: 4 levels' time moved by more than a second (2 to 3 s), the line moved in 17. The bots walk that line,
so everything proven with them must be proven again. There were fewer levels then, and no World 5 to 9 by hand among them.

**The steps, in order.**
1. Switch it on for all; run wayFaults.test.ts: the numbers should go to 0, or say what is left (a drop onto a ledge by a rope or a seat).
2. Every level still has a way: none newly `failed` or `presumed` (compare `traced` level by level).
3. The 200 calibration runs again (`tools/inspect/tierBots.test.ts`, BOTS.md), recommitted if they move; then the bots' own files (bots, castBots, darkBots, chaseBots and the rest).
4. The seed lists: `seedlist.ts --check` for each rolled level, for the quiet line. This is the long part.
5. The meter: every level's score before and after, side by side; a level that leaves its band goes to the lead, no band is moved.
6. validate.test.ts: the two KNOWN FAULT tests fail as "gone" and become plain tests; the known list is emptied.

**Beside it.** 6-7 takes the way-finder 280 s (every other level 0 to 6): it is on `notRead` and wants a look at the same time.
