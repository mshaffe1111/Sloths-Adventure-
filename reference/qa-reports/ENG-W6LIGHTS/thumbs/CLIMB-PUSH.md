# A sideways push on a climb (READ-1's first find on 7-6)

Commit 607342368f233fb08e2fbe4c48eb94e09301a137, on top of aa0ab20bf (World 7's stack). Files: touchGestures.ts, padControl.ts, climbPush.test.ts.

**The fault.** On anything he climbs (vine, trunk, claw wall), a push to the side counted only from 40 px on, and only quick (0.3 px/ms). A plain 60 px slide, held, was thrown away. In the recordings, of 299 clear pushes on a climb (30 px and more across, level) 176 were not read, most of them one player's on a vine. The Pad wanted 40 px, however quick.

**Now** the way decides: 18 px in the tests, as on the ground (touch 16, Pad 14 is the line), twice as far across as up or down, from where the thumb last rested or its climb began or ended. It must go on for 80 ms (a climbing stroke often begins with a hook), and while he climbs the thumb must really be going (12 px in 150 ms).

| he holds | touch 390 | touch 844 | Pad 844 | before |
|---|---|---|---|---|
| the ground | 18 px | 18 | 18 | the same |
| a vine, a trunk | 18 | 18 | 18 | touch only quick 40, Pad 40 |
| two vines side by side | 18 | 18 | 18 | the same as a vine |
| a dug claw wall, under its roof | 18 | 18 | 18 | the same as a vine |
| a dug claw roof, a net, a liana by touch | 18 | 18 | 18 | the same as now (a liana on the Pad: 40) |

Slides of 60 ms to 1 s, held. Not read: 18 to 22 px crept over a whole second by touch on a vine or claw wall (that is a thumb at rest). A plain rope and the long claw root go by the claw roof's code (onRope); they were not driven by themselves. Ladders of stones are ground.

**Straight up or down still climbs**, on one vine and on two, touch and Pad: strokes 20 degrees over, strokes that begin with an 18 px hook, a thumb held up that creeps 20 px: none drops him, none hands him to the next vine.

**All 79403 recorded touches:** 258 read differently, 252 of them begun on a climb. No jump and no punch lost or gained. Clear pushes not read: 176, now 38 (short ones, off the glass before the 80 ms). Touches that would let go of a plain vine (0.35 s held): 35 before, 43 more now; I looked at the least level nine by hand, each pushes to the side first or after its climb.

**The real page, 7-6**, he set at x 13,368 y 3,466 (the hall not dug, so the picture is not a player's): 25, 60 and 110 px left, held 1.5 s, upright and sideways, touch and Pad: 12 of 12 take him along the roof to x 13,186.

**ENG-W7DIG's cure of the same fault** (engine.ts, input.onNet also on a dug wall; 2a3978a00, in d327cf06b) must come out: their two tests pass with this one alone; with both, a climb 20 degrees over under a roof slides him off along the roof (touch and Pad, all three ways), and the Pad's leap off the wall is gone.

The pages on this commit: two thumbs 56 of 56, Pad fingers 68 of 68.

Red without this and not from it: climbTop.test.ts, "a climb whose top carries a perch", on faa72c29f as well.
