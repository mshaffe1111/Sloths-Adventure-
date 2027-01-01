# 9-5 and 9-7 with the pad and with the keys (for 0.10.36, f33352b6a7)

**What was wrong.** With Pad chosen in Settings nothing a player did reached the steps of 9-5 or the bent trees of 9-7, and no key did. So from their first day live (0.10.31, `bead0e1aa2`, 12-31).

**Why.**
1. The pad handed its fingers on only to a reader marked `touched`, or four ways to one marked `four`. The two new readers were neither.
2. That rule was made for 8-6 alone (0.10.28), as a mark each new reader had to ask for. Nobody building 9-5 or 9-7 knew of it.
3. Both levels were played by fingers on the Screen style only, and no page of the level builder's method asks for the pad.
4. No test went over all owners of the thumbs; each owner had its own test, on its own reader.

**What is changed.**
- The rule is the other way round (`src/game/padGlass.ts`): whoever owns the thumbs has the whole glass, unless he reads four ways. A new owner has it without asking.
- An owner may read the keys (`ThumbReader.keys`, thumbs.ts). Steps: an arrow is a flick, two are a slanting one, Jump is Up. Trees: an arrow held bends, it stays so, the other brings it back, Jump lets go.
- `src/game/padOwners.test.ts` goes over every level and every wall, tree, crown and picture where the thumbs are taken, by the pad and by the keys. A piece that takes the thumbs and does not say there how it is played is red.
- `tools/testlink/padreal.mjs <dist> <out> 9-5 ...` plays any level on the shipping build with the pad (`--keys`, `--switch 26`).

**For the level builder's method** (the lead's to take or leave): a level in which a piece takes the thumbs is played once with `padreal.mjs` before it is handed in.

The stills: `upright.jpg` (a tree and a wall, no pad to be seen; walking, the pad; Pad picked on a tree), `sideways.jpg`.
