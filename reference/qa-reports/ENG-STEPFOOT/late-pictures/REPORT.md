# Pictures that came in before his eyes: part A (ENG-STEPFOOT, Wed 12-30)

The lead's order: seven live levels ask for a picture only once play has begun; does a player see it, what is the cause, and a test over all levels.

## What was wrong
- **The lists did not know the whole level.** stageFiles.json was recorded till 2.5 s after he stands. What is first drawn further along (a bat, a post, a lily, the gorge's face) was on no list, so it was asked for as he looked at it. **17 levels:** 1-2, 1-5, 1-7, 2-1, 2-2, 2-3, 2-9, 3-4, 3-9, 4-3, 4-5, 4-6, 5-2, 7-2, 7-4, 8-2, 8-8. (8-3's jar was on its list already.)
- **Two first views missed something:** 1-4 (a pod's fall, burst and fluff) and 7-8 (the evening light on its stones).
- **The title card did not wait for what a piece asks for in its last step** (`settle`).
- **The test that should have seen it saw nothing.** waitedFor.ts set him down on every floor, but the view stood at the level's start: the test harness leaves the camera out. World 9's green meant little. Asked again with the camera on, it is green.

## What is done
- `tools/perf/wholeLevel.ts` walks every level whole (both settings, a rolled one in five layouts, 11 minutes) and writes what is missing into the last part of its list. The game fetches that part in his first seconds there. `recordfiles.mjs` calls it as its last step, so there is one recording for a release.
- 1-4 and 7-8 ask at once. 7-3 no longer asks for six World 6 sheets it never draws.
- Ten test files, one a world, ask EVERY level on both settings: the first view is in when the card goes; what comes later is on the list; no frame fails; and he is in the picture. About 70 s each.

## The title card, before and after
Good line, this machine, old and new in turns: 100 levels once, median change 0.0 s. The seven that stood out on one try, or that I changed, five times each (4 of them after the last cure): 7-3 2.68 to 2.71 s, 7-8 2.82 to 2.85, 4-10 3.01 to 2.97, 10-4 3.15 to 3.14, 3-9 2.51 to 2.45, 2-1 3.51 to 3.58, 1-9 2.71 to 2.74.

## Not done here
- **On a poor line** (1.6 Mbit/s, 300 ms, processor 4 times slower, first visit) the card gives up after about 36 s, and what is still on its way comes later: 7-8's stone sentry was a gray box for over 20 s. The files are known; their ORDER is wrong. That is part B.
- How long each of the 17 was missing on a poor line I worked out from its size (0.5 to 1 s), I did not film each.
- A file that is on the list is fetched ahead, but unpacked only as it is first drawn: a frame or two. Not measured on a phone.
- Not seen by the walk: what only comes when he does something the thumbs of its one minute did not do.
