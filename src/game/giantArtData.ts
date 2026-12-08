/**
 * giantArtData — the painted walking giant, its prints, its ring and the mud wall its stamp breaks (src/assets/w3-33/; painted on
 * Hugging Face and cut by the lead, reference/art/hf33g/cut/giant.json and pieces.json): where each picture is, and the places on it
 * the drawer (gaitDraw.ts) hangs things from. Pure numbers and addresses: no pictures are made here, so the tests can read it.
 *
 * Every picture faces RIGHT; one walking left is drawn mirrored. Canvas px throughout.
 *   the body   walk / up / turn / sniff share ONE 811 x 532 canvas (the bodies match to 98%), their lower legs cut away: walk = head low,
 *              up = head raised (lifting before a stop, listening), turn = its face turned to the camera (the tell, a look stop,
 *              standing for him), sniff = nose to the floor (its far front leg stays in that frame: that piece is not drawn with it)
 *   the legs   four hinged lower legs, each turned about its `pivot` (its fur line, hidden by the body's own soft cut) so its foot lands
 *              where the gait puts that foot; `at` is where that pivot sits on the body's canvas, `foot` the sole's tip in the piece
 *   lie        asleep, its own canvas, its belly on the floor at the bottom edge, no leg pieces
 *   wall       whole / broken at one scale: `column` is the packed mud column (whole) or its two stumps (broken), `mid` its middle;
 *              `face` the whole column's outermost paint above its foot's root flare (the side he walks up to stands there)
 *   ring, print  laid on the floor: `base` the point on the piece that sits on the floor line
 */
const U = (n: string) => new URL(`../assets/w3-33/${n}`, import.meta.url).href;

export const GIANT_BODY = {
  w: 811,
  h: 532,
  /** the floor line on the canvas, and the top of its mossy back (its fern tips stand above it): how tall it stands is the gap */
  floor: 528.6,
  back: 40,
  /** the body's middle along its length: midway between its front legs' pivots and its hind legs' (canvas x) */
  mid: 380.7,
  frames: {
    walk: { url: U('giant-walk.webp'), nose: [800, 190] },
    up: { url: U('giant-up.webp'), nose: [725, 25] },
    turn: { url: U('giant-turn.webp'), nose: [636, 128] },
    sniff: { url: U('giant-sniff.webp'), nose: [750, 502] },
  },
} as const;
export type GiantFrame = keyof typeof GIANT_BODY.frames;

/** its underside on the body canvas: the y of its lowest solid fur every 10 px of x from 0 (the walk frame; the others match it under the
 *  belly). A leg's join is tucked up under it wherever the leg's top goes, so no gap ever opens between leg and body */
export const GIANT_UNDER: readonly number[] = [0, 456, 456, 451, 444, 426, 395, 382, 369, 360, 394, 395, 395, 395, 395, 395, 395, 395, 395, 395, 444, 445, 438, 428, 414, 395, 395, 395, 395, 395, 395, 395, 395, 395, 395, 395, 396, 395, 395, 395, 397, 392, 403, 409, 410, 410, 410, 410, 410, 410, 410, 410, 410, 410, 410, 484, 368, 368, 368, 368, 368, 368, 368, 368, 369, 273, 270, 266, 264, 262, 259, 255, 250, 246, 245, 243, 240, 235, 223, 220, 213, 186];
/** where along its canvas the body covers a leg's join (canvas x: from its rump to its chest; past them the underside climbs to its
 *  tail and its neck) */
export const GIANT_COVER = { x0: 60, x1: 650 } as const;
/** the highest the underside is anywhere within 20 px of canvas x (a spur of fur or claw is no cover), inside the cover */
export function underAt(cx: number): number {
  let hi = Infinity;
  for (let x = cx - 20; x <= cx + 20; x += 10) {
    const c = Math.max(GIANT_COVER.x0, Math.min(GIANT_COVER.x1, x));
    hi = Math.min(hi, GIANT_UNDER[Math.round(c / 10)]);
  }
  return hi;
}

/** the lying giant (its own canvas: belly and tail on the floor at the bottom edge; `mid` lines its body up with the standing one's) */
export const GIANT_LIE = { url: U('giant-lie.webp'), w: 671, h: 434, floor: 434, mid: 330 } as const;

/** the four hinged lower legs, in gaitDraw.ts FEET's order (near front, far hind, far front, near hind) */
export const GIANT_LEGS = [
  { name: 'frontNear', url: U('giant-leg-frontNear.webp'), w: 169, h: 127, pivot: [62.4, 17.4], foot: [140.9, 126.0], at: [487.2, 420.0], far: false },
  { name: 'hindFar', url: U('giant-leg-hindFar.webp'), w: 155, h: 125, pivot: [48.3, 17.4], foot: [89.2, 124.2], at: [293.1, 405.0], far: true },
  { name: 'frontFar', url: U('giant-leg-frontFar.webp'), w: 148, h: 148, pivot: [50.7, 17.4], foot: [114.9, 147.6], at: [601.5, 378.0], far: true },
  { name: 'hindNear', url: U('giant-leg-hindNear.webp'), w: 113, h: 135, pivot: [63.0, 17.4], foot: [75.6, 134.4], at: [141.0, 405.0], far: false },
] as const;

export const WALL_ART = {
  whole: { url: U('wall-whole.webp'), w: 440, h: 442, column: { x0: 89, x1: 278, mid: 183.5 }, face: 73 },
  broken: { url: U('wall-broken.webp'), w: 505, h: 352, column: { x0: 84, x1: 429, mid: 256.5 } },
} as const;
export const RING_ART = { url: U('ring.webp'), w: 654, h: 323, base: [315.7, 323.0] } as const;
export const PRINT_ART = { url: U('print.webp'), w: 232, h: 125, base: [49.2, 125.0] } as const;

/** every picture of the set (the stage's preload asks for all of them: stageSheets.ts 'giant') */
export const GIANT_URLS: readonly string[] = [
  ...Object.values(GIANT_BODY.frames).map((f) => f.url),
  GIANT_LIE.url,
  ...GIANT_LEGS.map((l) => l.url),
  WALL_ART.whole.url,
  WALL_ART.broken.url,
  RING_ART.url,
  PRINT_ART.url,
];

/** how tall the painted body stands on its canvas (px): its back over its floor */
export const GIANT_TALL_PX = GIANT_BODY.floor - GIANT_BODY.back;
