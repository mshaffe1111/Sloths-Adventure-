# 8-5 "Next Branch": turnover note (ENG-W5F, Sat 12-26, 5:45 PM ET)

**Where it stands.** 8-5 is a level: laid, painted, in its place in World 8, played from its goal card to its end card by touch in the real game, both ways up. It is for 0.10.29 and stands on World 8's common tree for it (`776d0990e7`, ENG-W6MUD: 8-9, 8-1 and 8-10 joined). My two toys have new numbers, 8-85 and 8-86: 8-9's toys took the old ones.

## What it is
- Up out of the dark wood on to its roof; the offended moth on her flower; "Grab on, push off!"; one gap from light to light; the walk home with her and the firefly (three rounds, a petal over them); the cliff in her feet, then up into the open sky, and she leans with his thumb; the quiet place (the hunters' net, a stump, the find on the bough); four gaps of lamps, one of them lamp, flower, lamp; the last gap over five flowers; three jars he throws himself; the light that flies away, twice; he says he is sorry; the great one who was the moon; the door.
- **Goal card:** "cross by moth". **Third star:** all four petals that hang where a push off her brings him. **Find:** World 8's keepsake; the hint is "Next Branch. Stand very still. She'll take you to the ferns."

## Its length
- The pace check (`wayPace`, 12 plays each): Normal 120.6 to 145.2 s, Easy 123.4 to 125.1 s, never over 4 s with nothing to do.
- By touch in the game: 2:08 straight through, 2:20 with all four petals, 2:23 with the find as well; Easy 2:17.
- A play without one miss is 120.6 s: the 2:00 holds, with little to spare. A cut anywhere in the level breaks it.

## Found by playing the real game, and cured (12-26)
- Its two tips never came: a line of a level that is not marked as a lesson is dropped on the setting everybody plays. Then Dot's card lay on the moth and on the light it speaks of.
- The far sky did not join where it repeats (one side lighter, a star cut in half): `tools/art/w8/starswrap.py`, `--check`.
- The petal over the last gap of the walk home hung where only a slow walk-up brought him.
- The stump in the quiet place was a gray stone block with an eye.

## Known
- That same petal hangs near the far bank: who is over already can hop back for it. I left it: it is a second try, over the gap.
- The hands miss one of the 18 ordinary petals each time; the test says every one can be reached.
- "CHECKPOINT!" can stand across her face on the walk and at the lamps.
- With 8-5 the last roll with lianas is gone. Tests about rolls now roll 8-5 the old way, in their own process (`rolledSample.ts`). When the roller goes, they go.

## Hands
- On the bare engine: `playMothLevel` (`tools/difficulty/mothLevelHand.ts`).
- On the page, by touch, in the real game: `npx vite --port 3000`, then `node tools/testlink/mothplay.mjs <out> --game http://127.0.0.1:3000/ [--wide] [--easy] [--petals] [--finds] [--seed 1]`.

## Not run
The whole suites (the joined tree runs them once), clipcheck, a real phone, sound by ear. `roadmapcheck` and `timecheck` cannot run in this shallow clone.
