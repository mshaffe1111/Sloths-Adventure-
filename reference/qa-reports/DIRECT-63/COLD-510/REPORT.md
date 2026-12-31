# 5-10 read cold (DIRECT-63, Wed 12-30)

Build: t-eng-w6basket 05f4d98b80dc2d2dfd8c6436feb652c025f81138, the shipped build, Normal, from the map, phone sizes 390x844 and 844x390.
A save with 5-9 behind it and Dot's lessons learned. Played in turns with keys; not with a thumb, not on a real phone, no sound heard. Nothing read about her before both runs were over. Not tried: Easy, losing every heart.

| run | how | time on the card | hits |
|---|---|---|---|
| 1 upright | as well as I could | 1:29, three stars | 1 |
| 2 sideways | slowly, with mistakes, idle on purpose | 2:10 | 2 |

No page errors.

**It is a game, she is THE boss of World 5, and the ending is earned. May it go out: yes, once 1 is cured.**

1. `1-through-him-sideways.jpg`, `2-through-him-upright.jpg`: a cup goes THROUGH him while her leg still pushes it (four times in two runs). He stands in its way, and Dot says "Go where the cup is going!". In run 1 it cost a heart. It is meant (`teaCast.ts:41` `hers: 0.5`, line 82: nobody has it for the first half of its way), but the picture says something else.
2. `3-full-shelf-gone.jpg`: "A full shelf. I'd forgotten how that looks.", and then the five cups are gone from one frame to the next.
3. `4-bubble-jumps.jpg`: sideways her bubble jumps left, right, left within a second.
4. `5-dots-card-on-the-bench.jpg`: upright Dot's "Pokey. Sit." covers the table and half the bench.
5. "Not that one, darling. That one is taken." is heard only by who tries the tall chair. Who goes straight to the bench (run 2) hears "It's only a chair, darling." about nothing.
6. "Catch it! That's her best china!" comes just after the first catch, in both runs; it hides the shelf the cup flies to, and her "Oh, you caught it, darling." waits about 2.5 s behind it.
7. The first cup is already sliding when the sign goes: one sees it fall, not where it came from.

## Second look, Wed 12-30: t-eng-w6basket ef12ef96ebfbe8dc60735450ebbe36f86c99aea1

The shipped build, from the map. Upright Normal to the card, as well as I could: 2:08 (13 s of it in her chair on purpose), 0 hits, 30,000 points. Sideways Normal, careless on purpose, then a small script that follows the lit lace clumsily: four hearts gone by the end of round one, one life lost in round two, 5 of 11 the second time; stopped there. Easy sideways: half a minute, one caught, one let fall, the chair. No page error in any of the three. In turns with keys; no thumb, no real phone, no sound. NOT seen: round three sideways, round two on Easy.

**May she go out: yes, once 1 is cured. She is better in every point than this morning.**

Old points, all gone:
- a cup of hers is lifted over his head and set down behind him (`10-look2-over-his-head-good.jpg`, left); no cup went through him while it was hers.
- the lit lace is true: sideways he had the mug the moment his foot was on its inner rim; standing beside it he had not.
- "that one is taken": a tall red chair and a bench of bare wood; everybody hears it before the bench comes down.
- the way down: "Pull down! Drop through!" about 1 s after the pour, and Dot dives through the table twice.
- words: under the shelf upright, beside her sideways; they do not jump; the shelf is cleared cup by cup; "Pokey. Sit." stands over her (same picture, right).
- "So soon?" comes at once when he hops out, and not when the first chair lets him go.
- she is seen pouring the first cup; "Catch it!" comes before the first catch.

