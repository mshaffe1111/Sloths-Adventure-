# ENG-36G — 3-6's last two drawn pieces: the glowworm grotto wall and the glowing mushroom trail

Start 1:56 PM ET, end 2:15 PM ET (from `date`): 19 minutes against 45. Branch `t-eng-36g` from a8f7e6d27, every commit [skip ci].
Code head 197153ab1 (code and stills; this report and the still rename are on top). Cost: one Opus 5.5 session at high (get_session), no Hugging Face spend.

## The data shapes as built (both exactly the brief's)
- `direct/lay.ts` Beat.hollows row: **`back?: 'grotto'`** (absent = today's small wall). Carried onto `fernPiece.ts` Hollow
  (`back?: 'grotto'`, lay.ts fernRooms). Any other value is refused naming the beat ("no painted back wall 'cavern'").
- `direct/lay.ts` Dark row: **`mushrooms?: number[]`** (their x; each stands on that Dark row's floor). A mushroom on no floor is
  refused naming the beat.

## What changed (file:line at the head)
- `fernPiece.ts` Hollow.back; `MUSHROOM` {h 36, r 34, up 14}, `mushroomLight`, `mushroomFernFaults` (the lead's 2:00 PM rule).
- `direct/lay.ts`: Dark.mushrooms (each a zone light from `mushroomLight`, no id, like a pool; and `GeneratedStage.glowMushrooms`
  {x, y: floor}); hollows' `back` carried and checked; each mushroom checked on its floor and against every search fern.
- `stageGenerator.ts`: `glowMushrooms?` on GeneratedStage.
- `fernArt.ts`: pieces 'grotto' (src/assets/w3-36/grotto.webp, baked at 240 like hollow-small) and 'mushroom'
  (glow-mushrooms.webp, baked at 36 = 0.40 Pokey); `drawHollowBack` draws grotto for back 'grotto', the same stretch-to-box fit;
  `drawGlowMushrooms` (each on view: a small teal halo, then the picture, foot on the floor).
- `engine.ts`: one draw line beside drawHollowBack (behind him, under the veil), and warmFernArt also when only mushrooms are laid.
- Toy 3-88 (`direct/fernHarness.ts`): hollow A (the door hollow) `back: 'grotto'` (hollow B keeps the small wall: both show);
  `FERNS.mushrooms` [470, 532, 590, 652, 706] on the hall's dark floor, past the spawn glowworm's light, short of the wrong fern.
- Catalog: rows `w3-36#grotto` (2.70 Pokey, background) and `w3-36#glow-mushrooms` (0.40 Pokey) in CATALOG-MASTER.csv, emitted
  into src/game/art/inventory (cast.json, w3.json).

## Decisions
- The mushroom's light **never lights Pokey** (lead agreed 2:00 PM): r 34 centred 14 px over the floor, his middle (zones.ts LIT_MID
  50) is 36 px over it. A hunter never sees him by a trail.
- The lead's rule, stricter than asked: a mushroom is refused if its ring, at the farthest its soft hole drifts (10 px), reaches a
  search fern's heart **at all** (not just to FERN.litAt): any share of it, added to another dim light, could tip a glint. With
  these numbers a mushroom may stand no closer than about 35 px across from a fern.
- First stills had r 56 centred 8 px under the floor: the earth under the floor lit up in lumps. Re-tuned to r 34 / 14 up: the glow
  now hugs the mushrooms (stills below are the re-tuned ones).

## Proof
Every log under `reference/qa-reports/ENG-36G/logs/`; each names the head it ran on (first line).

| bar | counts line (copied from the log) | log |
|---|---|---|
| a. RED on base a8f7e6d27 (the three test files copied onto the base) | `# pass 0` / `# fail 4` (fernArt: "both backdrops baked", "the mushrooms baked"; fernPiece/fernLamp: "does not provide an export named 'MUSHROOM'") | red-on-base.txt |
| a. GREEN on the head (fernArt 2, fernPiece 11, fernLamp 3 among them) | `# tests 352` `# pass 352` `# fail 0` | tests-touched.txt |
| a. plant: drawHollowBack ignores `back` | `not ok 1 - a hollow laid back: grotto draws the glowworm grotto ...` `# fail 1` | plant-grotto-ignored.txt |
| a. plant: lay drops the mushrooms' lights | `upright: the mushroom at x 470 reads 0.10 (under 0.5)` and `a light at the mushroom at x 470` `# fail 2` | plant-no-mushroom-light.txt |
| a. plant: the mushroom picture not drawn | `not ok 2 - the glowing mushrooms: each drawn where laid ...` `# fail 1` | plant-no-mushroom-drawn.txt |
| a. plant: the lead's fern rule off | `not ok 10 - ENG-36G the lead's rule ...` `Missing expected exception.` `# fail 1` | plant-no-fern-rule.txt |
| a. plant: light raised to reach his middle | `not ok 11 - ENG-36G a mushroom's light never lights HIM ...` `# fail 1` | plant-light-on-him.txt |
| b. tsc | `EXIT 0` | tsc.txt |
| b. touched test files whole (fernPiece, fernArt, fernLamp, fernBots, dotLamp, dotLight*, directLevel32-35, every test that lays a direct level, art/*, ciTests) | `# tests 352` `# pass 352` `# fail 0` | tests-touched.txt |
| b. veil calls (no mushroom in its veils; zoneArt and lightField untouched) | `veil calls: 600 veils drawn, 19455 calls recorded, sha256 863029bd3c23ba94` | veilcalls.txt |
| b. a stage with no mushrooms keeps its dark's lights exactly (the toy laid without its trail) | fernPiece test 9 "its dark's lights are the rest, unchanged" (deepEqual) | tests-touched.txt |
| c. lock vs a8f7e6d27 (2 layouts x both settings; record on the base, check on the head) | `lock: wrote 408 builds of 102 stages` / `lock: 102/102 stages unchanged` | lock-record-a8f7e6d27.txt, lock.txt |
| c. drawcheck 3-88 and 3-89, both ways, alone | `played 4 of 4 asked (scenario x orientation)` `PASS (118 s ...)` | drawcheck.txt |
| c. artcheck | `PASS` | artcheck.txt |
| c. generality | `generality check: 97 engine files ... 26 literals, 26 known` `PASS` | generality.txt |
| d. stills | `PASS: 10 stills, normal`; at the dark shot `"mush":[0.89,0.89,0.97,0.89,0.86]`, `"lamp":false`, `"woke":0`, the ferns `0.1` | shoot.txt |

The trail on the real engine's veil (fernLamp test 3, both ways up, him at the cave mouth facing back, no lamp, his own glow left
out): every mushroom reads at or over FERN.litAt; the toy laid without its trail reads under 0.3 at the same five points.

## Stills (real game, toy 3-88, Normal, 2x; `reference/qa-reports/ENG-36G/stills/`, shot by `shoot36g.mjs`, log logs/shoot.txt)
- `g36-normal-{land,port}-1-trail-dark.jpg`: walking in before Dot's lamp, no glowworm woken: the five mushrooms glow teal on the
  dark floor ahead, each with a tight glow round it; the ferns beyond stay dark (0.10). Upright, the view (x 155-595) shows the
  first three; sideways all five. **Looks right.** (The first take, r 56 centred under the floor, lit the earth under the floor in
  lumps; re-tuned, see Decisions.)
- `-2-trail-near.jpg`: under Dot's lamp along the trail.
- `-3-door-found.jpg`: the door fern found and parting (the way into the grotto hollow; ENG-36F's piece, unchanged).
- `-4-grotto-leaving.jpg` (shot as "4-grotto-entering" in shoot.txt, renamed after I looked: its window matched on the way OUT, at
  x 1918): the grotto wall seen through the hollow's open far end as the cover comes back.
- `-5-grotto-inside.jpg`: inside, the cover gone: the glowworm grotto's roof of lights and its pool behind him.

**Rough, plainly:** the grotto is drawn with hollow-small's fit (the brief's), so (1) it is SQUASHED: a 1.75:1 painting stretched
into the toy room's 600 x 190 box (3.2:1); the roof lights read as flattened ovals; (2) its edges are HARD: a sharp-cornered
rectangle pasted into the cave, top, left and right, clearest sideways; (3) it is brighter than the dark round it (the small hollow is
"never fully dark" by design; the grotto is the same draw). hollow-small has the same three in its own room. Not changed: the fit is
fixed by the brief and the small wall is not my piece. My recommendation for the lead: one small packet on drawHollowBack for both
walls, a cover fit (keep the picture's shape, crop to the box) and a feathered edge baked once; or DIRECT-36 lays the grotto hollow
nearer 1.75:1 (e.g. 600 x 340), which fixes the squash with no code.

## Found, not mine
- The hollow back wall's hard rectangle and squash above (ENG-36F's fit, both walls).
- In the toy's dark hall a small rock arch scenery piece stands between the third and fourth mushroom (painted ground flora): harmless.

## Learned
- A zone light's ring decides two things at once: the veil's hole AND whether he is "lit" for hunters (zones.ts litRing, LIT_MID
  50). Size a new light against both: test litRing along it, not just the picture.
- Shoot "in the dark" by WALKING in with glowWake cleared and his middle (x + width/2) outside every lamp stretch: a pinned stop wakes
  the glowworms ahead, and the lamp turns on by his middle, not his x.

---

# Round 2: the back walls (the lead's ruling, 2:16 PM): start 2:17 PM, end 2:28 PM ET, against 30 min (to 2:46)
Code head **e6c3ca175**; 66d77ddc2 adds two boxes to the fit test (green on e6c3ca175 in a clean tree, log r2-plant-stretch.txt shows
that version catching the planted stretch). Branch t-eng-36g.

## What changed
- `fernArt.ts` WALL {keep 0.88, shade 0.46, feather 48, floorFeather 10}, `wallTiles` (pure), `wallBake` (once per room, up to 2x,
  never over 4096 px wide), `drawHollowBack` draws the room's bake. **Both walls** (small and grotto) go through it.
- **How it is anchored, and why:** the painting's FLOOR (its bottom edge, the foreground ground) sits on the room's floor, in every
  box. At least 88% of its height always shows (only the top 12%, bare rock above the first row of lights, may be cropped), so the
  glowworm ceiling and the floor line both show. A box the picture can cover while keeping that much (about 1.75:1 to 2:1) gets one
  copy, scaled to cover, centred, the overflow cropped. A wider box (every real hollow: the toy's 600x190 is 3.1:1, 3-6's 1700x300 is
  5.6:1) gets copies at that height across the room, MIRRORED from the middle out: the original in the middle, each neighbour its
  mirror, so every join meets itself and no seam shows. Cover-only would have cut the toy box to 55% of the height and 3-6's to 31%,
  so the ceiling would have been lost (the lead's own point 1). Nothing is stretched.
- Darkened once by 0.46 (it sits in the cave's light; the veil, Dot's lamp and the room's glowworms light it). All four sides
  feathered into what's behind (48 px; the floor edge 10 px, under the floor's own lip).
- Toy row **3-87, the wall hall** (`direct/fernHarness.ts` WALLS, registered in threadFixtureStage.ts TOYS 'walls'): dark, Dot's lamp,
  three curtain hollows each with an awake glowworm. A is 3-6's last hollow's box (1700 x 300, read from t-direct-36 level36.ts
  hollow3 x 33800-35500, top floor-300: it moved from the 28600-30300 in the brief), grotto. B is 600 x 190, grotto. C is 600 x 190,
  the small wall. The fern toy 3-88 is unchanged.
- The veil is untouched: the hash is unchanged, because the wall is drawn under the veil as before and no veil code moved.

## Proof (logs/, each names its head)
| bar | counts line | log |
|---|---|---|
| 5. shape test RED on 197153ab1 | `not ok 3 - ENG-36G round 2, a wall's fit ...` `# fail 1` (wallTiles is not a function) | r2-red-on-197153ab1.txt |
| 5. GREEN + planted stretch caught | on e6c3ca175 `# pass 3`; planted (the single copy takes the whole height): `740 x 384: a copy keeps the picture's shape (source 1.7500, drawn 1.9271)` `# fail 1` | r2-plant-stretch.txt |
| tsc | `EXIT 0` | r2-tsc.txt |
| touched files whole (every test that imports threadFixtureStage or lays a direct level, fern*, art, ciTests) | `# tests 371` `# pass 371` `# fail 0` | r2-tests-touched.txt |
| veil hash | `sha256 863029bd3c23ba94` (unchanged) | r2-veilcalls.txt |
| lock vs a8f7e6d27 | `lock: 102/102 stages unchanged` | r2-lock.txt |
| drawcheck 3-88 and 3-89 both ways, alone | `played 4 of 4 asked` `PASS (105 s ...)` | r2-drawcheck.txt |
| generality | `PASS` | r2-generality.txt |
| stills | `PASS: 6 stills` before and after | wallshoot-before.txt, wallshoot-after.txt |

## Brightness, before and after (luma 0-255, `wallmeasure.py`: strips 8-40 world px each side of an edge, middle half of the edge)
| still | wall mean | floor under it | lit floor beside | left step | right step | top step |
|---|---|---|---|---|---|---|
| port A 3-6 box grotto | 37 → **28** | 51 | out of view | n/v | n/v | -29 → -34 |
| port B toy box grotto | 43 → **32** | 50 | out of view | n/v | n/v | -25 → -35 |
| port C toy box small | 49 → **35** | 51 | out of view | n/v | n/v | -24 → -35 |
| land A 3-6 box grotto | 35 → **26** | 46 | out of view | n/v | n/v | +6 → +6 |
| land B toy box grotto | 48 → **34** | 60 | 39 | +1 → +0 | **+15 → +4** | -24 → -36 |
| land C toy box small | 56 → **40** | 61 | 40 | +1 → +0 | **+22 → +8** | -18 → -24 |
(step = inside minus outside; a negative top step is the room's rock roof above, lit by the lamp, brighter than the wall.) After: the
wall is never brighter than the lit floor (under it 46-61; beside it 39-40 against 34 and 40). The right edges, the only ones where
the wall stood brighter than its surround, dropped from +15/+22 to +4/+8, and those are now a 48 px fade, not a line. These means do
not measure an edge's hardness: the pictures do.

## Stills (`walls/`, before and after, 390x844 and 844x390 at 2x)
wall-{before,after}-{port,land}-{a-grotto-3-6box, b-grotto-toybox, c-small-toybox}.jpg. **Looked at, after:** no rectangle shows
upright or sideways. The grotto reads as the cave behind the wall, with its glowworm roof and pool in the right shape. In 3-6's
wide box the mirrored copies read as one long cave; sideways, the copy's mossy mound shows once to the right of the middle.
**Rough, plainly:** (1) Dot's "So dark. Follow the fireflies." card was up in the two 3-6-box stills and covers the floor under the
room (the shot's tap did not clear it; it is the toy's opening tip, not the wall). (2) In 3-6's box the 88% crop still loses the
painting's top row of lights. (3) The mirror is visible if you look for it in a wide box (the same rocks facing each other at a join);
I judge it acceptable at phone size, and it's your call.

## Learned (round 2)
- A painting fitted to a level's box needs a rule for ANY box, tested over a range of boxes: the brief's fixed box hid that every
  real hollow is 3:1 to 6:1, where cover-fit throws the ceiling away.
- A fit test must include a box in each branch of the fit; my first box list missed the single-copy branch, and the planted stretch
  passed until I added two.
