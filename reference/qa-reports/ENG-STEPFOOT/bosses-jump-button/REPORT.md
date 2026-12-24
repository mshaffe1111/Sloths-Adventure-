# The boss fights of Worlds 1 to 6 with the drawn Jump button, held upright (ENG-STEPFOOT, 12-23)

The lead's question: which have 7-10's fault, the buttons lying over the fight? Looked at only, nothing built. On 2f149bd3ca (World 7's tip with main 0.10.20 in it; if a boss is newer on another branch, that one was not seen). Pictures: `all-six.jpg` (top 390 x 844, bottom 320 x 568), `close.jpg`.

**All six have it, because all six put their floor at the same height. On a small phone it is bad, on a usual one slight.**

- **390 x 844:** his feet stand at about 650 px, Kick begins at 638. It covers his feet and the ground there, about 80 px wide. Punch and Jump lie on bare ground.
- **320 x 568:** his feet stand at about 413 px, Kick reaches from 362 to 441. Whoever stands there is hidden from head to foot, over a quarter of the width: Pokey, a snake's body, the eagle's strike, a heart. Punch and Jump lie on bare ground.

| Boss | 390: feet under a button | 320: feet under a button |
|---|---|---|
| 1-10 Venomfang | 0 % | 87 % |
| 2-10 Crocus Rex | 8 % | 16 % |
| 3-10 Shadow Prowler | 9 % | 20 % |
| 4-10 Sky Sovereign | 16 % | 54 % |
| 5-10 Tarantula Queen | 7 % | 16 % |
| 6-10 Marsh Reaver | 3 % | 15 % |

Share of 44 s in which a simple script ran up and down the arena floor. It does not fight, so read these as "it happens", not as how often it happens to a player. In 1-10 it stood under Kick most of the time; I did not look into why.

**What I would do (not built):** it is one cure for all, not six. With the drawn buttons on and the phone upright, the fight's floor is held above Kick: about 15 px higher at 390, about 55 px at 320. There is room over the fights. 7-10 could use the same.

**Not looked at:** sideways, the buttons on the left side, Easy, real play by a hand.

# The cure (3d66aa099e96931e4fc933d469dda4da3eed1f07, one commit straight on main ba83039a1; 8:52 PM)
For the release after 0.10.21, in no level's hash. Pictures: `before-after.jpg` (each boss: before, then after; top 390 x 844, bottom 320 x 568), `left-side-easy-and-worlds-7-to-10.jpg`.

**One place in the engine** (`overPad`, updateCamera): with the drawn buttons on and the phone upright, a fight's floor stands clear over Kick, on every size of phone. The sums are DIRECT-65's `padClear` (padControl.ts), so 7-10's new fight can use the same one. The view may hang past the level's foot for it; the painted ground runs on there in all ten arenas.

| | his feet before | after | Kick begins at |
|---|---|---|---|
| 390 x 844 | about 650 | 606 | 638; about 614 on a phone with a bar at its foot |
| 320 x 568 | about 413 | 354 | 362 |

At 390 it is 44 px and not the 15 I had proposed: phones with a bar at the foot have the buttons 24 px higher, and my stills don't.

**Checked**
- Before and after, 1-10 to 6-10, both sizes, 44 s each: his feet under a button up to 87 % of the time before, 0 % after.
- Buttons on the left, on Easy: 1-10 to 6-10 at 320 x 568. Worlds 7 to 10's bosses at both sizes. All 0 %.
- New test, 4 parts: ten bosses, five phone sizes, both settings; sideways the view is the same to the pixel; no snap as he comes, leaves, or puts the buttons away. Eight different dice, green.
- 535 tests of bosses, cameras, World 5 and menus green.
- Draw check on 1-10 and 4-10: 12 breaches, **the same 12 on main without the change.** They are old, and mine adds none.
- The complete test run: 898 of 1,069 files through, NOT complete. See "The complete test run" at the end.

**Know this:** as the view zooms in a fight, at 320 the floor may dip up to about 19 px into Kick for a moment. In a rough script that was 14 % of the time at the worst (6-10), 0 to 9 % on the others.
**Not checked:** the Queen's tea and other set scenes with the buttons on, 5-M (Meeca), Thornbark; a real hand; a real phone.

## The set scenes, 5-M and Thornbark (asked by the lead; 9:56 PM)
Picture: `set-scenes.jpg` (before over after: the Queen's tea and Thornbark at 390 x 844, eight more bosses at 320 x 568). Entrance, change of mood, end and victory of all ten bosses and Thornbark, before and after, looked at at 390 x 844 and 320 x 568.

- **Nothing is cut or lost.** The Queen's tea is the same scene, the floor a little higher; table, cups and name card are whole. On the small phone the fights are far clearer: his feet and half the boss used to stand behind the buttons.
- **Sideways nothing changed:** all eleven fights, 900 frames each from the entrance (and the tea) to the end, at 844 x 390 and 568 x 320: the view is the same to the last digit.
- **5-M: untouched.** No arena, so the cure does not act. 60 s of it upright and sideways, frame by frame the same. The script only gets to x 1,751 of it.
- **Still true:** as the view zooms right after an entrance the floor dips for a moment. At 390 only in 4-10: 10 of 362 frames, up to 19 px into Kick. At 320: 3 to 22 frames of about 320, up to 45 px. That is more than the 19 px I wrote above, which was measured inside the fight only.
- Thornbark's wall is drawn with different stones from one loading to the next. That is old, not this change.

**Not looked at:** a real phone, a real hand.

# The same for any room that asks: `host.clear()` (ce6d18abb5b606c1e406431ce77b8ba35aa0304e, straight on 3d66aa099e; 9:29 PM)
For 7-6's dug halls and last floor (ENG-W7DIG); one cure for both, as the lead wants. Joined with t-eng-w7face's 0e3d3762ef, ready to take: **80fcd74ee31c8c74dd6efb75f606ac5185d965ce**. Picture: `seven-six.jpg` (upright: two before, two after; sideways: before over after).

A piece says `host.clear()` each step it wants it, with or without a `frame` or a `focus`.
- **Upright:** the floor he is on, and the foot of what is framed, stand clear over Kick.
- **Sideways:** no height is lost. The view stands over to the buttons' side by half their strip, always the same, so it does not swing when he turns. He and a framed box are kept beside the buttons, whichever side the player has them on.
- It comes and goes in 0.8 s. Without the buttons, or when no piece asks, the view is the same to the pixel.

**Checked**
- 4 new tests on three sizes each way, both sides; 8 faults planted, all caught.
- 255 tests of cameras, bosses, the dug halls and 7-6 green on the joined tree.
- Seen in the real 7-6: upright the petal at the foot of the shaft lay under Punch and Jump, now it is over them. Sideways on the last floor he stood behind Punch, now he stands free.

**Know this:** sideways, a hall is wider than the screen, so its far end can still lie under the buttons until he goes there. Kept free is where HE is, and what is framed.
**Not checked:** the draw check; the palm lifting him; a real phone.

# The complete test run on 3d66aa099e (stopped 11:56 PM, Matt: "Lets stop at 12")
**NOT COMPLETE: 898 of 1,069 files through, 171 open.** Lists: `tests-through.txt`, `tests-open.txt`.

- **Red: none that is the code's.** `audioFocus` was red because my checkout lacked the android folder; with it, green. One "not ok" is marked TODO in the test itself (R-165.312).
- In the second half every file that mentions a boss, the camera, the arena or the drawn buttons went first: 118 of 118 green. Of the others that use the engine 204 of 205.
- Open: 155 files that use none of these, 15 of the level generator, and one that uses the engine (`w1Overhang`).
- The first half ran in one go, the second file by file, after my machine was restarted at about 10:48 PM.

**To finish** (in a full checkout of 3d66aa099e, the android folder included):
`npx tsx --test --test-concurrency=4 $(cat tests-open.txt)`
