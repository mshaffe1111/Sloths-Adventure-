# Turnover: W8-PITCH-2 (S-1, Thornbark's Hollow; the clip check), 12-31, 1:05 PM ET

- **0.10.32:** head 69fbfced414adccf4d256406b2069d8d7bcefa19 on release-0.10.20 (REL-52; nobody pushes there). All of mine that has the lead's yes is in it.
- **The lock of 0.10.32, with S-1:** `tools/engine/lockall-main-0.10.32.json` (1a70613df9 on t-w8-pitch-2), recorded on that head: 3296 builds of 103 levels. Against 0.10.30: 13 levels changed, S-1 new.
- **Clip check:** whole on 13bddd02fc, PASS; short looks on ff10a71fee and on the head (settings, About with What's New, talks), PASS. It needs a BUILD for its first address: on a dev server the About page has a builder's Play button, the check presses it, and the pop-ups after it are reported as not opened (12-31, my mistake).
- **S-1 played whole on ff10a71fee:** child Easy upright 2:13, 5 of 5; ordinary Normal sideways 1:49, 5 of 5; child Normal upright 2:18, 4 of 5.
- **For the release after:** e450cdf1fd on 4b188f305d, taken by the lead (satchel scene's "Close", 10-10's light made at the start, story tops, the lock of 0.10.32, 9-10's cold coal). The full set and the clip check have not run on it.
- **10-10's slow frames:** none; my measure was wrong, nothing changed (`reference/qa-reports/after-0.10.32/10-10-slow-frames.md`). Time whole frames, not the game's own code.
- **S-1 in the tests of every level (12-31, not yet taken):** a8c6f587261739774fdba87c1c2a605f7725da7c over e450cdf1fd, three commits: the tests (afe96a3e31), its floor asked for ahead (47edfb4630, the one line of game code), the lessons in `reference/methods/gates.md`: a frame is timed WHOLE, with the browser's own drawing; RealPlay's hand cannot be hurt until a test says so.
- **Still open:** `reference/S1-CHECKS.md`: the tests marked "next", and a list of files for S-1 · 7-10, 8-10 and 10-10 are in no draw check of CI; ENG-W6LEAF's ed48101f73 (t-eng-w6leaf) can play 10-10 whole (reported, not checked by me).
- **To look at S-1:** `npx vite`, then `window.__play('S-1')` in the page; its talks: `window.__story('S-1', 'boss_intro')` and `'boss_defeat'`; the finale: `window.__story('10-10', 'ending_story')`, `?storyAt=N` starts at its Nth picture.
