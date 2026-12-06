# ENG-W3LOOK-d REPORT (t-eng-w3look-c, from 487f28a80; R-165.634 item 5, the glowworm sky's polish passes 2 and 3)

**EXACT NEXT STEP** (stamped Mon 11/30 12:23 PM ET by `TZ=America/New_York date`): pass 3's stills went to the lead at 1b1bbff4f
and are NOT yet judged. Open choices for the lead: (a) the cave sits at 0.61x, not the 0.5x asked; the footing floor is what holds it up;
(b) sideways, about 546 lights sit under the HUD's top band (the lead's (3) named upright only). Next box, on t-eng-w3look-c at the
judged head:
1. Apply the lead's ruling on (a) and (b), if any. Re-shoot with `npx tsx reference/qa-reports/ENG-W3LOOK-d/sky.mjs <out> normal`
   from a scratch worktree of this head merged with origin/t-kit-w3a (a406a4462), with a vite dev server on :5199. Do not copy the
   probe into the scratch tree by hand: an untracked copy blocks the merge, and the shots are then taken on the OLD code (this box hit
   it once and threw those shots out). Measure with `python3 reference/qa-reports/ENG-W3LOOK-d/lum.py
   reference/qa-reports/ENG-W3LOOK-c/stills <out>`. Shoot 1x as well (the lead asked; NOT done).
2. (done at the line: the plants for the HUD and descent asserts ran red, see Counts.)
3. The pre-freeze (D168): whole test files of every changed source and its importers vs the landing base. Changed sources:
   engine.ts, glowSky.ts, glowSkyArt.ts, zoneArt.ts (drawDarkness gained an optional `shade`). zoneArt's three test importers PASS
   (Counts). engine.ts's importers are the full suite: step 5.
