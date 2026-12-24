# 6-8's paper bird, folded (ART-W6, 12-23; the lead's yes 10:15 PM)

**Look first:** `in-6-8.jpg` (bare paper, painted ground), `breath-and-flight.jpg`, `sideways.jpg`, `poses.jpg`.

**Take it:** `git am paper-bird.patch`: ONE commit made on `9cbaa5b56` (paperHeron.ts and its picture new, strokeBirds.ts's drawing, the catalog row and the inventory). Only the drawing changed: floor, back line, breath and flight are the old numbers.
The ink stroke it stands on dries away in 0.9 s as it flies (the lead's yes); put back, it is there again.

Made by `bird.py` (`bash pack.sh <a folder>`), $0, no painter. Ten parts, each cut once into its own small canvas.
Checked on 9cbaa5b56: tsc; stroke, directLevel68, art, stageBackdrops, stageClue and treeFold tests 72 of 72; artcheck, generalitycheck, knowncheck pass; 0 page errors upright and sideways. The draw check on 6-8 (birds in view, both ways up), the shipping build and chunkcheck: PASS. Not checked: a real phone.
