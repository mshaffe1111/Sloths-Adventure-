# 8-5 "Grab on, push off!": turnover note (ENG-W5F, Fri 12-25, 5:37 PM ET)

**Where it stands.** The whole toy is joined, painted and ends at a door. Two hashes on `t-eng-w5f`:
- `2a78941fcf0285533fed48d14f5ffe87fd1a7af1`: the one for Matt's page (`--toy w85p`). The lead played it: home both ways up.
- `b189b0fa9a6956e7bce8d8e83465f5d70dee1fec`: work in progress on top of it. Points 5 and 7 are done, 6 in part. It also cures a trap in the first hash (next line).

**A trap in 2a78941fc, older than today:** on Easy, at the first gap, who only mashes "up" is set back, hops off again before he is seen standing, and she never comes back: he jumps into an empty gap for ever. Who stands still for a moment is free. Cured in b189b0fa9, with a test that goes red without the cure.

## Tomorrow, in this order
1. **Read the long list** of b189b0fa9 (`fullD.txt` in the scratchpad, if the container is still there; else run it again: all game, component and art tests). The one of the afternoon ran while files changed and counts for nothing.
2. **Point 6, the rest.**
   - Done: help after two and four misses at a light (was three and five); on Easy the first help is there from the start; a leap that misses at the first two jars costs 2.5 s (was 6.4).
   - Not done: who throws and then only stands there waits 5.5 s; the third jar, over his own bank, still 6.7 s (she comes round to him again after 2.2 s); at the flowers Easy has only what it had before.
3. **The missing seconds.** Start to the last door by touch: 1:35 to 1:45 (six plays, no miss). Wanted 2:05 to 2:15: **20 to 40 s are missing**, more than this morning, for misses are cheaper and he no longer stands still before the last gap. The lead: not by road; let one more thing happen on the walk with her.
   - My idea, not built, nobody has ruled on it: a firefly crosses their way. She forgets that she is cross and goes after it, with him in tow, off his feet, over the stump and back; it goes out; she remembers. About 10 s. It is funny, and it teaches "moths go to light" before he needs it.
4. **The real level**, by ENG-W6MUD's `PATTERN.md` (branch `t-eng-w6mud`, points 1 to 17), as one commit on main. In it: LEVEL_85, the stage row, the third star (all four petals), the sky, first loads, `directLevel85.test.ts`, a hand for the whole level on the bare engine (ENG-LIGHT waits for its name and hash), the zones row, help voice, the net line moved from 8-8.

## Rules made today
- **Nothing ignores his thumb** (the lead). At a light: pushed toward the ledge he is over, from anywhere on her way up; pushed back he goes back to his bank; no thumb: over, or back, as she was going. On her way down he still falls. **Price:** with the thumb on the ledge 28 to 29 of 40 let-go moments (every ten degrees of her round) bring him over at the first two lamps and jars, before 15 to 18. The lights are much easier now. If they are too easy, this is the one number: `RISING.wild` in `mothLightPiece.ts`; at 1.05 it was 16 to 19 of 40, and READ-1's own case (about 65 to 75 degrees, read off the film) was cured as well.
- **A second flick does nothing** within 0.75 s of the flick that brought him there, on Easy 1.15 s (`secondFlick.ts`), but over a lit flower and right before the far ledge it counts (the lead: yes).
- **Upright at the five flowers** he is 40 px and more (was 17). Price: before he leaps only the first flower is in the picture; the others come as he flies.

## Known and not cured
- "CHECKPOINT!" can stand across her face on the walk and at the lamps.
- Sideways he is 31 px tall for a moment at the flower stairs, 35 at the lights.
- The root wall of World 8 begins 14 px further in (`protoArt.ts`, BARE_WALL): looked at in 8-5 only.

## Not run
drawcheck and the other perf gates, gen2 tests, a real phone, sound. `roadmapcheck` and `timecheck` cannot run in this shallow clone.

## How to play it
`python3 tools/testlink/build.py --toy w85p`, then `node tools/testlink/mothplay.mjs <dir> --paint --way whole [--wide] [--easy] [--petals] [--finds] [--twice] [--seed n]`. It prints how tall he is in every part. Proofs: `painted/`.
