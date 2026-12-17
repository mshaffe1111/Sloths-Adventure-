# ENG-48C REPORT: part (1), the far view of her spire (parts 2-5 handed on: context)

Brief: reference/handoffs/briefs-1215/eng-48c.txt (cfbe55937). Started 4:50 PM ET Thu 12/17. Branch t-eng-48c, base f5787fc93 (the A1
port). Code head **5da01ddcd** (5da01ddcd3a27b74aa1cd5221999d71a31c55dfb). Only part (1) is done. **Parts (2)-(5) are NOT started:** my
context ran short, as the checkpoint at 4:56 PM told the lead, so a fresh session takes them.

## What changed (part 1)
- **pieces/viewPiece.ts**: a FAR VIEW, laid as data. Beat.views is `[{ art, x, y, scale }]` (direct/lay.ts), ending in
  GeneratedStage.views. (x, y) is where its foot's middle is seen when the camera looks straight at it; `scale` is its size. It moves at its
  own parallax (VIEW.par 0.3). It is softened as World 4's far layers are: a copy hazed ONCE at load with World 4's far haze (#dff0ee at
  0.34), then one drawImage a frame, with no canvas made per frame.
- **A new piece layer 'far'** (stagePiece.types.ts; engine.ts render): after the painted scenery strips, before the deep-fall mist, the
  world transform and every other layer. So a view is never solid and never in front of Pokey, Dot, a card or the HUD, and a mist band
  laid in the gap (Beat.mist, in the world) is drawn over its foot. pieceHook.test.ts holds that order.
- **viewFaults** (layDirect throws on any) refuses two things: a view whose art is not in the catalog (VIEW_ART, which viewRow.test holds
  to World 4's inventory), and a view no camera on the stage can show (it samples the camera's whole range, sideways and upright).
- **The art**: src/assets/w4-48/spire-far.webp (the lead's take s51, 6c11032f5), 500x1140, drawn at 250x570 world times its scale.
  Catalog row w4-48#spire-far (CATALOG-MASTER.csv, part ENG-48C-art), inventory re-emitted by `catalog_master.py --emit` into w4.json.
  Its layer is 'decor mid' (far scenery, no scale cap): 'backdrop' would have sent it to cast.json, not w4.json.
- **Preload** 'w4-views' (stageManifest.ts, stagePreload.ts) for a stage that lays a view.
- **Toy 4-66** (direct/viewHarness.ts): a short top ledge, the gap past its lip with a mist band, and the spire at x 1550, y 1230,
  scale 0.62. These are the toy's numbers; DIRECT-48 picks its own.
- No stage id, seed or x position in engine code.

## Checks
| Check | Counts line | Log |
|---|---|---|
| viewRow.test.ts RED on base f5787fc93 | `ERR_MODULE_NOT_FOUND` (no viewHarness/viewPiece), `not ok 1` | logs/red-base.txt |
| viewRow.test.ts GREEN | `# pass 3 # fail 0` | logs/plants.txt (restored) |
| Plants: P1 drawn on 'world'; P2 the catalog refusal off; P3 "no camera can show it" off | each `# fail 1` | logs/plants.txt |
| pieceHook.test.ts ('far' after the strips, before the mist and the world) | `# pass 8 # fail 0` | in the touched run |
| Frame cost, toy 4-66 worst frame, with / without the view | upright drawImage 37 / 36 calls, 5.31 / 5.27 screens; sideways 56 / 55 calls, 6.29 / 6.20 screens; fill/stroke 457 and 648 both; no canvas made per frame (one hazed copy at load); both PASS | logs/frame-4-66-with-view.txt, frame-4-66-without-view.txt |
| artcheck | `PASS` `EXIT 0` | logs/artcheck.txt |
| tsc | clean | |
| Touched, base f5787fc93 | 242 files, `# tests 1861 # pass 1860 # fail 0 # todo 1` `EXIT 0` | logs/touched-5da01ddcd3a27b74aa1cd5221999d71a31c55dfb.txt |
| Lock record on f5787fc93, check on 5da01ddcd | record `lock: wrote 3264 builds of 102 stages`; check `lock: 102/102 stages unchanged` `EXIT 0` | logs/lock-record-f5787fc93.txt, lock-5da01ddcd3a27b74aa1cd5221999d71a31c55dfb.txt |
| paintcheck 4-8 | `PASS, no new painted style falls through to code terrain` (4-8's 1 known id, from before) `EXIT 0` | logs/paintcheck48-5da01ddcd.txt |

## Pictures (stills/, the real game, Normal)
- 4-66-normal-2-lip-upright.jpg: one upright screen, Pokey on the ledge at its lip, the whole spire across the gap with her nest and
  both chicks, its foot fading into the mist.
- 4-66-normal-2-lip-sideways.jpg: the same sideways.
- 1-ledge-*: further back. Sideways, the toy's own shrine door stands in front of the spire; that is the toy's exit, not the piece.

## Polish check
- The spire reads as far: softer than the cliff, behind the cliff's leaves and the mist, and it drifts slower than the ledge.
- The first take showed a hard foot edge above the mist and was cut by the right edge upright. FIXED in the toy's data: the foot set
  lower, into the band, and the spire moved left. Whoever lays it must set its foot in a mist band too: the painting ends in a straight cut.

## The lead's look item (4:58 PM): the mist band's straight left edge (named, not fixed)
In both lip stills the mist under the gap starts with a straight vertical edge (upright x ~375, sideways x ~745). It is the toy's
**Beat.mist band, drawn by pieces/gorgePiece.ts** (4-1's painted gorge mist, layer 'front'), not the deep-fall mist: the toy lays
no `deepFall`, so w4Play drawAbyss never draws. Both of the band's draws start at its row's `x0` with no fade: its painted mist tiles from
`m.x0`, and its white fill below them as a rect from `max(m.x0, view)`. The toy sets `x0` to its gap x (VIEW_ROW.lip 1300, the ledge's
end), so the edge sits exactly at the toy's gap x, beside the cliff's ragged painted face. The deep-fall mist (4-6/4-7, drawAbyss) is a
full-width band across the view with no x edge, so 4-6 cannot show this edge. Where 4-8 lays a mist band, its x0 wants to sit under a
painted face or lip (Beat.face / Beat.lips, as 4-1 lays them), or the band needs a soft left end. A level-data choice, or a gorgePiece
change for whoever owns it.

## Handed on (not started): parts (2)-(5) of the brief
2. w4Runtime "Dot explains each World 4 piece..." must hear the kit's own lines (W4Host.tip must) on any stage.
3. w4Runtime's freed-chick test: retire the old nests/netting piece whole, or keep it as a toy if a test needs it.
4. fonts.test: notchPiece.ts uses a retired face (Georgia); use a live one.
5. The kit's veil tip w4:veil gets the lead's new words: "Behind falling water, nobody can see you. Wait here."
Run them on a scratch merge with t-direct-48's head (eb28cfc8a); push only on t-eng-48c.

## Learned
- The catalog's 'backdrop' layer goes to cast.json; a world's far scenery that the brief wants in w4.json is 'decor mid'.
- A far painting cut straight at its foot needs a mist band over the foot. Check the stills both ways before the numbers go to the
  level builder.
