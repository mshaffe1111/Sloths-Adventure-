# The tree that won't go to bed (8-8, in gray; ENG-W6LIGHTS; Mario Bros. on the 7800; the page is SCOUT-W7's, `w8-8-toy.txt`)

**It rests here (12-23): World 8 waits till World 7 is half done (Matt, by the lead).** It is whole and stands clean.

One great tree, one screen. Night animals who should be asleep stroll about on its boughs. He hops against the bough from under them, over they go, he rolls them into a hollow before they are up again. To play it: `python3 tools/testlink/build.py --toy night-tree`: a small tree with two animals and then the great one with seven; or two, three, seven by themselves; Easy; sound.

**Nobody's thumb has played it.** Only hands I wrote. Whether it is fun for three minutes without a goal, only a thumb can say.

## The rules, as he meets them

- **From under it:** within 45 px of his head it goes over; up to 115 px off it starts and turns away. A tayra takes one bump. An ocelot takes two, and the first is never forgotten. A harpy hops: bump her while she is down, or bump where she is going to land.
- **On its back** 7 s (Easy 10), and a second longer each time: it is late. The clock stands still while it rolls or falls. Then it is up, cross and quicker, 1.3 times, then 1.6; that wears off, a step every 8 s. On Easy never quicker.
- **He rolls it before him** into an open hollow: "z", a petal hops out, and that hollow is SHUT, for them and for him, and so is the way through the tree behind it.
- **At a full one** it rolls back past him. On Normal it has 2 s left: he can still turn it round, if he is quick.
- **He meets one who is up:** both yawn, 0.9 s (Easy 0.6). Never a heart. From above he bounces off its back.
- **The log:** his head on it, and everybody with a floor under them goes over. So many times, then it splits.
- **All in bed:** the last hollow is his. Thumb off, and he sleeps too. From the small tree he wakes at the foot of the great one.
- **Never a dead end** (the lead's yes): where every hollow from her storey down is full, she runs up the bark. And on the lowest bough she paces 4.5 s before she goes down.
- **She tires:** 12 s on her feet and she sits down and yawns, 2.6 s or more. **The ocelot looks** 0.7 s over an edge before she steps down, and crumbs fall where she will land.

## The late hand (the lead: a child is the hand half a second late)

It could not end a night with the ocelot, nor all seven. What was wrong was mostly the tree, not the child: a lying one was flung across the tree when bumped beside the bark; a second bump threw her off the bough; two boughs were only 80 long. All mended.

Counted on 48 fresh starts each that I never tuned on, three hands (0.1, 0.3, 0.5 s late), both settings, 1,152 games, **every one ends** (`games.txt`):

| the longest of all | a hand that reads where she will be | a hand that only goes by what it sees |
|---|---|---|
| two animals | 58 s | 109 s |
| three | 43 s | 49 s |
| all seven | 114 s | 197 s |
| the small tree, then the great one | 107 s | 188 s |

Nobody to bump: 3.9 s at the longest. A hand that never looks never ends one.

## The row

`nightTree: { x, w, floor, boughs: [{ up, x0, x1 }], log?, hollows: [{ up, end }], beasts: [{ kind, hollow, quick? }], every?, about?, next? }` on a beat; `direct/nightTreeHarness.ts` TREES has four to copy. `next` is the tree he wakes in. Refused in words: more than 3 boughs or 640 wide (he would be under 40 px), no gap of 100 on a storey, a bough with a hollow under 150 long, a bough that doesn't reach the tree's ends, no hollow at the foot, not one hollow each and one for him, a log over nothing.

The view holds the whole tree and never moves (`oneScreen`). In the great tree he is **50 px** upright, **55** sideways, **40** on the lowest phone; in the small one 55, 73 and 54.

## Open, for when World 8 is planned

1. Matt's thumb.
2. All seven takes a quick hand about 45 s, not SCOUT-W7's 120. They would not force it.
3. All of it is gray stand-ins, sounds too.

**Checked:** 22 tests; 43 faults planted on a clean copy, all 43 caught; the real page on three phone shapes; draw check passed; lock 204 of 204.
