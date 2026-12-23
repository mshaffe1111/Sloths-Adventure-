# The tree that won't go to bed (8-8, in gray; ENG-W6LIGHTS; Mario Bros. on the 7800; the page is SCOUT-W7's, `w8-8-toy.txt`)

One great tree, one screen. Night animals who should be asleep stroll about on its boughs. He hops against the bough from under them, over they go, he runs up and rolls them into a hollow before they are up again. To play it: `python3 tools/testlink/build.py --toy night-tree` (two; three; all seven; Easy; sound).

**Nobody's thumb has played it.** Hands I wrote have. Whether it is fun for three minutes without a goal, only a thumb can say.

## The rules, as he meets them

- **From under it:** within 45 px of his head it goes over, legs up; up to 115 px off it starts and turns away. A tayra takes one bump. An ocelot takes two, and the first is never forgotten. A harpy hops, and only a bump while she is down counts.
- **On its back** 7 s (ocelot and harpy 6; Easy 10). For the last 1.8 s its legs are going. Then it is up, cross and quicker, 1.3 times, then 1.6, never more; on Easy never quicker.
- **He rolls it before him**, his feet on the bough. Into an open hollow: "z", and that hollow is SHUT, for them and for him, and so is the way through the tree behind it.
- **At a full one** it is up again at once. At plain bark it rolls back past him, so he can turn it round.
- **He meets one who is up:** both yawn, 0.9 s (Easy 0.6). Never a heart. From above he bounces off its back.
- **The log:** his head on it, and everybody with a floor under them goes over. So many times, then it splits.
- **All in bed:** one hollow is left, and it is his. Thumb off, and he sleeps too. In the toy it is then another night.

## Two rules that are mine, for a yes or a no

1. **Never a dead end.** Rolling only goes along or down. So where every hollow from her storey down is full, she runs up the bark at the end to the next storey, by herself after 4.5 s or at once when he rolls her there. Counted: all 36 ways to have one or two open, three animals, four storeys (432): she always comes to a storey with an open one.
2. **The lowest bough.** When nothing above is open she stays up there and paces for 4.5 s. Before, she was off its short end in 1.3 s and down at the foot, where nobody can bump her, half the time.

## The row

`nightTree: { x, w, floor, boughs: [{ up, x0, x1 }], log?, hollows: [{ up, end }], beasts: [{ kind, hollow, quick? }], every?, about? }` on a beat; `direct/nightTreeHarness.ts` TREES has three to copy. Refused in words: more than 3 boughs or 640 wide (he would be under 40 px), no gap of 100 on a storey, a bough that doesn't reach the tree's ends, no hollow at the foot, not one hollow each and one for him, a log over nothing.

The view holds the whole tree and never moves (`oneScreen`). He is **50 px** upright, **55** sideways, **40** on the lowest phone.

## Counted: hands that look 0.1, 0.3 and 0.5 s late, three minutes, three times over (`games.txt`)

| | a night takes | Normal | Easy | nobody to bump, at the longest |
|---|---|---|---|---|
| **two** animals, three hollows | 13 s, 63 at the longest; 0.5 s late 100 | the 0.5 s hand: **never** | all three | 2.7 s |
| **three**, four hollows | 19 s, 95 at the longest | all three | all three | 2.5 s |
| **all seven**, eight hollows | 46 to 112 s | the 0.5 s hand: **never** | the 0.5 s hand: **never** | **5.2 s** |

A hand that never looks, only hops, never ends a night on any of them.

## What is not right yet, worst first

1. **A slow hand on Normal can't do the ocelot.** With "three" (tayras only) it can. For a first show I would take **three**.
2. **All seven is under SCOUT-W7's 120 s** for a quick hand, and over their 4 s with nobody to bump (5.2 at the longest, a tenth to a quarter of the time). More animals about at once would mend both; not tried.
3. **The log is hardly used** by my hands with two and three. A thumb may think otherwise.
4. **SCOUT-W7's heart and shove** is a yawn here, by the law of World 8 as the lead wrote it. Their petal for each one in bed is not built.
5. All of it is gray stand-ins, sounds too.

**Checked:** 17 tests; 29 faults planted, all 29 caught; played on the real page both ways up and on the lowest phone, 60 s each; draw check passed; lock 204 of 204.
