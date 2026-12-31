# After World 9's end: 9-1's ground edge, 9-5's lump (ENG-W9HEAT, Wed 12-30, 5:35 PM ET)

Base 9ad51c7c10. On `t-eng-w7face`. Parts 1 and 2 are in ENG-W6MUD's join as 6ecca627be.

## 1. The ground at hot ground (2b6542f8d1; groundPaint.ts drawLip, lipEnd, layBare)
- **Was:** where hot ground begins, the strip was cut flat at the walking line, through whatever flower or blade of grass stood there. Mine, from 12-30: `line = y + 1`.
- **Is:** the strip goes on up to the edge as bare ground from its own picture, sloping down to it. No half flower; no cut blade where the gap has a clean place. At a bank's end in the open nothing stands out past the rock.
- **Proof:** every ground square along the banks painted by the old and the new code in one page, pixel by pixel. World 9: 380 places differ, none wider than 30 px, all at an edge. 1-1, 2-1, 3-1, 4-1, 5-1, 6-1, 7-1, 10-1: none. 9-8, 9-10, 8-1 have no ground of this kind.
- Left: a faint seam at 6x zoom; one flower in 9-1 (x about 12,000) with 1-2 px off its side, as before.
- Test: lipEnds.test.ts. Picture: 9-1-first-screen-before-after.webp

## 2. Nothing in 9-5 costs a heart unseen (flipStep.ts, flipPiece.ts, plateRoad.ts)
- **Before it hits it was in the picture already**, whole, off the hearts, the card and the menu leaf: every step it can leap from onto every step he can stand on, six walls and its road, both settings, 390x844, 844x390, 800x360. No change was needed there; now a test holds it.
- **Was, after it hit:** the wall began anew in the same instant, so in the scene of his last heart the lump was gone. **Is:** it sits on him and looks at him; he is thrown back to his first step and 1.3 s later the wall begins anew. That is what the free losses showed already. On the road it stays till he is back.
- **Was, while it hangs over him, sideways:** cut off by the picture's top or behind the progress card, walls 4 to 8. **Is:** it hangs 35 px lower (130 over his step), whole in the picture as that stands, and the card goes all but away for it (mustSee). First I had the picture make room for it: ENG-W5H asked whether it lurches, and it did (wall 8: 50 px down and 80 up in half a second). Now the view moves as it did before, measured frame by frame.
- **As hard as before:** 40 plays each, before and after: child 213 / 215 s (Easy 208 / 207), sure 151 / 151, finger 197 / 194; hearts lost half 1 / 1.
- **The lava too** (the lead: yes, 12-30): he lies on the lava that took him, his last heart as well, then he is thrown back to his first step; the wall begins anew after 0.6 s. On the roads he had sunk 52 px under it by then, out of sight: now he lies on it.
- Test: lumpSeen.test.ts. Picture: 9-5-the-lump-is-seen.webp

