# READ-2: the thumb down, on the LIVE game

Main 4b212821e6 (0.10.29), Normal, upright (the rope sideways too). Monday 12/28, 2:44 PM ET. Report only, no cures.

**The live game has the same fault as 9-4, because it is the same touch code (the file is identical).** On the ground, on a rope, hanging from a branch and in the air, a quick pull on the right half does nothing, a 40 px pull does nothing with either thumb, and a second thumb needs more than 60 px while the first steers. Only on a vine does every pull work.

## How it was measured
- Real touches on the live game's own page (its development build, same code). A helper drew ten kinds of pull, 3 times each per place, and wrote down when he answered. He was set down at each place by script.
- "Never" means: the thumb went down and up, and he did nothing at all.
- "Right" is a thumb on the right half alone, "left" one on the left half. px are the page's own; 40 px is roughly 6 to 7 mm.
- A machine draws straight, even strokes. It says what the game answers, not how it feels in a hand.
- I went through all 90 levels only by which pieces they lay (plays/census-by-pieces.txt), and took one level per kind, not two or three: the time went into finding places that truly need a pull down.

## Worst first
| Move | Level | What a lost pull costs | Pulls that got no answer | When it answers |
|---|---|---|---|---|
| **1. Duck under the club, riding the head** | 7-4 (seven floors have a club) | He is knocked off the head, no heart; he has to get up again | See below: **7 of 20 pressed in time were still hits** | see below |
| **2. Let go of a branch, down through the gap** | 8-7 | He hangs on, nothing happens | **15 of 30** | 0.09 to 0.29 s |
| **3. Let go of a rope** | 3-5 (31 ropes); also 3-2, 3-7, 4-4 | He hangs on, nothing happens | **15 of 30**, sideways the same | 0.07 to 0.31 s |
| **4. Duck on the ground** | tried in 1-7 | Whatever a duck is for there | **15 of 30** | 0.05 to 0.26 s |
| **5. Dive in the air** | tried in 1-7 | He falls on without diving; I found no live level that needs it | **15 of 30** | 0.03 to 0.26 s |
| **6. Creep under a cloth** | 5-6 | He stands before the cloth | **9 of 30** | 0.05 to 0.27 s |
| 7. Slide down a vine | 1-4 (68 vines) | | **0 of 30** | 0.02 to 0.12 s, one after 0.66 s |

## Which pulls are lost (rows 2 to 5, the same in all four)
| Pull | Answer |
|---|---|
| Right, 46 or 60 px in 0.12 s, lifted at once | **never** |
| Right, 40 px, held 0.4 s | **never** |
| Left, 40 px, held 0.2 s | **never** |
| Second thumb 60 px while the first steers, held 0.3 s | **never** |
| Right, 60 px in 0.12 s, held 0.2 s | mostly after about 0.25 s |
| Left, 60 px, lifted at once | after about 0.1 s. A rope or a branch lets go, that is enough. **On the ground he is down for only 0.03 to 0.07 s** |
| Left, 60 px, held | after about 0.1 s |
| Second thumb 90 px | after about 0.1 s |
| Clean, 90 px in 0.05 s | after about 0.05 s |

At the cloth and on the head he ducks at a shorter pull: there 40 px works with both thumbs. The quick right pull and the second thumb at 60 px are lost there too.

## 7-4 in numbers (still 01)
Third club, thumb down about 0.3 s before it:
- **Still knocked off:** right 60 px and 46 px lifted at once, left 60 px lifted at once (he is up again before the club is there), and second thumb 60 px (3 of 4 tries).
- **Fine:** every pull that was held 0.2 s or longer, except that second thumb.
- Pressed 0.5 s before, nearly every pull was a hit, but mostly because the thumb had left the glass again before the club came. I do not count that against the game.
- The first club he ever meets he ducks by himself, says the code; I did not play that one.

## Not measured
- **The bosses.** Ducking makes him lower in the fights, and 4-10 tells him to slide down before the feathers and the screech. They read the same duck as row 4, so I expect the same losses, but I did not play them.
- World 6's water, 8-6 and 8-9. World 5's butler over a tray rail is in no live level I found.
- How often this happens to real players. That is in no table of mine.

## Seen on the way, not looked for
**1-7's eagle.** A long, clean duck in the open did not save him from her: 2 of 2 tries cost a heart. Standing in the bush she did not touch him, with or without a duck (one try each). The game's word list still has a line that a low duck slips under a dive; I did not check whether a player still gets to read it.

All tables are in plays/tables.txt.
