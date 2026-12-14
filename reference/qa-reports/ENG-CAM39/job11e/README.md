# ENG-CAM39 job 11e: the page check of 3-9's painted pictures (fresh context, empty cache, every .webp held 5 s)

`firstframe39.mjs`, on vite dev, 390x844 and 844x390. Readings (JSON): at the first engine frame (under the title card), right after the
card's words leave the page, at x 320 (the parade's trigger) 0.7 s later, and at x 4700 near the mum. A w39 picture counts as here when
its download has ended (resource timing; asking `has39` would start it, so the probe never asks); the friends' pictures by
`friendsArtReady()` (reads only).

- FIX (`fix-*.json`): after the card, 0 of 11 w39 pictures missing and the friends' ready, both shapes; the same at x 320 and x 4700.
- PLANT 2 (`plant2-*.json`; `../logs/job11e-page-plant2-diff.txt`: the key out of 3-9's row and no warm at stage start): ALSO 0 missing
  after the card. friendsArt bakes the same w3-39 files and its parade and chimney warm them at stage start, and the title card (game
  time held at 0) outlasts a 5 s delay: this page check cannot tell the fix from the plant. The plant IS caught by stageSheets.test
  (`../logs/job11e-stageSheets-plant.txt`: 8/9, "3-9 roll 1 normal: w39", "3-9 roll 1 normal: friends").
- The stills are painted frames, nothing a stand-in: after the card, at x 320 (the crowd starts at x 2900 at 210 px/s: not yet in view)
  and at x 4700 (the mum at x 5650: not yet in view). They do NOT show the parade or the mum.
