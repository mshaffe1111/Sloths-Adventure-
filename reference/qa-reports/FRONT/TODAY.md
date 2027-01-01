# Today's opening, filmed 1-1 (base 358a72767b, 10 Mbit/s, processor /2)

Films: film-today-new-412x785.jpg, film-today-mid-412x785.jpg (time in ms over each frame). Also filmed: 390x664 and 844x390.

| # | What is seen | When (new player, 412x785) | Cause |
|---|---|---|---|
| 1 | White page | until 3.7 s | nothing is painted until index.html is read; 31 files are asked for at once and share the line |
| 2 | The log stands in the middle, 354 px wide, and grows from 343 as it comes | 5.0 to 5.7 s | index.html `.boot-logo` `scale(.96)`, and a flex box centred on the screen |
| 3 | TWO logs, two names | 12.0 to 12.4 s | `.boot-slab` at y 267 fades over .7 s while `.gx2-carve` already stands at y 62, 377 px wide: two drawings, two places, two sizes |
| 4 | The name is there, goes, and is carved again | 12.0 to 15.4 s | CarvedLogo.tsx starts from a bare log (`t0`), though the loading picture showed the name |
| 5 | Name, sloths and ground each fade in by themselves | 12.3 to 13.2 s | TitleScene.tsx `light` 1.3 s, `show` from .35 s on, CarvedLogo its own clock |
| 6 | Camera draws back: log and pair shrink as they appear | first 2.8 s | TitleScene.tsx `reveal` (zoom 1.28 to 1) |
| 7 | Corner, version, sign and four pictures pop in at once | 13.5 s | index.css `.gx2-arrive:not(.gx2-named)` hides them until the name is carved; no tap is taken before |
| 8 | The vines over the log appear late and end in the air | with hud-atlas.webp, after the log | CarvedLogo.tsx draws them from y -2 of its own canvas, which begins 62 px under the screen's edge; the HUD sheet is not waited for |
| 9 | A branch grows across the log's corner | 15.3 s | CarvedLogo.tsx `vineK`, after the carve |
| 10 | Version and two gold buttons lie on the log and the pair's feet | always | `.ttl-ver-up` stands in the same column as the sign, over the scene |
| 11 | The sky and ground change worlds every 13 s | always | TitleScene.tsx `hold` |
