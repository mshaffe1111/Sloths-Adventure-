# 4-6 and 4-9's mist, the "before" on freeze 3 579a85d8c (the lead 8:17 PM; written 8:28 PM ET by `date`)
- castBots s1-12, both settings, every tier (wt43, nice 19): neither old stage passes for most bots on freeze 3 (4-6: 15 of 108 runs pass;
  4-9: 0 of 108, every bot stuck first at Dot's knot near x7400). So the after is read at the mist only: `tools/mistrescues.py` counts
  castBots' own "a still spot (mist)" stuck spots. 4-6: 71 of 108 runs stuck at a mist spot, 171 mist spots (87 rescued), 529 rescues in
  all. 4-9: 32 of 108 runs, 72 mist spots (59 rescued), 1,506 rescues in all. Per bot: `final/mistrescues-before-579a85d8c.txt`.
- Page play 4-6 adult normal upright (fresh save, stills each second over its 9 mist spans): SHRINE at 368.6 s, 0 lost, 1 hit, 16 page-bot
  rescues (the climb), 0 page / 0 console errors. He stands in two mist stands (x407 y2076; x1241 y2366) and reaches the top run (x896
  y1312): `stills/before-4-6-mist-upright-579a85d8c.jpg` (24 of 259 frames). Neither hint.4-6.mist, hint.4-6.mist2 nor the w4.mist line
  came up on the card in this play (the lines said are in `final/pagebot44-4-6-adult-normal-upright-579a85d8c.txt`).
- Page play 4-9 adult normal upright: ended stranded at x43158 (80 s). CORRECTED 8:33 PM ET: my first numbers came off the default layout,
  not the page's (`?layout=1` is variant 2, stageGenerator.ts rollLayoutVariant); on the page 4-9's mist stand is x31703-31903 on floor
  122 (y1791), its five hidden ledges up to y1359. The page bot's third rescue (t 57.7 s, x30450, "a thing to push") carried him past it.
  So the stand is NOT reached in a play.
- 4-9 PLACED, NOT PLAYED (the lead 8:28 PM: a look at the piece, before and after the same way; no other teleport): `PB_PLACE=31803,1791,5,40`
  stands him on the stand on the bot's first frame (realPlay's stand()), still for 5 s, then the bot plays on; the look ends 40 s after.
  Stills every 0.3 s over x31400-32700: `stills/pagebot44-4-9-adult-normal-upright-PLACED-mist-579a85d8c.jpg` (20 frames). Seen on freeze 3:
  thick mist as he lands; it settles while he stands (the ledges and the far rock show by m-0101..0129); the bot walks on to the end of
  the floor (x32034, past the stand's x1) and the mist comes straight back, a heavy veil over him and the ledges while he hops at the wall
  for 12 s (castBots' own words: "a still spot (mist), a 432 px wall ahead"); the bot never climbs the hidden ledges; rescued at 17 s.
  hint.4-9.mist did NOT come up (the petals card was up through the settle; then "Chimes! Wind's coming."). Also seen: the settled-off
  band's ends draw as hard vertical edges (frames m-0141..0193), pre-existing on old 4-9, named for the lead.
  The first PLACED look stood him at the default layout's spot (x25032 y2934), where the page has no floor: he fell into the pit.
  Kept as `*-PLACED-WRONGSPOT-*`, not a result.
- CARRIED (the lead 8:28 PM): old 4-9's knot stall near x7400 (every castBots bot stuck there first) is pre-existing, not this
  release's; nothing to fix here.
- 4-6's spans for the stills in its play also came off the default layout (2304-2868 and 312-1988 in x); the page's stands (spots43.ts,
  layout 1: 2608-3142, 2582-3115, 2555-3065, 1025-1520, 1719-2307, 371-751, 298-814, 754-1249, 756-1332) fall almost wholly inside what was
  filmed (x312-2868, a still each second): the frames show him at the stands x431 y2076 and x814 y1312, as spots43.ts now names them.
- Owned: (1) my spot reader used the default layout for the generated stages, so my first 4-9 numbers, and what I sent the lead at
  8:28 PM about where the rescue carried him, were wrong; corrected above and to the lead. spots43.ts now builds the page's layout.
  (2) A vite from the first PLACED look was left on port 5407 (plays44.sh killed npx, not its node child); the second look used it, at
  the same head in the same worktree; plays44.sh now ends its vite by port. (3) I started castBots and the page plays together; both checked out wt43 at once and castBots stopped on git's index lock (no lock
  left behind); restarted at once, nothing lost (`before-cast-RACE.txt` in scratch).
