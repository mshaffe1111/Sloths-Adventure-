# 5:42 PM, 12-24: PUT BACK WITH THE THUMB STILL DOWN: the live game has it too

Asked by the lead: yes or no, with a place; nothing changed. **YES.**

**On the real page, by touch** (`live.mjs`; tree 944b38d48, which holds 0.10.23): stood at a flag, one thumb held the way the level goes, nothing else.
| Level | Flag | Lives lost, game time | |
|---|---|---|---|
| 4-4 Normal | 3,130 | 7.3, 8.9, 10.5 s | three lives, game over |
| 4-4 Easy | 3,130 | 6.8, 8.4, 10.0 s | the same |
| 2-1 Normal | 24,358 | 5.0, 5.9, 7.0 s | the same |

**Every flag of the levels that go right or left, Worlds 1 to 7, layout 1, both settings** (`flags.mts`, the engine alone): 1,557 flags. At 62 a held thumb costs the next life within 3 s, the middle one at 1.6 s. They are in 2-1, 2-2, 2-4, 2-7, 2-8, 2-9, 3-8 and 4-4 (in 4-4 at 10 flags on each setting). At 287 more he is moved or loses a heart within 3 s: most of those are falls that cost only time, but I did not look at each, and some may be something else moving him. Levels that go up, down or stay were not tried.

**Why:** after a put-back the engine keeps his push from him for 0.35 s (engine.ts `inputGrace`), and then the same old push runs him on. A fresh input already ends that pause early (`graceMoves`); nothing makes an old one wait.
**A cure, if it is wanted (not made):** let the pause last as long as the push is the old one, as freshThumb.ts does. It touches every level and every bot, so it wants its own round.
