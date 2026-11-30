# ENG-W3LOOK-c REPORT (t-eng-w3look-c; from t-eng-w3look-b 6c5637857 by hash; R-165.634 item 5, the glowworm sky)

**EXACT NEXT STEP** (stamped Mon 11/30 11:55 AM ET by `TZ=America/New_York date`): the sky WORKS and the lead judged the moment
(message: "the moment WORKS"); polish pass 1 of the lead's three ((2) the lights, (1) the veil, (3) the sideways clamp) is in at this
head and its stills are NOT yet judged. Next box, on t-eng-w3look-c at this head:
(a) send '@parent' the before/after pair: before = stills/ at 805108cb0, after = stills/ at this head (c-pulled-2s upright + sideways).
    Own judgment of the after, still rough: (i) the woken cave still reads well lit, mostly from the 160 woken glowworms' own holes
    (r 190 each), not the sky's lift (now 0.45); the lead's "lifts about half" may need the glowworm holes under a woken sky dimmed too, or
    the sky's hole grid dropped below the roof band; (ii) in the lip's own view the stars are the STRAYS: v^3 gathers them at the box's top
    (760 px over the lip), mostly just above the upright view; consider the box's top at about lip - 520 so the roof band sits in the
    pulled-out view; (iii) sideways the clamp leaves almost no pull (zoom 0.763 -> 0.743: the sideways view is already 1199 of the
    tower's 1232 px): the lead asked for the clamp; say so and offer a vertical-only pull sideways (the view's height grows, width clamped)
    if the lead wants the pull to read sideways.
(b) then drawcheck both ways on 3-1 with the sky awake: drawcheck reads the LAID stage, so it needs the lip named by the kit (K1, the
    lead's ruling: every S brick names its lip; not this lane) or a scratch tree whose kit adds skyLip to w3-31-sig-lip-fall's piece c
    and DARK_SKY_PROPS to 3-1's props (w3.ts:668), on the scratch tree only.
(c) EVERY GATE ONCE on the final head (items 2 + 5): suite 3 shards, the CI tool line, tierBots, the lock vs 0060fbd26 (expected: no move;
    the 3-1 kit does not list DARK_SKY_PROPS, so no roll can see it; PROVE it), clipcheck ALONE, the 16 ciTests.known files on both trees.
    FREEZE -> '@parent'; land on 'your turn' after box a's f2df5541 (merge it by hash).

## Item 5: the glowworm sky (engine piece, no stage id)
| Part | Where | Test (planted) |
|---|---|---|
| a sky as data: a glow dark's `sky` (its lip and its box) | zones.ts Zone.sky; glowSky.ts GlowSky | - |
| wakes ALL at once on a stop of GLOW_STILL ON the lip, never before, never off it; every sleeping glowworm in that dark at the same moment | glowSky.ts skyWake (pure fold), engine.ts stepGlowworms | glowSky.test.ts 'wakes ALL at once' (plant: lip check off -> red) |
| camera pulls out (0.7x, eased 1.4 s in, 2.6 s held, 1.6 s home) and comes home; never wider than the sky's box | glowSky.ts skyZoom/skyPull; engine.ts skyZ in applyZoom (:1357), clamp in stepGlowworms | glowSky.test.ts 'pulls out ... home again' (largest step per frame bounded) |
| thousands of lights, ONE drawImage a frame (baked once per sky, cropped to the view), slow whole-layer breathe | glowSkyArt.ts drawGlowSky/bake; engine.ts back pass | glowSky.test.ts 'thousands ... seeded ... bloom ramps' |
| the dark lifts over the sky (a bounded grid of wide soft holes, a dozen at most on screen) | glowSky.ts skyHoles; engine.ts veil pass | - (drawcheck NOT RUN: step (b)) |
| a brick names its lip: skyLip(piece) socket + DARK_SKY_PROPS (a kit lists it itself: no other kit's roll moves); kept across a union re-lay | gen2/dark.ts skyLip/skyLipAt/skyOn | darkSky.test.ts 4 tests (plant: layGlow's skyOn off -> 'lip first' + 'union' red) |

**Counts (pasted):** glowSky.test.ts + darkSky.test.ts `# tests 8 # pass 8 # fail 0` (both on 86a165e60 and at this head);
plants: `skyStop` off -> `# pass 3 # fail 1` (not ok 2 'wakes ALL at once'); skyOn off -> `# pass 2 # fail 2` (not ok 3, 4).
zones.test.ts + gen2/dark.test.ts + darkHarness.test.ts + darkBots.test.ts (the files importing zones.ts/dark.ts' dark): `# tests 84 # pass 84 # fail 0` (at 805108cb0).
tsc exit 0 (this head). generalitycheck: `68 engine files (227 exempt under the engine folders), 26 literals, 26 known PASS`.
Real page probe (sky.mjs, seed 16847 Normal): asleep 160 -> 0 at the stop (t 3.23), `woke 160`; zoom upright 0.936 -> 0.655 -> 0.936;
sideways (after the clamp) 0.763 -> 0.743 -> 0.763.

## Gates
NOT RUN beyond the above: suite 3 shards, CI tool line, tierBots, lock vs 0060fbd26, drawcheck (the sky awake), clipcheck, the 16
ciTests.known files, buildcheck. Step (b)/(c) above.

## Polish check (stills/, upright 412x915 and sideways 915x412 at 2x; the lip set by hand: sky.mjs, the kit does not name it yet)
- a-lip-before: dark grotto, only the sleeping glints and his own glow: PASS (the reveal is the reward).
- c-pulled-2s (after pass 1): the whole grotto woken at once, the camera out, bigger brighter glowworm stars with soft halos: the moment
  reads. ROUGH, named in the next step: (i) still well lit, (ii) the roof band sits mostly above the lip's view, (iii) sideways barely pulls.
- e-home-7s: back at 0.936 / 0.763, him centred: PASS.
- Never hides him or the way down: in every still he is in view and the shelves below are lit: PASS.

## Learned
- applyZoom runs only when a factor changes (the engine's own pattern, `if (x !== was) this.applyZoom()`); a new zoom factor that is
  only multiplied into :1357 never reaches the view. The real-page probe (zoom read back per shot) caught it; the pure test could not.
- A clamp to the box's width cancels a sideways pull on a 1232 px tower: on a narrow stage the pull has to be vertical-only sideways.

Lessons applied: D59/D168 (dark/zones importers run whole), D151 (no roll pin touched: no kit lists the prop), D170 (the shipped lock
still to prove: step (c)), CI #93 (every claim with its counts line).
