# 7-10: the Golem and his room, carved (ART-W6, Thu 12-24, 1:14 PM ET)

Pictures: `four-looks.jpg` (accepted by the lead, 1:15 PM, for Matt), `in-7-10-upright.jpg`, `in-7-10-sideways.jpg`, `rounds-*.jpg` (round one, the big wave, round two twice), `scenes-and-waves.jpg` (his four moods in the scenes, the wave both ways, the big one). $0, no painter.

**How to put it in** (t-direct-65 9bc10f538, after `../w7-heavy/climb.patch`): `golem.patch` (copyHandPiece.ts, golemPiece.ts, storyGiant.ts); `golemStone.ts` into `src/game/`; `golem.webp/.json`, `golem-room.webp/.json` into `src/assets/w7/`; the newest `hand-awake` and `hand-buried` from `../w7-paint/` (his sign is a spiral); catalog rows `w7#golem`, `w7#golem-room`. The gray stays only as what is drawn while a picture is not in yet.

**What it is**
- **One head for every look.** Sockets, a light or a lid in them, a pupil that moves, brows that go up, mouths laid on. `look()` in both pieces says what his face does: asleep (his mouth goes with his breath), at ease, surprised, his eyes along the road (round three), content with a smile that grows, laughing. No patch lies over an eye any more.
- His body, shoulders, the rune on his chest, the hollow and the packet; the wall behind him, the floor, the storey under it, slabs that crack, rubble, the low steps, round three's stairs, the plain stone, the green way up, the round stones with a spiral where he knocks, plain and lit, and the light that falls through a hole.
- **What hurts is painted**: the wave is the floor's own stones, broken up, with sharp bright edges, as high as it was. The big one that carries him along and hurts nobody is round and all dust.
- The scenes after 7-10 (storyGiant.ts) use the same head.

**Checked in a scratch copy:** types clean; 147 of 147 (copyHand, golemFight, golemSentence, golemHoles, greatHand, climbTop, litWord, storyFaces, the first twelve story and World 7 tests); draw check of 7-10 with the gray off PASS both ways up: 5.4 and 5.5 screens of 7.5, 241 and 251 stamps of 400; build and chunkcheck PASS.

**How I looked:** still pictures with the rounds set by a script, the round's inside not played. **Not done:** nobody has played it in paint; the packet as he lifts it, his hand with Pokey on it, the ring as it falls and the scenes in the real story player not looked at; Easy, a phone, the whole suite not run.

## The lead's three (12-24, 1:20 PM), done at 1:50 PM: `wave-that-hurts.jpg`
- The floor's warning before the wave is the floor's own now: it breaks open with a warm light in it and its chips jump (`golemShiver`). The crumbs beside a broken place are chips too (`golemCrumb`).
- The wave that hurts has the ember rim of everything that costs a heart (the red of `readable.ts`). The big one that only carries has none.
- His three sentries stand 20 px further in, whole both ways up.
Take `golem-room.webp`, `.json`, `golemStone.ts` and `golem.patch` anew, all four. 57 of 57 golem, hand and story tests, types clean. The draw check was not run again for these.