## 3. 9-8, five leftovers (level98.ts, behindHim.ts, pieces/behindHimPiece.ts)
- **Words:** "The knot first." on every storey. "Then the lantern" was untrue where a storey has none.
- **The seesaw:** it throws him no higher than the stone over that end lets him (`room`). From the right end he flew against the ledge.
- **"My stair", upright 52 s for a late hand:** not the look at the cloth. Played alone, upright and sideways are the same (8 s); on a busy machine the finger comes later upright, and the storey punished that. (a) The second flower hung 28 px from the vine's hole. (b) Each flower took two timed hops (124 px; one hop is 95). (c) He was caught through the open flower from below. Now: flowers at 276 and 366, 90 and 182 up; the storey 290 high; a step of 100 at the hole; petals keep him till he has landed. 24 tries, no screen, 0.23 s late, 9 of 10 through: 52 s before, 13 s now (child 75, 13). By touch, 0.1 to 0.2 s late: 7 to 9 s, both ways up.
- **Knots** at least 80 px from a hole (`KNOT_CLEAR`), or a step between (the seesaw's storey).
- **Petals:** at most six in 1245 px of height, what the tallest phone shows; it was ten. 26 in the tower, 39 before.
- **Seen on the way:** at 0.23 s late 9 of 10 through: "Under it" 87 s, "At a run" 80 and 56 (child, 12 tries). They stay (the lead, 12-30: World 9 may ask something).
- **The first seesaw, "It throws me"** (child 0.23 s late: 9 of 10 in 69 s, one of 36 never up). What that hand did again and again: thrown, it pushed right too late, missed the ledge by 20 px and fell back; or it stood on the end that was up, which was still sinking as the other was struck, and nothing threw him. Now the throw is 50 px higher (he may push right 0.75 s after it, before 0.65), and an end sinks under him in 3 steps, before 6 (BEHIND.tips, both seesaws). 36 tries each, 9 of 10 through, before and now: child 69, 41 s; late 62, 50; worst 120 (never), 52; 105, 75. "All of it": child 66, 56; late 56, 55, its worst 70, 80. All get through.
- **Thrown, sideways, he was over the picture's top edge:** 13 px of him before, 49 with the higher throw. Now the view goes up with him to where he turns. Picture: 9-8-thrown-sideways-before-after.webp
- **The view on that way** (the lead asked for a film, 12-30): my first cure started from 0 to 20 px in one step, then 22 to 39. Now it gains 8 a step on the step before (3 once he stands), 44 at the most, and runs out by itself: `follows`, THROWN in behindHimPiece.ts. The biggest change from one step to the next: 24 px in 16eee83ebc (as he lands), 20 in 51e15d6eb0, 9 now, both seesaws, onto the ledge and back down. Film, every drawn picture, the view's step over each: 9-8-throw-film-1.webp, -2.webp. In the real game, sideways, no card is over him: they hang left and right of him, his head at its highest (step 4) 96 px down: 9-8-thrown-with-the-cards.webp (steps 4 and 8, both seesaws)
- **Three cures after DIRECT-63's cold read** (COLD-98, bfce66eed7):
  - *The seesaw begins again with the room* (`lies`, behindHim.ts back()). It lay as he left it, its right end up, and the hop that was right threw nobody. It tips back also while he stands at the knot, where it stood still before. It was the weightiest of all for a slow thumb: the first seesaw at 0.23 s late, 36 tries, 9 of 10 through: child 41 s before, 20 now, worst 52, 29; late 50, 14, worst 75, 27. "All of it": child 56, 49, worst 71, 99 (one try); late 55, 41, worst 80, 67. Picture: 9-8-the-seesaw-begins-again.webp
  - *The last room's words:* "Keep pushing. It comes to you." They lie on nothing: neither what comes, nor the ring, nor Pokey (`guideDangers`; counted at every step while they stand, both ways up: 0). Picture: 9-8-the-words-clear.webp
  - *"It does what I did."* goes after 4 s, or once he is up on the block, 1.5 s at the least (THINKS). With a quick hand it stood 1.4 s sideways, 1.7 upright. For half a second of that it still lies on the spark as it runs under it: left so, a card that dodges a moving spark is worse.
- **A catch costs no heart** in 9-8, Normal too: three plays with 34, 32 and 32 catches, 5 of 5 hearts.
- Tests: behindHimPlay.test.ts (NOBODY IS THROWN AGAINST STONE; UP THROUGH AN OPEN FLOWER; THE FIRST SEESAW LETS A SLOW THUMB THROUGH; WHOLE IN THE PICTURE; THE ROOM BEGINS AGAIN; HIS THOUGHT GOES AGAIN), directLevel98.test.ts (knots, petals). Changed in old tests: the standing places in three of them, for the flowers and the step stand elsewhere; the fewest petals, 28 to 24.
- The hand (w98hand.mjs) gave up a flick after 6 steps; a finger 0.23 s late is felt after 7. It now waits as long as its finger takes.

## 4. World 9's column sides (openRock.ts rockSides, protoArt.ts hangsInColumns)
9-1 shows them on five rocks, 9-9 on two. 9-2 to 9-8 fetched the picture (14 KB) and never painted it. Now only the levels with such a rock ask for it; the seven lists in stageFiles.json are without it (recordfiles --check on the shipped build: the lists hold all that is asked for). Test: openRock.test.ts.

## Learned
A call that reached the engine's own line (`hush`) took nothing down on the page: my first test was green, the card stood on. The real page showed it. What is about a card is looked at on the page.
A cut that hides one fault makes the next: `y - 9`, `y - 2`, `y + 1` were three tries at where to cut. The cure was not to cut there at all.
"It happens only upright" was not about upright: it was the later finger. Play the two alone before looking for a cause in the picture.
