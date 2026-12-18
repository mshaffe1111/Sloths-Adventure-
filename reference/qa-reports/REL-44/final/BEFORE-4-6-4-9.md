# 4-6 and 4-9's mist, the "before" on freeze 3 579a85d8c (the lead 8:17 PM; written 8:28 PM ET by `date`)
- castBots s1-12, both settings, every tier (wt43, nice 19): neither old stage passes for most bots on freeze 3 (4-6: 15 of 108 runs pass;
  4-9: 0 of 108, every bot stuck first at Dot's knot near x7400). So the after is read at the mist only: `tools/mistrescues.py` counts
  castBots' own "a still spot (mist)" stuck spots. 4-6: 71 of 108 runs stuck at a mist spot, 171 mist spots (87 rescued), 529 rescues in
  all. 4-9: 32 of 108 runs, 72 mist spots (59 rescued), 1,506 rescues in all. Per bot: `final/mistrescues-before-579a85d8c.txt`.
- Page play 4-6 adult normal upright (fresh save, stills each second over its 9 mist spans): SHRINE at 368.6 s, 0 lost, 1 hit, 16 page-bot
  rescues (the climb), 0 page / 0 console errors. He stands in two mist stands (x407 y2076; x1241 y2366) and reaches the top run (x896
  y1312): `stills/before-4-6-mist-upright-579a85d8c.jpg` (24 of 259 frames). Neither hint.4-6.mist, hint.4-6.mist2 nor the w4.mist line
  came up on the card in this play (the lines said are in `final/pagebot44-4-6-adult-normal-upright-579a85d8c.txt`).
- Page play 4-9 adult normal upright: the page bot's first rescue (t 19.8 s, x295) put him at x25962, past the mist stand at x24932; it
  ended stranded at x43158 (80 s). 4-9's mist stand is NOT reached by the page bot: its page look is "not run" unless he is placed there.
- Owned: I started castBots and the page plays together; both checked out wt43 at once and castBots stopped on git's index lock (no lock
  left behind); restarted at once, nothing lost (`before-cast-RACE.txt` in scratch).
