# 1-2 played whole on the built page of 0.10.25 (9cb9895cc), REL-52, 12-25
`tools/testlink/build.py`, then the lead's `botTape.ts 1-2 normal adult 1 tape-1-2-normal-0.json` and `tapeplay.mjs 1-2 normal 0 up|side`; the same with `easy`, upright.
Which layout goes with which tape: the page's `?layout=N` builds variant N + 1, and botTape's last number IS the variant. So a tape made with 1 is played at layout 0, one made with 3 at layout 2; any other pair lays out another roll than the tape's.
Door 3 of 3, 123.1 s, 123.1 s, 126.6 s; no heart, no life, no page error, drift 0 px. The thumbs go to the page's own controls frame by frame; no finger on glass.
`tapeplay.mjs 1-2 normal 1` without a tape fails: the finish probe finds no way through 1-2 (layout 1). That is the probe's limit, not the level's: the test players reach the door on layouts 0, 1 and 2.
