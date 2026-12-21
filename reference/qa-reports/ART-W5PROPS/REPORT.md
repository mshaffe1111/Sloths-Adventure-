# ART-W5PROPS report (final, 6:06 PM ET, 12-21)
**State:** DONE. The cut was ACCEPTED by the lead at 6:06 PM and has gone to Matt. ENG-W5B wires it. This lane has stopped.
**Exact next step (not mine):** ENG-W5B registers w5-props2 from rects.json. A1 and a turning wheel wait for the next World 5 paint batch (Next, below).

## For the engine (ENG-W5B): the files and the numbers
- Sheet: src/assets/props/w5-props2.webp (2048x498, sheet px = 3x game px; sha256 0c9c97d2...).
- Rects: reference/art/w5-props2/rects.json.
- Catalog rows (inventory/w5.json column order, 12 rows, NOT wired): reference/art/w5-props2/catalog-rows.json.
- Pieces, sheet rect (x,y,w,h) and drawn size in game px:
  - bolsterA sheet (1057,6,840,133) draw 280.0x44.2
  - bolsterB sheet (6,236,840,130) draw 280.0x43.2
  - mossBedA sheet (852,236,665,120) draw 221.6x40.0
  - mossBedB sheet (284,372,720,110) draw 240.0x36.7
  - trolleyFolded sheet (438,6,274,216) draw 91.2x72.0
  - trolleyOffer sheet (718,6,333,216) draw 110.9x72.0
  - pot sheet (1010,372,186,107) draw 62.0x35.7
  - rugA sheet (1523,236,276,120) draw 92.0x39.9
  - rugB sheet (6,372,272,120) draw 90.5x40.0
  - cup sheet (1202,372,124,102) draw 41.3x34.0
  - stumpA sheet (6,6,210,224) draw 70.0x74.6
  - stumpB sheet (222,6,210,216) draw 70.0x72.0
- Trolley: trolleyFolded is 91x72; trolleyOffer is 111x72.
  - trolleyOffer grows LEFT only: the folded frame sits at x 19.6 inside it. Draw the offer frame 19.6 px further left so the cart doesn't move.
  - The seat box in trolleyOffer: x 0.0, w 42.2, top 36.4 (the cushion plus its brass footplate, down at the ground).
- Soft pieces: draw them sinkPx 3 game px INTO the ground line. walkTopY, the y from the piece's top where his feet go: bolsterA 5.0, bolsterB 5.3, mossBedA 5.3, mossBedB 6.0.
- Stumps: topY (the flat cut top, where the sparkle sits): stumpA 1.3, stumpB 1.0.
- wheel: DROPPED by the lead. Its pixels stay in the sheet so no rect moves. It is not catalogued and not to be drawn.
- Accepted as painted: the pot at 62x36; trolley s23's own small wheels.

Money: ~$2.75 of $8 (step 1 ~$1.60 + step 2 ~$1.15, full limits, upper bounds). The cut ran locally: $0.

## The cut (CHECKED by me: the sheet, check-edges-dark.png, check-b1-b2-registered.png and every mock panel looked at)
- src/assets/props/w5-props2.webp: 2048x498, 212 KB, 13 pieces at 3x their game size. rects.json has, for each piece:
  - x, y, w, h (sheet px) and drawW, drawH (game px);
  - soft pieces: walkTopY and sinkPx 3; stumps: topY (the flat top);
  - trolleyOffer: seat {x 0, w 42.2, top 36.4} and folded_x_in_this_frame 19.6.
