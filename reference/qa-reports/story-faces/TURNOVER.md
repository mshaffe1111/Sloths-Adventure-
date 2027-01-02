# Turnover, ENG-W6BASKET, Fri 1-1, 8:05 PM ET
**0.10.36 goes out as 23a436a817718f0117bd6b6860258fa432db2855** (the lead). Stories: f91db5522671f607b1956ceef7de8fcc3b7fc773 plus ART-W6's mended pages. Nothing of mine is open in it.
**The next release starts when the lead calls, not before.** The whole list: FOR-THE-NEXT-RELEASE.md (ten points). The roadmap numbers come from the lead.

## The order the lead gave (8:05 PM)
1. **The grave talk and the grave run.**
   - Talk: on 39 pages whose cue is sorrow, dread, war, chase or hush somebody talks or listens beaming (glad-on-grave-pages.txt). The mood `talk` has only a smiling open mouth: POKEY_MOODS in src/game/heroStory.ts (talk_b), MEECA_MOODS in src/game/jennifurSprite.ts (glad).
   - ART-W6 has drawn the faces: t-art-w6 8e68817acaed93bd4c323174b97d626c1bc14fe5, reference/art/story-paws/pages-next/: pokey-grave.webp (562x446: grave_a x 2 y 2 w 278 h 442, grave_b x 282), meeca-grave.webp (630x454: grave_a x 2 y 2 w 312 h 450, grave_b x 316). m = 12, box and feet as `idle`. As pages of their own: pokey page 4, meeca page 3 (storyHdData_pokey.ts, storyHdData_meeca.ts, storyHd.ts).
   - My plan: a mood `gravetalk` for each (idle, grave_a, grave_b), chosen in ONE place from the page's cue when the page says `talk`, not by editing 39 lines. `happy` on a grave page (some of the 39) is a line by line choice, by eye.
   - New pages must be fetched: storyCast.ts reads framesOf, so the asking follows by itself; storyCast.test.ts and waitedForW*.test.ts say so or go red.
   - Run: run_0 to run_7 smile in The Chase (prologue 47, 48). Needs paintings from ART-W6; the lead has asked for them.
   - First page to look at: 10-10 before, page 5, "My folks went out in a storm when I was little."
2. **The check beside it**, so that the one proves the other: face-words.draft.ts. Run it: `npx tsx reference/qa-reports/story-faces/face-words.draft.ts list`. To make it a test: the table into src/game (test only), the words signed anew on the pages of 23a436a817 (the draft's words are those of the OLD faces, on purpose: it must go red on them), the page files' hashes written down, and red on a new hash until somebody has looked. It has to be red on 7cd17cae3d and green on the cure.
3. **A milder `worried`** for the ten light pages: point 10 of the list. By cue as well, in the same place as 1.
4. Then the rest: the mirrored number (1), idle_b (2), stand_wait (3), the knot (4), idle on grave pages (6), the narrow phones (8).

## Tools, all in this folder (they need the play of a tree, not its tests)
- faces.mjs <port> <out>: a still of every painting and mood (dev server: `npx vite --port N`).
- real.mjs <dist> <out> <WxH> <list.json> [scenes]: the BUILT game, page by page, at the second a painting shows; holds on with two thumbs in the ending. It reads scenes.json (id, world, title, from sceneList()) and rows from faces.mjs; the paths at its top are mine (/root/scr/w610): change them. At most two at once, or the clock runs late and it catches the neighbouring painting.
- walk.mjs, walksheet.py: the same on a dev page, exact to the moment.
- ../story-closeups/show.ts: how long and how big a painting is shown. ../6-10/edges/: who stands near a side edge, and the rule for narrow phones.

## What I learned tonight (for LESSONS, if the lead wants it)
- A list asks about what is on it. The smiling Meeca was not on the list; she was seen because every picture was looked at, not only the named ones.
- A repaint is compared with the old painting AND with its line. "Same pose, sharper" let a frown become a smile, for two months.
- A test that says "the picture is there, whole, in its place" says nothing about what it tells.
- When a wrong face is mended, look again at every page that shares it: real terror is too much for a watered fern.
