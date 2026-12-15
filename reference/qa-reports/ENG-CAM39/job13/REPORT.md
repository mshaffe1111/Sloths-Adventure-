# ENG-CAM39 job 13: the ledge lip's root gets its painted end-cap (World 4's lip; one rule for every lip)

Branch t-eng-cam41 from 12b's accepted head (7d16e1516, code fd96a953f). Code **da8ba1e4e**, catalog fix **ee29e6c51**. Started 5:15 PM ET,
report 5:50 PM ET (35 min of the 1 h budget). Brief: reference/handoffs/briefs-1214/eng-cam41-j13.txt.

## The rule (gorgeArt.ts lipRootCaps, decided from what the level lays; no new field, no level data)
A lip's root is HELD BY A FACE when one solid at it (within LIP_ROOT.across) covers the lip's whole depth and runs on at least half a cap
(97 px) past the end on the root's own side: rock the cap would only repeat. Not the painted gorge face: on 4-1 one face row covers the
whole world, so it would hold every root. Every other root gets the cap: centred on the end, its foot 70 under the lip's top (sizes.json),
194 x 190 world, mirrored with its lip; back-to-back roots share ONE cap. pieces/gorgePiece.ts draws the caps after the lips ('world'):
drawn art only (no solid, no walk surface, no hit box; the test checks the stage's platforms are unchanged). LIP_ROOT moved into
gorgeArt.ts (lay.ts re-exports it).
- 4-1 (scratch with t-direct-41 d724a7860, never pushed): **4 caps, one per joint, both settings**: x 2126 y 5548, 6448/3082, 7924/3082,
  18146/1348. Each pair's roots meet on a 60 px block level with the lip (30 px past the root).
- The claw toy 4-82: its roots sit in its rock mass (over the lip's depth, 168 and 186 px past): **no cap**; it draws as before.

## The asset and its row
src/assets/w4-41/lip-root.webp is the lead's file **byte for byte** (409 x 400 RGBA, 36,784 bytes): 2.11 px a world px against the lip's
2.0 (1476 / 738), over the catalog's 1.5x rule (291 x 285). Row w4-41#lip-root in CATALOG-MASTER.csv (made as ledge-lip's: decor near,
footing none, pokey_scale 2.13), status **ready**, file_kb 35.9; `catalog_master.py --emit`: w4.json gains that one row. The build ships it
(dist/assets/lip-root-*.webp, 36,784 B; named in the w4 chunk). My first commit's row said 6.6 KB: a misread listing, fixed in ee29e6c51.

## Counts
| check | result |
|---|---|
| lipRootCap.test + gorgeArt.test | **7/7**; on fd96a953f's code the new test cannot load (no LIP_CAP); PLANT (no caps) **1/3**; reverted |
| tsc / generality | EXIT 0 / PASS |
| touched vs fd96a953f (61 files: lay, gorgeArt, gorgePiece) | **555/555**, 0 fail, 0 todo, EXIT 0 |
| lock --layouts 16 vs the 764d498af record | **102/102 stages unchanged** |
| build + chunkcheck + artcheck | build EXIT 0; chunkcheck PASS (68 JS files, 22 at the start); artcheck PASS |
| clipcheck | PASS (83 known), EXIT 0 |
| drawcheck 4-1 both ways (scratch) | PASS (land 90 sites, port 72) |

## The stills (stills/, real page of 4-1, under each cap, 390x844 and 844x390): looked at
- Upright under cap 1 (upright-under-cap1): the knuckle sits on the shelf's joint, centred on its root, as sharp as the lip beside it; its
  rubble foot rests on the lip's top; no seam, no halo, no straight cut or dark block left. Caps 2-4 the same.
- ROUGH: the knuckle stands about 120 world px over the shelf (the lead's placement: foot 70 under the lip's top, 190 tall): it reads as a
  rock column standing on the ledge, and at each joint it hides almost all of the short (120 px) lip beside it.
- ROUGH, a risk to check: on the cut ledge (caps 2 and 3, y 3082) the knuckle stands on the root block's top (a solid, y 3088). If he
  can reach that top he walks through a rock that looks solid. Not seen in these stills (he stands under it).
- Sideways caps 2 and 3 sit above the view (the lip is at its top edge); caps 1 and 4 show whole.
- FOUND, not 13's but MINE (job 12b): sideways under shelter 1 at x 1996 Dot's card sits ON the roof for 3 s and more
  (sideways-cap1-card-on-roof-t3000; probe13.mjs: the roof keep-out is in her view [1916,5544,2096,5590]; the card 16..387 x 112..201,
  the roof 257..387 x 118..151). At x 2000 it goes bottom-right (456..827 x 288..377). placeBubble's re-place tries only a few spots and
  a 4 px change flips it: 12b's keep-out does not always win. Proposed 12c: when a card covers a keep-out, the re-place tries the safe
  area's corners too. Not done here.
- Sideways beside cap 1 (he past the shelter, x 2216, no rock between): the card covers the shelter (sideways-beside-cap1): the roof
  keep-out applies only under a shelter or coming to one.

## The fix (the lead's corrected placement, d35ad1675): code a4255b204
The cap 153 x 150 (the lip's depth), its CENTRE on the root's end 70 under the lip's top: its top ~5 over the lip's grass. Row: on_screen
153x150, pokey_scale 1.68 (the catalog tool's add_scale), scale_ok y, ready.
| check | result |
|---|---|
| lipRootCap.test + gorgeArt.test | **7/7** (lipRootCap-green-a4255b204.txt); PLANT 1/3 (lipRootCap-plant-a4255b204.txt) |
| touched vs fd96a953f | **555/555**, EXIT 0 (touched-a4255b204.txt) |
| lock vs 764d498af | **102/102 unchanged** (lock-a4255b204.txt) |
| tsc / generality | EXIT 0 / PASS |
Stills (stills-fix/, all 4 caps, both shapes), looked at: the knuckle's top now sits at the lip's grass and it reads as the ledge's end,
no column over the shelf; no rock stands over a walkable top (risk 2 closed). ROUGH: the painted lip's slab is thinner than its 140 box,
so the knuckle's rubble foot hangs ~60 world px under the slab's drawn underside, in the air over him (upright-under-cap1); and at each
joint it still covers most of the short lip.