- Keyed sources: reference/art/w5-props2/src/*.png. Catalog rows in inventory/w5.json's column order: catalog-rows.json (NOT wired).
- Made by reference/art/w5-props2/cut.py from step2/takes.
- Pieces (game px; Pokey 89):

| Piece | Take | Size |
|---|---|---|
| bolsterA | a2 s23 | 280x44 |
| bolsterB | a2 s37 | 280x43 |
| mossBedA | a3 s23 | 222x40 |
| mossBedB | a3 s11 | 240x37 |
| trolleyFolded | b1 s23 | 91x72 |
| trolleyOffer | b2 from23 s11 | 111x72 |
| wheel | b3 s11 | 30x30 |
| pot | c1 s23 | 62x36 |
| rugA | c2 s37 | 92x40 |
| rugB | c2 s23 | 90x40 |
| cup | c3 s11 | 41x34 |
| stumpA | d1 s37 | 70x75 |
| stumpB | d1 s23 | 70x72 |

- B1/B2 registered: B2 is built from B1's own pixels everywhere except the lower-left, where the seat moved. The edit redrew every line a few px, so the top, teapot, right legs and right wheel are B1's exact pixels in both frames. The seam (feathered 6 px) runs below the lace, left of the right leg. The difference panel shows only the lower-left changing. B2 grows 19.6 px to the LEFT only.
- Keying: the background colour taken from each take's border. Gaps between legs and spokes in the exact key colour are cut out. Painted ground shadows (the key colour darkened) are removed on the bolsters, pot, rugs and stumps. A white rim is peeled on the stumps, rolls, moss, pot, rugs and wheel. Every edge is recoloured from 3 px inside, so there is no key spill. On dark and brown ground: no halo seen (check-edges-dark.png).
- Mocks: every piece on World 5's real ground at the game's zoom, measured from Pokey in each still (upright 140 device px = zoom 1.57; sideways 116 = 1.30). 7 upright panels (390x844 at 2x) and 4 sideways (844x390). One sheet for Matt: mock-sheet.jpg. Soft pieces sit 3 game px into the ground line.

ROUGH, named:
1. The wheel's spoke gaps are painted pale mint, not see-through (cutting them would cut the cream spokes).
2. B1 s23 has small gold wheels of its own, as the lead picked it. If the engine turns B3 wheels, they should sit over those.
3. The pot is 36 tall, not 50 (the take is wide; nothing is stretched).

## Next
A1 flat cushion, for the next World 5 paint batch (no sandbox for it alone). Spec line: "one wide flat tufted floor cushion lying on
the ground, seen exactly side-on (flat side view, no perspective, no top surface visible beyond a thin edge), about 150x44 game px
(three and a half times as wide as tall), dusty rose velvet, softly puffed edges, one button dimple, cream lace trim along its side;
the only object in the picture"; negative "three-quarter view, perspective, top view, chair, armchair, sofa, chaise, back, backrest,
arms, armrest, legs, feet, second object, furniture"; on mint, 1792x512, seeds 11/23/37.

## Step 2 (CHECKED: looked at sheet-phone.jpg and the A takes at full size by me)
| Piece | Verdict |
|---|---|
| A1 flat | s11 usable (flat tufted mattress, lace, button) but drawn in 3/4 view; s23 FAIL (an armchair painted beside it); s37 FAIL (a chaise back). |
| A2 roll | Good, all three: plain bolsters, no legs or arms, flat enough to walk. s23/s37 best (264-280 x 43-48). |
| A3 moss | Good: at full size no face, limbs or paws in any take (check-A-fullsize.jpg); pale sage moss on a dark slab, flowers. |
| B2 side seat | from23 s11 and s23: the pink seat sits out at the trolley's left end, low, plainly visible. from37 s23: seat out on a stalk. from37 s11: barely changed (fail). |
| B4 seat alone | small; s23 reads as a cushion on a bracket, s11/s37 read as tiny chairs. Spare route only. |
| D1 stump | Good: bare bark, flat ringed top, no fern. s23/s37 plain; s11 has a branch stub. |
| Keeps | B1 s23/s37, B3 s11, C1 s23, C2 s23/s37, C3 s11 regenerated at full size (match step 1). |

## Step 1
Money: step-1 sandbox ~$1.60 (full 35-min limit, upper bound) of $3.50 step / $8 job (REPORTED from the limit, not the bill).

## What came back (CHECKED: looked at on sheet-phone.jpg by me)
| Piece | Verdict at phone size |
|---|---|
| A1 cushion s11/s23/s37 | Reads soft (tufted rose pouf, lace). ROUGH: painted round, so at 44 tall it is only 72-86 wide, not 150. Needs a wider, flatter repaint. |
| A2 bolster | FAIL: all three painted a chaise longue (legs, curled arms rising above the top): furniture, not a cushion, no flat walking top; 138-174 wide at 48 tall. Repaint as a plain long bolster. |
| A3 moss bed | Reads soft and plainly paler/teal against 5-1's green moss. s23/s37 best; s11's lumps edge toward a sleeping creature. 155-182 wide at 40 (under 240). |
| B1 trolley | s23 and s37 read as a tea cart (cream, brass, teapot, pink seat cushion). s11 FAIL: painted wheels. All 92-101 wide (under 130). Polite, no face. |
| B2 seat offered | FAIL: the edits barely moved the seat (s11/s23 unchanged; s37 a small change). Needs a stronger edit or the seat cut as its own piece. |
| B3 wheel | Good: round, face-on, cream spokes, brass rim, all three. |
| C1 pot | Good: terracotta pot on its side, soil, pink orchid; reads hard and small. |
| C2 rug | s23/s37 read as a firm roll; s11 half-unrolled (weaker). |
| C3 cup | Reads as a tipped cup; small at 41-44 wide, fine. |

A turning wheel, if wanted later, joins the same batch: "one single round cart wheel seen exactly face-on, a perfect circle, cream
wooden spokes, a brass rim and hub, the gaps between the spokes EMPTY and see-through to the background"; on magenta (not mint,
so cream spokes key cleanly), 1024x1024, seeds 11/23/37.
