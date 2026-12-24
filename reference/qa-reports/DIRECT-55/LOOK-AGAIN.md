# 5-5 looked at again (12-22, built page, adult Normal and child Easy, upright and sideways; stills in `stills/look-again/before`)

All four plays reached the door, 0 px drift, no heart lost. What the eye found, worst first:

| # | x | fault | whose |
|---|---|---|---|
| 1 | 650, 4350, 19123 | The golden orchid does not read: a gold flower the size of the painted ones behind it, dim on its post at dusk; Dot's words lie over it while he waits | the post's drawing (World 5 only) |
| 2 | 2150, 4840, 5840 and every pot | The steam is not seen in gold light, nor which way it carries: cream on cream, one thin curl; on dark ground its body has straight sides, like a box | the pot's drawing (World 5 only) |
| 3 | 15999 | The bare tree's upper trunk hangs in the air, sawn off, with nothing under it | level |
| 4 | 17693, 18388 | The crux is leapt blind upright: nothing of the landing in view; sideways the breaking bough is a small dark stick at the edge | level |
| 5 | 23088 | The door stands on a thin log over nothing | level |
| 6 | about 14700 | Thin upright lines in the sky as the light turns to dusk | backdrop, to be traced |
| 7 | every flag | The flag's glow is a ring with a dark hole in it | shared by all worlds: named to the lead |
| 8 | 4488 | He stands 12 s before the first breathing pot; Dot's words stay up the whole time | by design (the lead) for the wait |

## Cured (stills in `stills/look-again/after`: before over, or left of, after)
1. **Orchid**: as wide as Pokey is tall, deep gold with its own ink edge, amber light of its own, on a mossy stump; taken or asleep the stump is grey. By it, a
   pale orchid shows which way it would go. Dot's card keeps clear of every orchid in sight. (`w5DareLook.ts`, `pieces/darePiece.ts`: World 5 only)
2. **Steam**: white before a cool shade in the gold light, widening from the spout to its top, small leaves riding it at the lift's own speed. (`w5DareLook.ts`)
3. **Tree**: one trunk, its foot in the ground. 5. **Door**: on the ground, a step up. Both pinned in my test.
4. **Crux**: the breaking bough 150 px (was 90), three petals down each full leap, Dot flies to the bough and back. Upright the landing is still out of view from
   the lip. A first fall there costs 5 to 8 s till he leaps again (9 plays), and the bough is whole again (pinned).
6. **Line in the sky**: `scenery.ts` drawFitted. The far strip's copies overlap by a pixel; while the dusk comes in half there, that pixel was laid twice.
   Now, in World 5's passing light only, each copy ends where the next begins. Gone from every sideways still of both plays.
8. Easy: a heart just past every resting place. The last bough holds 1.9 s.

## Checked
- Built page, last build, tape plays: adult Normal and child Easy, upright and sideways, all four at the door, no heart lost. Opened: every
  sheet of the adult's two plays (from the last two or three builds), and about half of the child's (sideways 4 of 11, upright 5 of 9).
- castBots 1-12 touch, both settings: 108 of 108, one life lost (expert, one pit), before the flag and hearts moved a little (`logs/castbots-look-again-touch.txt`).
- Frame time by pairwalk against 4-3, middle frame: upright 1.02x, sideways 0.96x (bar 1.2). That was before the sky line's cure.
- drawcheck 5-5 on this head: PASS.
- My test 16 of 16, tsc clean.

## Left, worst first
0. Where the gold garden gives way to the dusk one (x about 6600), the dark under the near strip changes colour at an upright edge: `scenery.ts` drawFitted, the
   strip's foot (`stampSoft`): the strip above it comes in over a soft edge, its foot does not. ENG-LIGHT's. Still: `stills/look-again/left-dark-step-side.jpg`.
1. The mist under the leaf pads (x 10700) has a thin level line across it where he looks up from below, and shows as a dark haze over solid ground: `w5GapMist.ts`
   under a web (LOW), ENG-W5E's. Not traced. Still: `stills/look-again/left-mist-line-up.jpg`.
2. From the lip of the crux, upright, the landing is not in view.
3. easyMode.test is red on 5-9 (the flag at x 900), not mine.
4. The lock and the whole unit suite were not run on this head.
5. The flag's dark ring: REL-52's cure, not seen in this build.
