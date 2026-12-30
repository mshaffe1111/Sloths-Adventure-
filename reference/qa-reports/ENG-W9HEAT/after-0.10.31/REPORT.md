# After World 9's end: 9-1's ground edge, 9-5's lump (ENG-W9HEAT, Wed 12-30, 5:35 PM ET)

Base 9ad51c7c10. Two commits on `t-eng-w7face`.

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

## Learned
A cut that hides one fault makes the next: `y - 9`, `y - 2`, `y + 1` were three tries at where to cut. The cure was not to cut there at all.
