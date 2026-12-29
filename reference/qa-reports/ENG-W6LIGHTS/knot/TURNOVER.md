# The Knot (1-10, Venom Fang): turnover, Tue 12-29

**Hash for playing: b9076de8eafcfe22e7b2c6590d08e69d4c7d48df** (this branch, never its tip), PAINTED. Toy "leash": `python3 tools/testlink/build.py --toy leash`, then `node tools/testlink/guardplay.mjs leash <out> who=quick,ordinary,child,impatient,sloppy,blind ways=upright,sideways [easy]`; one play at a time, five at once make the fingers coarse. Paint: `src/game/knotPaint.ts`, `reference/art/w1-knot/make.py`.

- **Files:** `src/game/knot.ts` (the leash and round one's rule), `knotRounds.ts` (three rounds and the end), `knotArt.ts` (the gray picture), `direct/leashHarness.ts` (rooms, words, cast), tests `knot.test.ts` and `knotRounds.test.ts`.
- **One:** round and round the bough till he is too short (Normal twice, Easy once). **Two:** once round the low bough, then up his taut body, which begins on the ground at his chin. **Three:** stand still, he comes to look; through his loop (Normal twice, Easy once). **End:** the collar is scratched, the knot lifts, Pokey looks back.
- **Learned:**
  1. Count what the picture shows. The turn counter and his body were two measures, and a hop through the bough was counted as a turn while he hung there straight. Now there is one.
  2. One thumb steers, lifts, flicks, and steers again about 0.3 s later. A step up must forgive that: the stump stands at the bough's very end (a test holds it, and `knotFaults` refuses more than 19 px).
  3. A way up that begins on the ground is found by every hand; one that begins on a small bough was flown over.
  4. "Nobody stuck" and "the blind thumb never wins" go together when help asks for trying: he must have gone to and fro by 0.35 of a turn.
- **Not checked:** a person, a real phone, sound, drawcheck, clipcheck. Sideways in round two Pokey is 42 px at the least.
- **Pictures:** `three-rounds.png` (the sketch), `painted-third-upright.png`, `painted-third-sideways.png`.
