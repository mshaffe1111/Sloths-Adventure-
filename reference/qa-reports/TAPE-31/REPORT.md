# TAPE-31: 3-1 played to the exit on the built page (Integration)

**Next step (lead):** look at the 12 door stills in `stills/` (`*-door-f*.jpg`). Then, before any test link that changes a listed down
tower, run: `node tools/testlink/tapeplay.mjs <stage> <normal|easy> <layout N> <up|side> <dist> <out>`. The dist is
`npx vite build -c tools/testlink/vite.testlink.config.ts --outDir <dist>`, the same build as `build.py`.
One thing to judge: on Normal, layout 0, sideways, Pokey is off screen on the door frame (see "Seen" below).

Clock: started 4:42 PM ET; report 5:09 PM ET (about 28 min of the 1 h 15 min budget). Base: ec50ae374. Its code equals 81463da0d
(`git diff 81463da0d ec50ae374 -- src tools` is empty). Branch: t-tape31.

## Result: 12 of 12 reached the door on the built page, all with 0 px drift (CHECKED by TAPE-31, by running the tool)

| Setting | ?layout= | List index, seed | Phone | Door | Frames, page / headless | Game s | Hearts lost | Lives lost | Max drift | Page errors |
|---|---|---|---|---|---|---|---|---|---|---|
| Normal | 0 | 1, seed 7 (stand-in) | upright 390x844 | REACHED | 2689 / 2689 | 89.6 | 0 | 0 | 0 px | 0 |
| Normal | 0 | 1, seed 7 (stand-in) | sideways 844x390 | REACHED | 2689 / 2689 | 89.6 | 0 | 0 | 0 px | 0 |
| Easy | 0 | 1, seed 7 (stand-in) | upright | REACHED | 2657 / 2657 | 88.6 | 0 | 0 | 0 px | 0 |
| Easy | 0 | 1, seed 7 (stand-in) | sideways | REACHED | 2657 / 2657 | 88.6 | 0 | 0 | 0 px | 0 |
| Normal | 68 | 69, seed 2 (fresh) | upright | REACHED | 2546 / 2546 | 84.9 | 0 | 0 | 0 px | 0 |
| Normal | 68 | 69, seed 2 (fresh) | sideways | REACHED | 2546 / 2546 | 84.9 | 0 | 0 | 0 px | 0 |
| Easy | 68 | 69, seed 2 (fresh) | upright | REACHED | 2771 / 2771 | 92.4 | 0 | 0 | 0 px | 0 |
| Easy | 68 | 69, seed 2 (fresh) | sideways | REACHED | 2771 / 2771 | 92.4 | 0 | 0 | 0 px | 0 |
| Normal | 1 | 2, seed 9 (drawcheck's) | upright | REACHED | 2545 / 2545 | 84.8 | 0 | 0 | 0 px | 0 |
| Normal | 1 | 2, seed 9 (drawcheck's) | sideways | REACHED | 2545 / 2545 | 84.8 | 0 | 0 | 0 px | 0 |
| Easy | 1 | 2, seed 9 (drawcheck's) | upright | REACHED | 2746 / 2746 | 91.5 | 0 | 0 | 0 px | 0 |
| Easy | 1 | 2, seed 9 (drawcheck's) | sideways | REACHED | 2746 / 2746 | 91.5 | 0 | 0 | 0 px | 0 |

Each run's JSON (page and headless tracks every 30 frames, stills) is in `runs/`, its console line in `runs/page-*.log`, and the six
tapes in `tapes/`. No run was retried to get a pass. One run was played twice: Normal, layout 0, sideways, only to add the
"1 s after the door" still, which the tool did not yet take. Both plays were identical (`runs/page-normal-0-side-rerun.log`).
Each run took about 3 minutes of real time.

## How it works
1. **Headless** (`tools/testlink/tapeTrack.ts`): the roll Play builds for `?layout=N` (variant N+1; `playSeedFor` picks the list's seed and
   its proven plan). The finish probe searches for the way (the climb down allowed), then plays it straight through from the spawn.
   Thumbs go through **the game's own InputEngine** (`RealPlay.useRealInput`), and the run records the tape (one Pad a frame) and the track. The tape is
   then replayed on a fresh engine. That replay's track is what the page is held to, and the replay must reach the door.
   `finishProbe.ts` gained two optional settings, `realInput` and `startT`. With neither set it runs exactly as before, as the seed list uses it.
2. **The page** (`tools/testlink/tapeplay.mjs`): the test-link build is served locally and opened at
   `?autostart=1&level=3-1&layout=N&lessons=off` on Playwright's fake clock. The game's own loop runs. Before each of the engine's
   update steps, the tape's next frame goes to the **page's own InputEngine** (`engine.input`) through
   `triggerTouchMove / triggerTouchUp / releaseTouchUp / triggerTouchClimb`. **Why this path:** these are the calls TouchController
   makes for a real thumb, and they are the same calls the headless run made, so both sides run the same input code. Key presses
   would go through a different path (`performance.now()` double-press timing). Applying the thumbs per update step means a frame
   the loop holds (a hitstop or a pause) uses no thumbs. The built page has no test hook, so the engine is found by reading React's
   own component tree. No game code was changed.
3. **The start is matched by the stage clock, not by moving Pokey.** Both runs start the tape at game time 2.0 s (`START_T`). The
   first page run started at game time 1.17 s and drifted 2.3 px from frame 1020 to 1200. The cause is the spore cloud: its strength
   follows the stage clock (`zones.ts` zoneEffect(…, gameTime)), and it slows him. With the clocks matched, drift is 0 on all 12 runs.

## Seen on the screens (judged by TAPE-31; the lead judges)
- **Normal, layout 0, sideways, the door frame** (`stills/3-1-normal-0-side-door-f02689.jpg`): Pokey is off screen. Only the door's
  glow and the cut-off line "The glowworms light the way out." show at the bottom right. His last move is a jump that drops about
  390 px onto the door's floor in 19 frames, and the sideways camera has not caught up yet. One game second later he is centred at
  the door, cheering (`stills/3-1-normal-0-side-after-door-1s.jpg`). The other 11 door frames show him at the door. This is a camera
  lag on a short, wide screen; whether it matters is the lead's call.
- At the door, "Touch the door!" still shows above him after he has reached it (`*-after-door-1s.jpg`). It is the stage's own line.
  I have not judged it.
- These are the probe's direct ways: 85 to 92 game seconds with no wandering. That is not a measure of how long a player takes (stage rule: 2 minutes or more).

## Checks
- `npx tsc --noEmit -p .`: EXIT 0. The root tsconfig excludes `tools/`, so I also type-checked the new files on their own. The only
  errors were missing Node type names (`node:fs`, `process`), the same as every file in tools/. No real errors.
- `npx tsx --test tools/testlink/tapeTrack.test.ts`: 4 pass, 0 fail (pad packing, layout to variant, track frames, drift). It is added to
  the tools test line in `.github/workflows/gates.yml`. `src/game/ciTests.test.ts`: 4 pass.
- `npx tsx --test tools/engine/finishProbe.test.ts`: 6 pass, **1 fail, and it already fails on the base**: "RED (the introduce): today's
  seed 7 on 3-1's kit before beat 2's stone floor..." (expected 1, actual 0). I ran it again with the base's own `finishProbe.ts`
  (ec50ae374): same failure. My change did not cause it and I did not fix it (not my lane). The test still expects the old seed 7
  to be refused. Since 81463da0d re-picked the list (version 781f2dd8, seed 7 as the stand-in), it no longer is. It goes to whoever
  owns 3-1's list (REL-W3 / the engine line).
- Not run: the full gate set. That is not this brief's job. The game code is unchanged, and the change to the probe is two optional
  settings that are off by default.