4. Brief step 3: drawcheck both ways on 3-1 with the sky awake (scratch tree: skyLip on w3-31-sig-lip-fall's piece c and DARK_SKY_PROPS
   in 3-1's props, w3.ts:668). The new per-frame work: one soft-edge drawImage + one fillRect + up to 40 footing holes in the veil
   (objects pooled in engine.skyKeep); the fade gradient is made once per sky at bake time, never per frame.
5. Brief step 4: EVERY GATE ONCE on the final head (suite 3 shards, CI tool line, tierBots, lock vs 0060fbd26 with the --out/--check
   counts line, clipcheck alone, the 16 ciTests.known files on both trees). FREEZE -> '@parent'; land on 'your turn' after box a's
   f2df5541 (merge by hash).

## What changed (passes 2 and 3, the lead's rulings)
| Ruling | Where | Test (planted) |
|---|---|---|
| (ii) the stars are a ROOF: box top lip-410; 72% in a 240 px band (densest a little under the top, top 90 px faded in); the rest a sparser field down the shaft, thinning over 1100 px | glowSky.ts SKY.above/roof/gather/fall, skyStars; glowSkyArt.ts bake (FADE) | glowSky.test.ts 'the stars are a ROOF' (plants: gather off -> `upright (feet 0.35 down): 35% ... top third`, red; above 520 -> red); 'the long way down UNDER THE STARS' (plant: fall 150 -> `3 lights in its top third`, red) |
| (iii) sideways: no zoom; the camera LOOKS UP, eased by skyPull, feet >= 18% above the foot, never down, home again | glowSky.ts skyLook; engine.ts stepGlowworms (landscape: skyLookPull/skyLookAt), updateCamera (after focusY) | 'sideways the camera LOOKS UP' (plant: look off -> `it looks up (0 px)`, red) |
| (B) any input during the look (touch, or him no longer still) lets it go for that wake | glowSky.ts skyLetGo; engine.ts (input.state + still) | 'ANY input during the look' (plant: let-go off -> `54.0 px still looking up as he leaves the lip`, red) |
| (i) the woken cave dims evenly: one shade in the veil under the roof band (0.62), his hole re-cut; the sky's lift holes only over the band; every footing keeps its own light after the shade | glowSky.ts skyShade, skyHoles, skyFootings; zoneArt.ts drawDarkness `shade`; engine.ts dark pass | 'goes evenly back toward the dark' (no plant: the measure is the stills, lum.txt) |
| pass 2's 0.6x pools (skyPool) | REMOVED in pass 3 (blotches; footings at 0.053 = the asleep dark) | - |

**Counts (pasted, at 1b1bbff4f):** glowSky.test.ts + gen2/darkSky.test.ts `# tests 13 # pass 13 # fail 0`; tsc exit 0.
At the line (same code): plants: SKY.above back to 520 -> `not ok 5 - the stars are a ROOF` (`# pass 8 # fail 1`); fall back to 150 ->
`not ok 6 ... 700 px down, view 440x977: 3 lights in its top third`; restored `# tests 9 # pass 9 # fail 0`. zoneArt importers
(w4Stage44, stageSheets, gen2/w8Swing): `# tests 25 # pass 25 # fail 0`.

**Real page (stills/shots.json, seed 16847 Normal, the lip set by hand as in box c):**
- Held moment, upright: 601 lights on screen, 83.5% in the top third, 0 under the HUD, zoom 0.655. Sideways: 985 lights, 74.3% in the
  top third, about 546 under the HUD band, zoom 0.763 (no pull), looked up 52 px, feet 20.1% above the foot.
- Lower 2/3 luma (lum.txt), pass 1 -> 3: upright held 0.2074 -> 0.1272 (0.613x); sideways held 0.2755 -> 0.1698 (0.616x).
- Dimmest footing: at the hold, upright 0.096 / sideways 0.156; shelf 1, 0.118 / 0.183; shelf 3, 0.121 / 0.186. Asleep cave at a-lip:
  0.051. Pass 2 had 0.053 at the hold: the defect, fixed.
- Descent, lights on screen (top third), upright / sideways: shelf 1 162 (108) / 161 (83); shelf 3 66 (25) / 108 (39). Pass 2: 10 / 17.

## Gates
NOT RUN, because the box ran out: drawcheck, suite 3 shards, CI tool line, tierBots, lock vs 0060fbd26, clipcheck, buildcheck, the 16
ciTests.known files, generalitycheck. No claim is made for any of them (CI #93). Next step, items 3-5.

## Polish check (stills/, 412x915 and 915x412 @2x; 1x NOT shot)
- d-held upright: a roof of stars across the top, clear of the HUD. The cave below is even, every shelf readable, him lit. PASS.
- d-held sideways: the roof fills the upper half over the top ledges, the dark below is even, footings readable. ROUGH, named: stars
  under the hearts, the bar and the leaf (lead's call, (b)).
- Hard line at the roof's top (pass 3 first cut): FIXED with a 90 px fade baked into the layer; gone in d-held upright.
- Pass 2's circle edges: FIXED by the even shade (full-reach pools). None visible at 2x either way.
- g-shelf3 upright: a sparse field above him (25 in the top third). Footings readable. The lowest band of the view stays darkest, which
  is right for a grotto, but the field reads more as motes than as a sky down there. Named, not tuned.
- 0.61x, not 0.5x: named; the lead's call (a).

## Learned
- Dimming lights by shrinking the holes cuts the light from the route as well: footings lit only by overlaps fell to the asleep dark.
  An even shade over the lights plus a floor on the footings keeps each light's share and can be measured per footing.
- A star field densest exactly at its box edge draws a hard line on a phone. Fade the edge in when baking.
- On a scratch worktree, an untracked copy of a file the merge adds aborts the merge quietly (the `-q` hid it). Shots after that ran on
  the old code. Check `git log` for the merged hash before you shoot.

Lessons applied: CI #93 (every claim with its counts line, and NOT RUN named), D168 (pre-freeze named as owed, not claimed), D151 (no
roll pin touched: no kit lists DARK_SKY_PROPS, so the lock is expected not to move; unproven, step 5), D59/D170 (named for the gates box).
Turnover note (engine-core.md on the lead's branch): NOT rewritten in this box; the next box does it with the landing.
