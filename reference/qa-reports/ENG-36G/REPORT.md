# ENG-36G — 3-6's last two drawn pieces: the glowworm grotto wall and the glowing mushroom trail

Start 1:56 PM ET, end 2:15 PM ET (from `date`): about 24 minutes against 45. Branch `t-eng-36g` from a8f7e6d27, every commit [skip ci].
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
