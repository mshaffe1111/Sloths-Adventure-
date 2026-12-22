/** World 5's second painted props sheet (ART-W5PROPS, 12-21; reference/art/w5-props2/rects.json, cut by cut.py): each piece's frame in
 *  src/assets/props/w5-props2.webp (sheet px, 3x game px) and its drawn size in game px (Pokey 89). Soft pieces: walkTopY (where his feet go,
 *  from the piece's top) and sinkPx (drawn that far INTO the ground line). Stumps: topY (the flat cut top). trolleyOffer is trolleyFolded
 *  registered: the folded cart sits at foldedX inside it; seat = the offered seat box in it. (The wheel's pixels are in the sheet, dropped.)
 *  standTop (ENG-W5B 12-21, measured): where his feet read on a hop prop, from its top (game px): the painted top at his middle column (the
 *  first pixel with alpha >= 128 in each 3-px column, reference/qa-reports/ENG-W5B/logs/tops.txt). stand: the span (game px from the
 *  frame's left, unflipped) his middle may stand on: where the painting is within 3 px of standTop under his feet, past which it falls
 *  away to a LOW flat end he may stand over (the pot's spilled soil, the cup's saucer, a rug's flat fringe), so the solid stops there; on
 *  a TALL side (the pot's round base, a rug's rolled end, over 12 px) it runs to that end, floating him there a little rather than
 *  putting his body through it (the lead's ruling 12-21 on the walked-up stills). The seat's top is MEASURED the same way:
 *  the art lane's 36.4 was empty air over the cushion (the lead, playing 5-83: he floated ~10 px over it); the cushion's back edge is at 44. */
export const W5B_FRAMES = {
  bolsterA: { x: 1057, y: 6, w: 840, h: 133, drawW: 280.0, drawH: 44.2, walkTopY: 5.0, sinkPx: 3 },
  bolsterB: { x: 6, y: 236, w: 840, h: 130, drawW: 280.0, drawH: 43.2, walkTopY: 5.3, sinkPx: 3 },
  cup: { x: 1202, y: 372, w: 124, h: 102, drawW: 41.3, drawH: 34.0, standTop: 3.5, stand: [13, 41.3] },
  mossBedA: { x: 852, y: 236, w: 665, h: 120, drawW: 221.6, drawH: 40.0, walkTopY: 5.3, sinkPx: 3 },
  mossBedB: { x: 284, y: 372, w: 720, h: 110, drawW: 240.0, drawH: 36.7, walkTopY: 6.0, sinkPx: 3 },
  pot: { x: 1010, y: 372, w: 186, h: 107, drawW: 62.0, drawH: 35.7, standTop: 2.0, stand: [0, 39] },
  rugA: { x: 1523, y: 236, w: 276, h: 120, drawW: 92.0, drawH: 39.9, standTop: 7.0, stand: [8, 91] },
  rugB: { x: 6, y: 372, w: 272, h: 120, drawW: 90.5, drawH: 40.0, standTop: 5.0, stand: [11, 84] },
  stumpA: { x: 6, y: 6, w: 210, h: 224, drawW: 70.0, drawH: 74.6, topY: 1.3 },
  stumpB: { x: 222, y: 6, w: 210, h: 216, drawW: 70.0, drawH: 72.0, topY: 1.0 },
  trolleyFolded: { x: 438, y: 6, w: 274, h: 216, drawW: 91.2, drawH: 72.0 },
  trolleyOffer: { x: 718, y: 6, w: 333, h: 216, drawW: 110.9, drawH: 72.0, foldedX: 19.6, seat: { x: 0.0, w: 42.2, top: 44.0 } },
} as const;