What is left, the weightiest first:
1. `6-look2-mug-through-his-face.jpg`: he stands on the FLOOR at the end of the lowest table; the mug slides through his head, stands 2 s beside his face, falls, and is not his. Twice in the sideways run (115.9 s and 180.0 s of the game; the first time he had it as it fell). Whoever steps over a table's end lands just there; I did, twice. Cause: `teaCast.ts:105`, on the ground he must stand on the cup's own table (`h.y <= TEA.tops[..] + 4`); the lowest is 48 px high, he is 89. Seen here it cost nothing, she saved it (two had broken in a row); otherwise it costs a heart.
2. `7-look2-dot-on-her-brow.jpg`: Dot hangs half clear in front of the Queen's brow while her card is up, about 5 s, sideways on Normal and on Easy; upright she flies across her eyes at the end of round three. `guardian.ts:261` `wants` keeps her CARD away, not her. I have not traced the place she takes in `DotGuide.tsx`.
3. `8-look2-cup-changes-in-his-paws.jpg`: the great mug (and the red cup) becomes a small white cup from one frame to the next when he has it. `teaCast.ts:330` draws the caught one without `kindOf(k)`.
4. `9-look2-easy-breaks-she-smiles.jpg`: on Easy the first cup missed by one who only stands breaks beside her smiling face, no word, and then "Do stay, darling." On Normal she saves that same cup. `teaCast.ts:151` `!this.easy`.
5. "Too comfy! Hop out!" is said once; he then sat another 34 s and nobody said it again.

The lead's question, does she ask enough of one in World 5: a child yes, a practised hand not quite. Round one forgave me 1.5 to 3 s of lateness. Two places made me hurry: the pair with the slow one poured first and the quick one under it (the 7th and 8th cup), and the three at the end. And whoever plays well never meets her chair: none came to me upright until I stood still on purpose, though it is the joke of the level.
**One more demand, there: once in round two, about the 5th cup, the chair comes for one who waits RIGHTLY for the slow cup.** Hop out, be back before it is at the edge. Today `teaCast.ts:73` forbids it (`this.waits(h)` sets the count to 0). It needs no new picture and no new word, asks one hop at the right moment, and can cost one cup at most. Not tried, only thought: their toy must say whether a child has the time (the slow one is about 5 s on its way).

## Third look, Wed 12-30: t-eng-w6basket b65ed987372d7e5fa9a739d9e87c69d4884cf40b

**May she go out: yes.** Nothing below holds her back.

The shipped build, from the map. Upright Normal to the card, played by me: 1:41, 0 hits. Sideways Normal to "Another cup?": the first catch with me standing still, then the small script that follows the lit lace (clumsy: one heart lost), round three standing still first, then I sat him down. Easy sideways 11 s of play: one caught, one let fall, the chair, off the table's end. After that a second play upright, careless on purpose, for the mug. No page errors. Keys in turns; no thumb, no real phone, no sound. I know the level by now, so this is not cold. NOT seen: rounds two and three on Easy, a lost life.

The one demand more, `11-look3-the-chair-asks.jpg` (the fifth cup of round two):
- FELT: yes. I stood rightly at the slow cup's end, and the chair came past the cup, straight at me. For the first time she wanted something of me while I did everything right.
- CLEAR: yes, without a word. I let it have me on purpose: "There.", she lifts the cup over my head, it goes on to the edge; I hop out towards the lace, catch it, "So soon?".
- FUN: yes, the best moment of the round, and the joke is in it now for one who plays well too. It cost me nothing although I sat for about 1.8 s. The script's hand only hopped away from the chair, and caught the cup as well.

Asked:
- The mug through heads: no more. `12-look3-from-the-floor-it-is-his.jpg`: standing on the floor beside the lowest table he has it as it comes to him, and it flies to the shelf as the great mug. The red ones stay red.
- Dot on her face or words: not while she speaks for the game, neither way up. Once she flies across it: 1 below.
- The first card: no jump. It fades in and slides about 30 px into its place within about 0.15 s (looked at every 1/30 s, sideways on Easy; every 0.1 s on Normal, both ways up), and then stands still.
- Easy: the first cup missed is saved by her now.

Left, small:
1. `13-look3-dot-across-her-face.jpg`: round three, for one who does not sit: Dot's own flight to the bench ("I'll go first.") goes over the Queen's lace and one eye, about 0.6 s. `teaCast.ts:294`: she comes from 160 px on the other side and 130 px up, so across the face. From her own side, or from below, it would not.
2. `14-look3-the-card-changes-sides.jpg`: sideways "That one is only wood." stands on the right, and after 2 s the same card goes and comes again on the left, just as "...Oh." begins on the right. Seen once, only for one who waited for Dot to sit first. I have not traced the cause.
