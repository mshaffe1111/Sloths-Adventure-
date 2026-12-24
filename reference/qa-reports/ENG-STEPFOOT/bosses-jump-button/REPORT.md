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
- The complete test run: RUNNING as I write; result below.

**Know this:** as the view zooms in a fight, at 320 the floor may dip up to about 19 px into Kick for a moment. In a rough script that was 14 % of the time at the worst (6-10), 0 to 9 % on the others.
**Not checked:** the Queen's tea and other set scenes with the buttons on, 5-M (Meeca), Thornbark; a real hand; a real phone.
