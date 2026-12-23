/**
 * The turning spire's drawing (spire.ts has the numbers): the rock as ONE seamless strip drawn in vertical slices round the front half,
 * its round shading, and its ledges drawn in slices at their own depth off the rock (the far lip of a ledge past the rock's edge first,
 * so the rock hides its inner part). Everything here is baked once (PERFORMANCE-RULES §2.1-2.3) and stamped with drawImage: no gradient,
 * blur, filter, clip or readback per frame, and no allocation in the frame.
 *
 * The rock, its crown and its ledges' lips are the lead's paintings (SPIRE_PAINT, 12-19; ENG-49A's first proof stood code-baked stand-ins in
 * at the same size for the frame cost; this replaced them).
 */
import { CRUMBLE_HOLD } from '../regrow.ts';
import { canvas, drop, pic, type Pic } from './bake.ts';
import { drawSpireFoot, solidY, warmSpireFoot } from './spireFoot.ts';
import { FACES } from './spireFacesData.ts';
import { circ, joinLedges, lipLimit, sliceWidth, stripU, type SpireSpec } from './spire.ts';

/** the baked pictures' scale (px of picture per world px): q0 draws at 2x */
const TS = 2;
/** the spire's ledge look: stone, and the crumble tip it names (Dot's line for a crumbling ledge drawn so; the lead's words 12-19:
 *  "Shaky branches drop" was said over stone slabs). The engine sets it for a spire stage (lessons.ts setLessonLookTip, helpRung's words) */
export const LEDGE_LOOK = { name: 'stone', crumbleTip: 'lesson.crumble.stone' } as const;
/** the far face's own light: a cool, dim wash over the view, this strong at the far face's middle (farness 1); and its falls behind the
 *  spire, this much wider than the rock each side (world px on the screen) */
export const FAR_LIGHT = { tint: 'rgb(28, 46, 72)', alpha: 0.3, fallsOut: 110 } as const;
/** a ledge's drawn face (world px): its top band and its full height under its floor line */
export const LEDGE_FACE = { top: 9, h: 46 } as const;
/** the ledges' shade: none at the front, this strong at the rock's edge and all round the back; and how much darker a crumbling one is as it goes */
const LEDGE_DARK = 0.585, GOING_DARK = 0.13;
/** the camera looks down on the spire this much (radians): a ring's sides stand higher on the screen than its front, so the stone
 *  courses and the ledges bow round it (the round read). At the front, where he stands, it moves nothing */
export const SPIRE_TILT = 0.16;
const TILT_SIN = Math.sin(SPIRE_TILT);
/** how far up the screen a point at angle `a`, `r` px from the axis, is drawn by the tilt (world px; 0 at the front) */
const rise = (r: number, a: number): number => r * (1 - Math.cos(a)) * TILT_SIN;

/** a ledge as the drawing reads it (an engine platform is one): a crumbling one (type 'fragile') shakes and darkens while its timer runs
 *  (fragileTimer, of crumbleAfter or the engine's 1.1 s) and is not drawn while broken (it grows back: regrow.ts) */
export interface SpireLedge { x: number; y: number; width: number; height?: number; type?: string; fragileTimer?: number; crumbleAfter?: number; hold?: number; broken?: boolean; /** drawn by its own
   *  painted piece (a frond's bridge, a bud's pad: w4Play.ts), never as a stone ledge */ art?: string }
/** a crumbling ledge's shake while it goes (world px at its worst) and the engine's hold when it names none (s; engine.ts) */
const CRUMBLE = { shake: 1.6, hold: CRUMBLE_HOLD } as const;

interface Baked { of: SpireSpec; skin: Skin; crown: Pic | null; ledges: Pic[] | null; ledgeEnd: Pic | null; column: ColumnPics | null }
let baked: Baked | null = null;

/** the painted pictures (the lead's re-cut 12-19, reference/art/hf48v/cut/README-49.md; src/assets/w4-49), at TS (2x):
 *  - the WALL, 718 x 1440, seamless both ways, sixteen courses of 90 (COURSE world px each): repeated round C, its width scaled so a whole
 *    number of tiles goes round (no seam at the turn), and down from the ring line (it starts on a mortar line, so every ring's floor is one);
 *  - the CROWN, 1424 x 427 keyed, seamless left-right: the spire's broken top, laid with its foot `foot` world px down over the wall's top
 *    (it ends on a whole course), never faded into the wall; repeated `tiles` times round C;
 *  - the LEDGE LIP: its left cap, its middle (repeated along a ledge) and its right cap, LEDGE_FACE.h tall. */
export const SPIRE_PAINT = {
  wall: new URL('../../assets/w4-49/spire-wall.webp', import.meta.url).href,
  crown: new URL('../../assets/w4-49/crown-band.webp', import.meta.url).href,
  capL: new URL('../../assets/w4-49/ledge-lip-capL.webp', import.meta.url).href,
  mid: new URL('../../assets/w4-49/ledge-lip-mid.webp', import.meta.url).href,
  capR: new URL('../../assets/w4-49/ledge-lip-capR.webp', import.meta.url).href,
  buttress: new URL('../../assets/w4-49/buttress.webp', import.meta.url).href,
  faces: new URL('../../assets/w4-49/faces.webp', import.meta.url).href,
} as const;
/** a stone course (world px) and the wall painting's height (world px: sixteen courses) */
export const COURSE = 45, WALL_H = 16 * COURSE;
/** the crown: its foot this far down over the wall's top (world px; README-49: 22 px at 2x), and how many of it go round C (2: its stones
 *  0.7x as wide as painted; one would stretch them 1.4x, the nearer to the wall's 0.93x) */
export const CROWN = { foot: 11, tiles: 2, /** drawn to this angle each side, not to the rock's edge: past it the turn squeezes a broken stone
  *  standing up out of the band to a dark sliver a few px wide, a line up the rock's edge into the sky (the lead's send-back 12-19);
  *  here (cos 0.2) the crown's edge is 2.3% of r from the rock's, under the edge's shading */ limb: Math.acos(0.2),
  /** its lowest px are its broken stones' ragged feet, with nothing painted between them (16 px: they reach 5 over the wall's top): the wall's
   *  own stone runs on up behind it this far over the wall's top, so nothing behind the tower shows through at the join (ENG-SPIREFOOT job 4) */
  behind: 24 } as const;
/** the wall's tiles round C: as many as keep its width nearest as painted */
export const wallTiles = (cPx: number, tileW: number): number => Math.max(1, Math.round(cPx / tileW));

type Paint = keyof typeof SPIRE_PAINT;
const paint: Partial<Record<Paint, HTMLImageElement>> = {};
/** the paintings that would not load: what they would show is left out, never waited for */
const absent = new Set<Paint>();
let paintStarted = false;
/** start loading the spire's painted pictures (once; the engine at a spire stage's start). A bake made before they are in is made again */
export function warmSpireArt(): void {
  warmSpireFoot();
  if (paintStarted || typeof Image === 'undefined') return;
  paintStarted = true;
  for (const key of Object.keys(SPIRE_PAINT) as Paint[]) {
    const im = new Image();
    im.onload = () => { paint[key] = im; };
    im.onerror = () => { absent.add(key); };
    im.src = SPIRE_PAINT[key];
  }
}

/** the round shading's darkness at u = sin(angle) (-1 left edge .. 1 right): lit from the upper left, dark round both edges */
function darkAt(u: number): number {
  const a = Math.asin(Math.max(-1, Math.min(1, u)));
  const lit = Math.max(0, Math.cos(a + 0.5));
  const rim = Math.pow(Math.abs(u), 4);
  return Math.min(0.9, (1 - (0.22 + 0.78 * lit)) * 0.95 + rim * 0.4);
}

/** the round shading over the rock, `n` columns of it across the front half */
function bakeShade(n: number): HTMLCanvasElement {
  const cv = canvas(n, 1), g = cv.getContext('2d')!;
  for (let i = 0; i < n; i++) {
    g.fillStyle = `rgba(6, 10, 14, ${darkAt(((i + 0.5) / n) * 2 - 1).toFixed(3)})`;
    g.fillRect(i, 0, 1, 1);
  }
  return cv;
}

/** `im` repeated `n` times across a w-px-wide canvas at height h, each copy on whole px (its width scaled a little; no seam at the turn) */
function tileAcross(g: CanvasRenderingContext2D, im: CanvasImageSource, iw: number, ih: number, n: number, w: number, y: number, h: number): void {
  for (let i = 0; i < n; i++) {
    const x0 = Math.round((i * w) / n), x1 = Math.round(((i + 1) * w) / n);
    g.drawImage(im, 0, 0, iw, ih, x0, y, x1 - x0, h);
  }
}

/** the tower's own skin: its parts from the top down, each `y0` (world px) to the next one's, and where the last ends */
interface Skin { parts: Array<{ y0: number; y1: number; pic: Pic }>; end: number }
/** the wall by height (WASH) and what is built into it (SpireSpec.faces) painted on the wall, all of the tower once (null until the wall is in,
 *  and the pieces where the level has any) */
function bakeSkin(s: SpireSpec): Skin | null {
  const im = paint.wall, sheet = paint.faces;
  if (!im || (s.faces && !sheet && !absent.has('faces'))) return null;
  const c = circ(s), W = Math.round(c * TS), n = wallTiles(W, im.naturalWidth), S = ROCK_BAND, th = WALL_H * TS, parts: Skin['parts'] = [];
  // (from a mortar line over the top, for the stone behind the crown's foot, to past where the cloud is solid)
  const from = s.ringY - Math.ceil((s.ringY - s.top + S.above) / COURSE) * COURSE, end = s.foot + S.below;
  for (let y0 = from; y0 < end; y0 += S.part) {
    // (each a little past its foot: the next part is stamped over that, so where two meet the wall is whole)
    const y1 = Math.min(end, y0 + S.part), cv = canvas(W, (y1 - y0) * TS + S.over), g = cv.getContext('2d')!;
    g.imageSmoothingQuality = 'high';
    for (let y = (s.ringY - Math.ceil((s.ringY - y0) / WALL_H) * WALL_H - y0) * TS; y < cv.height; y += th) tileAcross(g, im, im.naturalWidth, im.naturalHeight, n, W, y, th);
    if (s.faces) {
      const q = g.createLinearGradient(0, (s.foot - y0) * TS, 0, (s.top - y0) * TS);
      for (const [at, col] of WASH) q.addColorStop(at, col);
      g.fillStyle = q;
      g.fillRect(0, 0, W, cv.height);
      if (sheet) for (const f of s.faces) {
        const [sx, sy, sw, sh] = FACES[f.art], x = Math.round((f.u / c) * W - sw / 2), y = Math.round((f.y - y0) * TS - sh / 2);
        // (one across the strip's own seam is there at both its ends)
        if (y < cv.height && y + sh > 0) for (const at of [x - W, x, x + W]) if (at < W && at + sw > 0) g.drawImage(sheet, sx, sy, sw, sh, at, y, sw, sh);
      }
    }
    parts.push({ y0, y1, pic: pic(cv, true) });
  }
  return { parts, end };
}

/** the crown round C */
function bakeCrown(c: number): HTMLCanvasElement | null {
  const im = paint.crown;
  if (!im) return null;
  const W = Math.round(c * TS), H = im.naturalHeight, cv = canvas(W, H), g = cv.getContext('2d')!;
  g.imageSmoothingQuality = 'high';
  tileAcross(g, im, im.naturalWidth, H, CROWN.tiles, W, 0, H);
  return cv;
}

/** the ledge lip, its three parts side by side [capL | mid | capR] (LIP gives where): plain, a crumbling one going, and the back's (null
 *  until they are in) */
function bakeLips(): HTMLCanvasElement[] | null {
  const { capL, mid, capR } = paint;
  if (!capL || !mid || !capR) return null;
  const H = LEDGE_FACE.h * TS, base = canvas(capL.naturalWidth + mid.naturalWidth + capR.naturalWidth, H), g = base.getContext('2d')!;
  g.drawImage(capL, 0, 0, capL.naturalWidth, H);
  g.drawImage(mid, capL.naturalWidth, 0, mid.naturalWidth, H);
  g.drawImage(capR, capL.naturalWidth + mid.naturalWidth, 0, capR.naturalWidth, H);
  LIP.cap = capL.naturalWidth / TS;
  LIP.mid = mid.naturalWidth / TS;
  return [base, dimmed(base, GOING_DARK), dimmed(base, LEDGE_DARK)];
}
/** a ledge's end seen from the side: `deep` world px of the middle's own stone, between two of its joints, in shade */
function bakeLedgeEnd(deep: number): Pic | null {
  const { mid } = paint;
  if (!mid) return null;
  const w = deep * TS, cv = canvas(w, LEDGE_FACE.h * TS);
  cv.getContext('2d')!.drawImage(mid, LEDGE_END.from, 0, w, mid.naturalHeight, 0, 0, w, cv.height);
  return pic(dimmed(cv, LEDGE_END.dark));
}
/** where in the middle's painting (px) that stone is, and how dark its side */
const LEDGE_END = { from: 62, dark: 0.42, /** it comes in between these turns (radians): nearer the front the ledge's own round end stone ends it, and this
  *  stood beside it as a loose square */ shows: [0.95, 1.2] } as const;
/** a copy of a baked picture, darker inside its own shape */
function dimmed(im: HTMLCanvasElement, dark: number): HTMLCanvasElement {
  const cv = canvas(im.width, im.height), g = cv.getContext('2d')!;
  g.drawImage(im, 0, 0);
  g.globalCompositeOperation = 'source-atop';
  g.fillStyle = `rgba(6, 10, 14, ${dark})`;
  g.fillRect(0, 0, cv.width, cv.height);
  return cv;
}
/** the ledges' shade, one strip across the front half: at each column the dark its angle has (it was a step a slice, bars down every ledge) */
function bakeLipShade(n: number): HTMLCanvasElement {
  const cv = canvas(n, 1), g = cv.getContext('2d')!;
  for (let i = 0; i < n; i++) {
    g.fillStyle = `rgba(6, 10, 14, ${(LEDGE_DARK * Math.min(1, Math.abs(Math.asin(((i + 0.5) / n) * 2 - 1)) / (Math.PI / 2))).toFixed(3)})`;
    g.fillRect(i, 0, 1, 1);
  }
  return cv;
}
/** the lip's parts (world px): a cap's width and the middle's (it repeats); set from the paintings when they bake */
export const LIP = { cap: 24, mid: 240, /** the lip's solid top this far under the picture's top (its moss tufts stand over the floor line) */ top: 4 };

/**
 * The tower's skin is baked ONCE a spire (bakeSkin): the painted wall from over its top to under its foot, its colour by height, and what is
 * built into it, in parts no taller than a phone's texture side. A frame lays the rows in view round once and shades them once (ENG-SPIREFOOT 2;
 * the lead, 12-22: the wall was laid on a tile, shaded, copied down the view and washed, and each piece stamped twice, and a turning frame paid
 * for every one). Any view a framed piece opens (a look down, a giant's frame: bossCamera.ts) is drawn from it as it is: the view growing never
 * bakes it again (ENG-SPIRE3: 4-9's look down at x 35200 re-baked the whole rock mid-play, a 150 ms frame, and taller than 4096 px)
 */
export const ROCK_BAND = { /** a part's height (world px: whole courses) and how far it runs on under the next (px) */ part: 24 * COURSE, over: 32,
  /** no baked side past this (px): some phones' texture limit */ side: 4096, /** how far it goes over the wall's top and under its foot (world px) */
  above: COURSE, below: 180 } as const;
/** the baked pictures for this spire (the rock's band whatever the view's height). A picture whose painting is not in yet is baked when
 *  it is */
function bake(s: SpireSpec): Baked | null {
  if (!baked || baked.of !== s) {
    const skin = bakeSkin(s);
    if (!skin) return null;
    spireArtRelease();
    baked = { of: s, skin, crown: null, ledges: null, ledgeEnd: null, column: null };
  }
  if (!baked.crown) {
    const cr = bakeCrown(circ(s));
    if (cr) baked.crown = pic(cr);
  }
  if (!baked.column) baked.column = bakeColumn();
  if (!baked.ledgeEnd) baked.ledgeEnd = bakeLedgeEnd(s.depth);
  if (!baked.ledges) baked.ledges = bakeLips()?.map((l) => pic(l)) ?? null;
  return baked;
}

/**
 * EACH RING A FACE OF ITS OWN (ENG-SPIREFOOT 2; the lead, 12-22: ring after ring it was the same brick): a level names what is set in the wall
 * and where (spire.ts SpireSpec.faces, turn space: the tower's own, there again each time round), from one sheet (tools/art/spire/faces.py). It
 * is painted into the tower's skin, so it is behind every ledge, wall and way up, in the round's own shade, and costs a frame nothing.
 *
 * And THE WALL BY HEIGHT: greener and damper low, paler and warmer high (its stops from the foot, 0, to the top, 1), so the climb is felt in the
 * stone itself. In the skin too, under the pieces.
 */
const WASH: ReadonlyArray<readonly [number, string]> = [[0, 'rgba(20, 74, 46, 0.3)'], [0.3, 'rgba(34, 84, 58, 0.13)'], [0.5, 'rgba(120, 130, 100, 0)'], [0.7, 'rgba(226, 176, 128, 0.12)'], [0.84, 'rgba(240, 184, 128, 0.18)'], [1, 'rgba(240, 184, 128, 0)']];

/** the two shades (the rock's, the ledges') a column a device px for a thing `w` px wide, so a frame only copies them down (stretched across it
 *  every frame each cost four times as much). Worked out once, fine; set to that width again, one small copy, only when it changes (a zoom) */
interface ShadeRow { of: HTMLCanvasElement; cv: HTMLCanvasElement }
const shadeRows: { rock: ShadeRow | null; lip: ShadeRow | null } = { rock: null, lip: null };
function shadeRow(of: 'rock' | 'lip', w: number): HTMLCanvasElement {
  const had = (shadeRows[of] ??= { of: of === 'rock' ? bakeShade(SHADE_COLUMNS) : bakeLipShade(SHADE_COLUMNS), cv: canvas(1, 1) });
  if (had.cv.width !== w) {
    had.cv.width = w;
    had.cv.getContext('2d')!.drawImage(had.of, 0, 0, SHADE_COLUMNS, 1, 0, 0, w, 1);
  }
  return had.cv;
}
const SHADE_COLUMNS = 1024;

/** let the baked pictures go (the stage is left) */
export function spireArtRelease(): void {
  for (const p of baked ? [...baked.skin.parts.map((p) => p.pic), ...(baked.column ? Object.values(baked.column) as Pic[] : []), ...(baked.crown ? [baked.crown] : []), ...(baked.ledgeEnd ? [baked.ledgeEnd] : []), ...(baked.ledges ?? [])] : []) drop(p);
  baked = null;
  if (crownTile) crownTile.cv.width = crownTile.cv.height = 0;
  crownTile = null;
  if (still) still.cv.width = still.cv.height = 0;
  still = null;
  turnWas.centre = NaN;
  for (const p of [shadeRows.rock, shadeRows.lip]) if (p) p.of.width = p.of.height = p.cv.width = p.cv.height = 0;
  shadeRows.rock = shadeRows.lip = null;
  for (const q of sheets) q.cv.width = q.cv.height = 0;
  sheets.length = 0;
  ringsOf = columnsOf = null;
}

/** where the view is: the spire's axis on the screen and the camera (CSS px), and the device px per world px */
export interface SpireView { centre: number; camY: number; axis: number; vw: number; vh: number; k: number; /** the game's clock (s): a crumbling ledge's shake */ t?: number; /** he is looking down at the way he came: the rings under him are drawn (belowRings) */ look?: boolean }

/** a point of the rock's face at angle `a`: its screen x, and the top of the drawn rock there (device px; no closure made per frame) */
const rx = (s: SpireSpec, v: SpireView, a: number): number => (v.axis + s.r * Math.sin(a)) * v.k;
const ry = (s: SpireSpec, v: SpireView, top: number, a: number): number => top - rise(s.r, a) * v.k;

/** one ledge slice sheared to its two top corners (device px): its left side at x0 from yA, its right at x1 from yB, h tall; the sides on
 *  whole device px so the slices meet. The transform is put back to the device's (the caller draws in device px) */
function shearStamp(ctx: CanvasRenderingContext2D, img: CanvasImageSource, u: number, uw: number, vh: number, x0: number, x1: number, yA: number, yB: number, h: number, v = 0): void {
  const L = Math.round(Math.min(x0, x1)), Rr = Math.max(L + 1, Math.round(Math.max(x0, x1)));
  const left = x0 <= x1 ? yA : yB, right = x0 <= x1 ? yB : yA;
  ctx.setTransform(1, (right - left) / (Rr - L), 0, 1, L, left);
  ctx.drawImage(img, u, v, uw, vh, 0, 0, Rr - L, h);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}

/**
 * shearStamp of the picture's rows v0..v0+vh, where the picture is a band `band` px tall (0: none) that repeats down: the rows past the
 * band's foot come from its top again, each part its share of the height h. A part runs on ROCK_BAND.over px past the foot (the band
 * holds them) and the next part is stamped over it, so where two parts meet the picture is whole
 */
function bandStamp(ctx: CanvasRenderingContext2D, img: CanvasImageSource, u: number, uw: number, vh: number, x0: number, x1: number, yA: number, yB: number, h: number, v0: number, band: number): void {
  if (!band || v0 + vh <= band + ROCK_BAND.over) { shearStamp(ctx, img, u, uw, vh, x0, x1, yA, yB, h, v0); return; }
  const per = h / vh;
  let v = v0 % band, done = 0;
  while (done < vh - 1e-6) {
    const part = Math.min(vh - done, band - v), over = Math.min(vh - done - part, ROCK_BAND.over);
    const d = done * per;
    shearStamp(ctx, img, u, uw, part + over, x0, x1, yA + d, yB + d, (part + over) * per, v);
    done += part;
    v = 0;
  }
}

/**
 * Where along a ledge `w` long the lip picture is at `d` world px from its left end: the picture's x (px), how many of its px a world px is
 * there, and where that part ends (world px from the left end). Its left cap, its middle, its right cap: the caps are cut from the middle's
 * own two ends, so the middle is always WHOLE lengths of itself, a little closer or wider to fit (the right cap met it wherever the ledge
 * happened to end, a straight cut between two stones). A ledge too short for one length has the middle's own beginning, then, from the
 * joint between two stones, its own end: both caps go on into their own stone
 */
export function lipAt(d: number, w: number, out: { u: number; per: number; end: number }): void {
  const cap = Math.min(LIP.cap, w / 2), between = w - 2 * cap;
  out.per = TS;
  if (d < cap) { out.u = d * TS; out.end = cap; return; }
  if (d >= w - cap) { out.u = (LIP.cap + LIP.mid + LIP.cap - (w - d)) * TS; out.end = w; return; }
  const n = Math.max(1, Math.round(between / LIP.mid)), one = between / n;
  if (between < LIP.mid * SHORT.under) {
    const m = d - cap, to = between <= SHORT.first ? between : Math.max(0, between - SHORT.last);
    if (m < to) { out.u = (LIP.cap + m) * TS; out.end = cap + to; } else { out.u = (LIP.cap + LIP.mid - (between - m)) * TS; out.end = w - cap; }
    return;
  }
  const i = Math.floor((d - cap) / one + 1e-9), at = Math.max(0, d - cap - i * one);
  out.per = (LIP.mid / one) * TS;
  out.u = LIP.cap * TS + at * out.per;
  out.end = Math.min(w - cap, cap + (i + 1) * one);
}
/** a middle shorter than this share of the painted one is made of its two ends; the painted one's last joint stands this far from its right
 *  end (world px) */
const SHORT = { under: 0.7, last: 31, /** and its first joint this far from its left */ first: 26 } as const;
const lipOut = { u: 0, per: TS as number, end: 0 };

/**
 * THE WALL'S BUTTRESSES (ENG-SPIREFOOT 2): a narrow block a level stands on the spire (a pillar where a ring starts, the two beside a door) is
 * solid rock down to the bed, and only its top was drawn: he stopped against nothing, and by a door a slab hung in the air. Each is drawn as
 * what blocks him: a buttress of the tower's own stone, a step lighter and mossed, standing ON the ledge he walks with its foot stone and its shadow
 * there, its one side toward him dark, and a capstone at its top (free by a door; under the ledge it carries where a ring starts).
 */
const COLUMN = { /** no wider than this (world px); taller than this */ wide: 100, tall: 120, /** its blocks stand a little past it each side (shares of its
  *  width) */ side: 1 / 30, /** how dark the round's shade gets on it (less than the tower: it stands out), its side's stone and its line */ shade: 0.34,
  flank: 'rgb(65, 82, 72)', /** its cap and its foot stone stand this far past its face (world px) */ lip: 4, /** its shadow on the wall beside it (world px) */ cast: 26, /** its parts in the painting
  *  (tools/art/spire/buttress.py), px: x, y, w, h */ shaft: [0, 0, 150, 720], cap: [160, 0, 196, 60], foot: [160, 70, 180, 48], side_: [364, 0, 70, 720], capSide: [160, 130, 78, 60], footSide: [160, 200, 78, 48], /** its foot stone's
  *  bottom under the walking line, a cap's top under a ledge it carries (world px) */ sunk: 6, under: 26, /** the shadow on the ledge: past its foot
  *  each side, how tall (world px) */ pool: 44, poolH: 24, /** its shaft repeats down after this (world px) */ tile: 360, /** its side is plain stone while it is narrower than this, its blocks drawn whole from the second (world px: squeezed
  *  thinner they were a ribbon of dashes) */ seen: [8, 15] } as const;
interface ColumnPics { shaft: Pic; cap: Pic; foot: Pic; pool: Pic; side: Pic; capSide: Pic; footSide: Pic }
/** its pictures: the shaft one wall tile and the band's overlap down, the cap and the foot stone, and the soft shadow at its foot */
function bakeColumn(): ColumnPics | null {
  const im = paint.buttress;
  if (!im) return null;
  const part = ([x, y, w, h]: readonly [number, number, number, number]) => { const cv = canvas(w, h); cv.getContext('2d')!.drawImage(im, x, y, w, h, 0, 0, w, h); return cv; };
  const H = COLUMN.tile * TS, tall = ([x, y, w, h]: readonly [number, number, number, number]) => { const cv = canvas(w, H + ROCK_BAND.over), g = cv.getContext('2d')!; for (const at of [0, H]) g.drawImage(im, x, y, w, h, 0, at, w, H); return cv; };
  const pool = canvas(128, 32), p = pool.getContext('2d')!;
  p.scale(1, 0.25);
  const soft = p.createRadialGradient(64, 64, 44, 64, 64, 64);
  soft.addColorStop(0, 'rgba(6, 10, 14, 0.8)');
  soft.addColorStop(1, 'rgba(6, 10, 14, 0)');
  p.fillStyle = soft;
  p.fillRect(0, 0, 128, 128);
  return { shaft: pic(tall(COLUMN.shaft)), cap: pic(part(COLUMN.cap)), foot: pic(part(COLUMN.foot)), pool: pic(pool), side: pic(tall(COLUMN.side_)), capSide: pic(part(COLUMN.capSide)), footSide: pic(part(COLUMN.footSide)) };
}
/** a buttress: the block, the floor its foot stands on (null: none, it goes down into the cloud), and is its top free (no ledge over it) */
export interface SpireColumn { x: number; width: number; y: number; floor: number | null; free: boolean }
let columnsOf: readonly SpireLedge[] | null = null, columnsN = -1, columns: SpireColumn[] = [];
const isColumn = (p: SpireLedge) => p.type !== 'fragile' && !p.art && p.width <= COLUMN.wide && (p.height ?? 0) > COLUMN.tall;
/** the blocks drawn as buttresses */
export function spireColumns(ledges: readonly SpireLedge[]): readonly SpireColumn[] {
  if (columnsOf === ledges && columnsN === ledges.length) return columns;
  columnsOf = ledges;
  columnsN = ledges.length;
  const floors = ledges.filter((p) => p.type !== 'fragile' && !p.art && !isColumn(p)), meets = (p: SpireLedge, q: SpireLedge) => p.x <= q.x + q.width + 2 && p.x + p.width >= q.x - 2;
  return (columns = ledges.filter(isColumn).map((q) => {
    const under = floors.filter((p) => p.y > q.y + COLUMN.tall && meets(p, q)).map((p) => p.y);
    return { x: q.x, width: q.width, y: q.y, floor: under.length ? Math.min(...under) : null, free: !floors.some((p) => p.y === q.y && meets(p, q)) };
  }));
}
/** is a face a0..a1 round wide enough from here to be drawn (world px)? Edge on it is a hair of its lit side down the dark of its flank */
const faceSeen = (s: SpireSpec, a0: number, a1: number): boolean => (s.r + s.depth) * (Math.sin(a1) - Math.sin(a0)) >= 4;
/** one of its stones (or its shadow) laid round the spire: `w` x `h` world px, its middle at flat x `mid`, its top at world y `top` */
function layStone(ctx: CanvasRenderingContext2D, s: SpireSpec, v: SpireView, im: Pic, mid: number, w: number, top: number, h: number): void {
  const R = s.r + s.depth, k = v.k, half = Math.PI / 2, x0 = mid - w / 2, a1 = Math.min(half, (x0 + w - v.centre) / s.r), a0 = Math.max(-half, (x0 - v.centre) / s.r);
  if (!faceSeen(s, a0, a1)) return;
  for (let a = a0; a < a1 - 1e-6; ) {
    const b = Math.min(a1, a + sliceWidth(a, R, TILT_SIN, k)), u = ((v.centre + a * s.r - x0) / w) * im.width;
    shearStamp(ctx, im, u, Math.max(0.5, Math.min(im.width - u, ((b - a) * s.r * im.width) / w)), im.height, (v.axis + R * Math.sin(a)) * k, (v.axis + R * Math.sin(b)) * k, (top - v.camY - rise(R, a)) * k, (top - v.camY - rise(R, b)) * k, h * k);
    a = b;
  }
}
/** what a thing's side shows at the turn `a`, from the wall out to `out` px past the ledges' fronts, `h` tall from world y `top` (world px): plain
 *  stone while it is a sliver, its painting (`im`, its rows v0.., lit side out) coming in as it widens */
function sideStone(ctx: CanvasRenderingContext2D, s: SpireSpec, v: SpireView, im: Pic, a: number, out: number, top: number, h: number, plain: string | null = COLUMN.flank, v0 = 0, vh = im.height, band = 0): void {
  const R = s.r + s.depth + out, k = v.k, sin = Math.sin(a), xw = (v.axis + s.r * sin) * k, xf = (v.axis + R * sin) * k, yw = (top - v.camY - rise(s.r, a)) * k, yf = (top - v.camY - rise(R, a)) * k;
  const L = Math.round(Math.min(xw, xf)), w = Math.round(Math.max(xw, xf)) - L, seen = Math.min(1, (w / k - COLUMN.seen[0]) / (COLUMN.seen[1] - COLUMN.seen[0]));
  if (w < 1) return;
  if (plain && seen < 1) {
    ctx.setTransform(1, (xw < xf ? yf - yw : yw - yf) / w, 0, 1, L, xw < xf ? yw : yf);
    ctx.fillStyle = plain;
    ctx.fillRect(0, 0, w, h * k);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }
  if (plain && seen <= 0) return;
  if (plain) ctx.globalAlpha = seen;
  bandStamp(ctx, im, 0, im.width, vh, xw, xf, yw, yf, h * k, v0, band);
  ctx.globalAlpha = 1;
}
/** the ledges' ends as they are seen from the side (their near ends only: the others are behind the slab): the slab's own stone and moss, in
 *  shade, from the wall out to its front, so a ledge at the tower's edge is a slab standing out of it and not a scrap of its front */
function drawLedgeEnds(ctx: CanvasRenderingContext2D, s: SpireSpec, v: SpireView, im: Pic, ledges: readonly SpireLedge[]): void {
  const up = rise(s.r + s.depth, Math.PI / 2);
  for (const l of ledges) {
    if (l.broken || going(l) > 0 || l.y + LEDGE_FACE.h < v.camY || l.y - up > v.camY + v.vh) continue;
    for (const [x, way] of [[l.x, 1], [l.x + l.width, -1]] as const) {
      const a = (x - v.centre) / s.r;
      if (a * way <= LEDGE_END.shows[0] || a * way >= Math.PI / 2) continue;
      ctx.globalAlpha = Math.min(1, (a * way - LEDGE_END.shows[0]) / (LEDGE_END.shows[1] - LEDGE_END.shows[0]));
      sideStone(ctx, s, v, im, a, 0, l.y - LIP.top, LEDGE_FACE.h, null);
      ctx.globalAlpha = 1;
    }
  }
}
/** the buttresses: `feet` false the shafts and caps behind the ledges' fronts, true the foot stones, standing on them, and the free caps */
function drawColumns(ctx: CanvasRenderingContext2D, s: SpireSpec, v: SpireView, pics: ColumnPics, ledges: readonly SpireLedge[], feet: boolean): void {
  const R = s.r + s.depth, k = v.k, half = Math.PI / 2, bed = Math.min(v.camY + v.vh, solidY(s)) + rise(R, half), col = pics.shaft, W = col.width;
  const capW = COLUMN.cap[2] / COLUMN.shaft[2], capH = COLUMN.cap[3] / TS, footW = COLUMN.foot[2] / COLUMN.shaft[2], footH = COLUMN.foot[3] / TS;
  for (const q of spireColumns(ledges)) {
    const p = { x: q.x - q.width * COLUMN.side, width: q.width * (1 + 2 * COLUMN.side) }, mid = q.x + q.width / 2;
    if (mid + q.width < v.centre - half * s.r || mid - q.width > v.centre + half * s.r) continue;
    const capTop = q.free ? q.y : q.y + COLUMN.under, end = q.floor === null ? bed : Math.min(bed, q.floor), y0 = Math.max(capTop + 4, v.camY), dark = COLUMN.shade * Math.min(1, Math.abs((mid - v.centre) / s.r) / half);
    const a0 = Math.max(-half, (p.x - v.centre) / s.r), a1 = Math.min(half, (p.x + p.width - v.centre) / s.r);
    const X = (a: number, r: number) => (v.axis + r * Math.sin(a)) * k;
    if (feet) {
      if (q.floor !== null && q.floor > v.camY - footH && q.floor - footH - rise(R, half) < v.camY + v.vh) {
        layStone(ctx, s, v, pics.pool, mid, p.width + 2 * COLUMN.pool, q.floor + 3 - COLUMN.poolH / 2, COLUMN.poolH);
        if (a0 > 0 || a1 < 0) sideStone(ctx, s, v, pics.footSide, a0 > 0 ? a0 : a1, COLUMN.lip, q.floor + COLUMN.sunk - footH, footH);
        layStone(ctx, s, v, pics.foot, mid, p.width * footW, q.floor + COLUMN.sunk - footH, footH);
      }
      continue;
    }
    if (a1 <= a0 || y0 >= end) continue;
    const top = (y0 - v.camY) * k, h = (end - y0) * k, v0 = ((((y0 - s.ringY) % COLUMN.tile) + COLUMN.tile) % COLUMN.tile) * TS, vh = (end - y0) * TS, band = COLUMN.tile * TS;
    const u = (a: number) => (((v.centre + a * s.r - p.x) / p.width) * W), Y = (a: number, r: number) => top - rise(r, a) * k;
    // (its shadow on the wall to its right: the light is from the upper left)
    const c1 = Math.min(half, a1 + COLUMN.cast / s.r);
    for (let i = 0; i < 4 && a1 < half; i++) {
      const x0 = Math.round(X(a1, s.r)), x1 = Math.round(X(a1 + ((c1 - a1) * (4 - i)) / 4, s.r));
      ctx.fillStyle = 'rgba(6, 10, 14, 0.14)';
      if (x1 > x0) ctx.fillRect(x0, top - rise(s.r, a1) * k, x1 - x0, h);
    }
    // (its side toward him, from the wall out to its face, in shade)
    const near = a0 > 0 ? a0 : a1 < 0 ? a1 : null;
    if (near !== null) sideStone(ctx, s, v, pics.side, near, 0, y0, end - y0, COLUMN.flank, v0, vh, band);
    if (faceSeen(s, a0, a1)) for (let q0 = a0; q0 < a1 - 1e-6; ) {
      const q1 = Math.min(a1, q0 + sliceWidth(q0, R, TILT_SIN, k));
      bandStamp(ctx, col, u(q0), Math.max(0.5, u(q1) - u(q0)), vh, X(q0, R), X(q1, R), Y(q0, R), Y(q1, R), h, v0, band);
      q0 = q1;
    }
    // (the round's own shade over it, by its angle, then its capstone)
    const L = Math.round(X(a0, R)), r1 = Math.round(X(a1, R));
    if (dark > 0.03 && faceSeen(s, a0, a1)) { ctx.fillStyle = `rgba(6, 10, 14, ${dark.toFixed(3)})`; ctx.fillRect(L, top - rise(R, Math.min(Math.abs(a0), Math.abs(a1))) * k, r1 - L, h); }
    if (near !== null && capTop + capH > v.camY) sideStone(ctx, s, v, pics.capSide, near, COLUMN.lip, capTop, capH);
    if (capTop + capH > v.camY) layStone(ctx, s, v, pics.cap, mid, p.width * capW, capTop, capH);
  }
}

/** the stage's ledges as they are drawn: solid ones that lie end to end or over each other on one floor are ONE ledge (a level lays a ring in
 *  pieces, its pillars and catch floors over it: each was drawn on its own, slab over slab, its ends in the middle of the walk); each crumbling
 *  one its own. Worked out once a list of platforms */
let ringsOf: readonly SpireLedge[] | null = null, ringsN = -1, rings: SpireLedge[] = [];
export function drawnLedges(ledges: readonly SpireLedge[], hl?: SpireSpec['herLedge']): readonly SpireLedge[] {
  if (ringsOf === ledges && ringsN === ledges.length) return rings;
  // (her ledge is drawn from its painting, drawHerLedge; a piece with its own picture, a fern's bridge, by its own draw)
  const mine = ledges.filter((p) => !p.art && !(hl && p.y === hl.y && p.x >= hl.x0 - 1 && p.x + p.width <= hl.x1 + 1)), solid = mine.filter((p) => p.type !== 'fragile' && !isColumn(p));
  ringsOf = ledges;
  ringsN = ledges.length;
  // (a buttress is no ledge; the ledge it stands on goes on under it, and the one it carries over it)
  const under = spireColumns(ledges).flatMap((c) => [...(c.free ? [] : [{ x0: c.x, x1: c.x + c.width, y: c.y }]), ...(c.floor === null ? [] : [{ x0: c.x, x1: c.x + c.width, y: c.floor }])]);
  rings = [...joinLedges([...solid.map((p) => ({ x0: p.x, x1: p.x + p.width, y: p.y })), ...under]).map((l) => ({ x: l.x0, y: l.y, width: l.x1 - l.x0 })), ...mine.filter((p) => p.type === 'fragile')];
  return rings;
}

/** THE RINGS HE CLIMBED, seen as he looks down (ENG-SPIREFOOT 2): the strip is flat, so past a ring's stretch its floor is not there, and the
 *  look down near the top went down a bare tower. Every ring's line under this view's own lowest ledge, all the way round, down to the spec's
 *  foot: for the look alone, never in play, where a ledge drawn is a ledge that holds him */
export function belowRings(s: SpireSpec, centre: number, drawn: readonly SpireLedge[]): SpireLedge[] {
  const half = (Math.PI / 2) * s.r * 1.3, here = drawn.filter((l) => l.x < centre + half && l.x + l.width > centre - half).map((l) => l.y), low = here.length ? Math.max(...here) : -Infinity;
  const c = circ(s), x = Math.floor((centre - c) / c) * c, out: SpireLedge[] = [];
  for (let y = s.ringY; y > low + s.ringH / 2; y -= s.ringH) out.push({ x, y, width: 3 * c });
  return out;
}

/** one ledge's slices, its near ones or its far ones (`back`: past the rock's edge), each cut where the lip picture's parts meet, so every
 *  stamp takes one stretch of the painting; `ox`, `oy`: the sheet's own left and top (device px) */
export function stampLedge(ctx: CanvasRenderingContext2D, s: SpireSpec, v: SpireView, img: Pic, pl: SpireLedge, back: boolean, lim: number, shakeY: number, ox: number, oy: number): void {
  const R = s.r + s.depth, k = v.k, h = LEDGE_FACE.h * k, top = pl.y - v.camY - LIP.top, edge = Math.PI / 2;
  for (let side = back ? 0 : 2; side < (back ? 2 : 3); side++) {
    // (the back: its left part, then its right; the front in one)
    const lo = side === 1 ? edge : side === 0 ? -lim : -edge, hi = side === 0 ? -edge : side === 1 ? lim : edge;
    const a0 = Math.max(lo, (pl.x - v.centre) / s.r), a1 = Math.min(hi, (pl.x + pl.width - v.centre) / s.r);
    for (let c0 = a0; c0 < a1 - 1e-6; ) {
      const c1 = c0 + Math.min(a1 - c0, sliceWidth(c0, R, TILT_SIN, k)), e1 = v.centre + c1 * s.r - pl.x;
      let d = v.centre + c0 * s.r - pl.x;
      c0 = c1;
      while (d < e1 - 1e-6) {
        lipAt(d, pl.width, lipOut);
        const e = Math.min(e1, Math.max(lipOut.end, d + 0.01)), ca = (pl.x + d - v.centre) / s.r, cb = (pl.x + e - v.centre) / s.r;
        // (sheared to the curve's own height at its two sides: the lip's top, its moss and its joints run on smooth round the spire; the
        //  lead's send-back 12-19)
        shearStamp(ctx, img, lipOut.u, Math.max(0.5, (e - d) * lipOut.per), img.height, (v.axis + R * Math.sin(ca)) * k - ox, (v.axis + R * Math.sin(cb)) * k - ox,
          (top - rise(R, ca)) * k + shakeY - oy, (top - rise(R, cb)) * k + shakeY - oy, h);
        d = e;
      }
    }
  }
}

/** a ring's near ledges laid round and shaded on a sheet of their own (one a floor in view): one smooth strip of shade over them, inside
 *  their own shape. Laid again only when the spire has turned or one of them is crumbling */
interface RingSheet { cv: HTMLCanvasElement; g: CanvasRenderingContext2D; y: number; centre: number; k: number; axis: number; list: readonly SpireLedge[] | null; whole: number; used: boolean }
const sheets: RingSheet[] = [];
/** a crumbling ledge: how far gone (0..1) */
const going = (pl: SpireLedge): number => (pl.fragileTimer === undefined ? 0 : Math.max(0, Math.min(1, 1 - pl.fragileTimer / (pl.crumbleAfter ?? pl.hold ?? CRUMBLE.hold))));

/** one pass of the ledges: 'back' draws the slices past the rock's edge (before the rock), 'front' the rest (after it) */
function drawLedges(ctx: CanvasRenderingContext2D, s: SpireSpec, v: SpireView, b: Baked, lips: Pic[], ledges: readonly SpireLedge[], back: boolean): void {
  const lim = lipLimit(s, s.depth), R = s.r + s.depth, k = v.k;
  // (a ledge's far lip stands this much higher than its front: it is drawn from the moment that shows at the view's foot, so no ledge pops
  //  in there as the view comes down on it)
  const up = LIP.top + rise(R, lim), reach = (back ? lim : Math.PI / 2) * s.r;
  const seen = (pl: SpireLedge) => !pl.broken && pl.y + LEDGE_FACE.h >= v.camY && pl.y - up <= v.camY + v.vh && pl.x < v.centre + reach && pl.x + pl.width > v.centre - reach;
  if (back) {
    for (const pl of ledges) if (seen(pl)) stampLedge(ctx, s, v, lips[2], pl, true, lim, 0, 0, 0);
    return;
  }
  for (const q of sheets) q.used = false;
  const L = Math.round((v.axis - R) * k) - 1, w = Math.round((v.axis + R) * k) + 1 - L, over = Math.ceil((LIP.top + rise(R, Math.PI / 2) + CRUMBLE.shake) * k) + 1, h = over + Math.ceil((LEDGE_FACE.h + CRUMBLE.shake) * k) + 1;
  for (const pl of ledges) {
    if (!seen(pl) || sheets.some((q) => q.used && q.y === pl.y)) continue;
    let q = sheets.find((t) => !t.used && t.y === pl.y) ?? sheets.find((t) => !t.used);
    if (!q) { const cv = canvas(w, h); sheets.push(q = { cv, g: cv.getContext('2d')!, y: NaN, centre: NaN, k: 0, axis: 0, list: null, whole: -1, used: false }); }
    q.used = true;
    // (its floor at the front on a whole px, as the wall's line is)
    let moving = false, whole = 0;
    for (const o of ledges) if (o.y === pl.y && seen(o)) { whole++; if (o.fragileTimer !== undefined) moving = true; }
    if (moving || q.y !== pl.y || q.centre !== v.centre || q.k !== k || q.axis !== v.axis || q.list !== ledges || q.whole !== whole || q.cv.width !== w || q.cv.height !== h) {
      if (q.cv.width !== w || q.cv.height !== h) { q.cv.width = w; q.cv.height = h; }
      q.y = pl.y; q.centre = v.centre; q.k = k; q.axis = v.axis; q.list = ledges; q.whole = moving ? -1 : whole;
      q.g.setTransform(1, 0, 0, 1, 0, 0);
      q.g.clearRect(0, 0, w, h);
      q.g.imageSmoothingQuality = 'low';
      for (const o of ledges) {
        if (o.y !== pl.y || !seen(o)) continue;
        // (a crumbling ledge going shakes and is a shade darker)
        const go = going(o);
        stampLedge(q.g, s, v, lips[go > 0 ? 1 : 0], o, false, lim, go > 0 ? Math.sin((v.t ?? 0) * 83) * CRUMBLE.shake * go * k : 0, L, (pl.y - v.camY) * k - over);
      }
      q.g.globalCompositeOperation = 'source-atop';
      q.g.imageSmoothingEnabled = false;
      q.g.drawImage(shadeRow('lip', w - 2), 0, 0, w - 2, 1, 1, 0, w - 2, h);
      q.g.imageSmoothingEnabled = true;
      q.g.globalCompositeOperation = 'source-over';
    }
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(q.cv, L, Math.round((pl.y - v.camY) * k) - over);
    ctx.imageSmoothingEnabled = true;
  }
}

/**
 * Clip the next draws to the view outside the rock (CSS px, the caller's own transform): the rock is opaque, so the backdrop under it is
 * never drawn (PERFORMANCE-RULES §2.5; one clip of up to three rectangles a frame), and neither is what the bank of cloud at its foot
 * covers whole (spireFoot.ts solidY, where the rock stops); `shows`: and only in these stretches of it, top to
 * bottom (spireFoot.ts farCloudShows). The caller restores.
 */
export function clipOutsideRock(ctx: CanvasRenderingContext2D, s: SpireSpec, axis: number, camY: number, vw: number, vh: number, shows: ReadonlyArray<readonly [number, number]> = [[0, vh]]): void {
  const x0 = axis - s.r + 1, x1 = axis + s.r - 1, y0 = Math.max(0, s.top - camY + 1), y1 = Math.max(0, Math.min(vh, solidY(s) - camY + 1));
  ctx.beginPath();
  for (const [a, to] of shows) {
    const b = Math.min(to, y1);
    if (b <= a) continue;
    if (x1 <= x0 || b <= y0) { ctx.rect(0, a, vw, b - a); continue; }
    ctx.rect(0, a, x0, b - a);
    ctx.rect(x1, a, vw - x1, b - a);
    if (y0 > a) ctx.rect(x0, a, x1 - x0, y0 - a);
  }
  ctx.clip();
}

/**
 * One picture laid round the rock's face (radius r) over the front half, in slices sheared to the curve's height at their two sides, so its
 * courses and joints run on round, never stair-stepped (the lead's send-back 12-19; ENG-49A's first proof stamped them square). Its rows
 * v0..v0+vh (px) are drawn from `top` (device px, at the front) `H` device px tall, out to the angle `lim` each side. Its columns are the strip's (stripU), the picture C round.
 */
function stampRound(ctx: CanvasRenderingContext2D, s: SpireSpec, v: SpireView, img: Pic, top: number, H: number, v0: number, vh: number, lim = Math.PI / 2): void {
  const W = img.width, k = v.k, wide = (a: number, b: number) => Math.round(rx(s, v, a)) < Math.round(rx(s, v, b));
  for (let a0 = -lim; a0 < lim - 1e-6; ) {
    const a1 = Math.min(lim, a0 + sliceWidth(a0, s.r, TILT_SIN, k));
    // (a slice no px wide on the screen is not drawn: the last one stood a px out past the rock's right edge, with no shade on it)
    if (!wide(a0, a1)) { a0 = a1; continue; }
    const u0 = (stripU(s, v.centre + a0 * s.r) / circ(s)) * W, uw = ((a1 - a0) * s.r * W) / circ(s), yA = ry(s, v, top, a0), yB = ry(s, v, top, a1);
    if (u0 + uw <= W) shearStamp(ctx, img, u0, uw, vh, rx(s, v, a0), rx(s, v, a1), yA, yB, H, v0);
    else {
      // (the strip's own seam: the slice is cut in two at it, each part to its share of the angle)
      const w1 = W - u0, am = a0 + ((a1 - a0) * w1) / uw, ym = ry(s, v, top, am);
      if (w1 > 0.01 && wide(a0, am)) shearStamp(ctx, img, u0, w1, vh, rx(s, v, a0), rx(s, v, am), yA, ym, H, v0);
      if (uw - w1 > 0.01 && wide(am, a1)) shearStamp(ctx, img, 0, uw - w1, vh, rx(s, v, am), rx(s, v, a1), ym, yB, H, v0);
    }
    a0 = a1;
  }
}

/** a canvas's own view of the spire (the crown's; reused: no allocation in a frame) */
const roundView: SpireView = { centre: 0, camY: 0, axis: 0, vw: 0, vh: 0, k: 1 };

/** where the wall's line at `ringY` (and every WALL_H from it) lies on the screen, for this view: the device px of the line nearest the view's
 *  middle, on the whole px nearest its own place, so the wall moves with the view a whole px at a time and never crawls; and the scale its rows
 *  are drawn at, WALL_H on the nearest whole number of px */
export function wallLine(ringY: number, camY: number, vh: number, k: number): { line: number; at: number; per: number } {
  const line = ringY + Math.round((camY + vh / 2 - ringY) / WALL_H) * WALL_H;
  return { line, at: Math.round((line - camY) * k), per: Math.round(WALL_H * k) / WALL_H };
}

/** the skin's rows from y0 to y1 (world px) laid round, the row y0 at `top` (device px, at the front): each part's own rows, the next stamped over
 *  what the last ran on under it. Under the skin's end (only while the cloud's picture is not in yet) its last WALL_H goes on */
function layRows(ctx: CanvasRenderingContext2D, s: SpireSpec, v: SpireView, skin: Skin, y0: number, y1: number, top: number, per: number, lim?: number): void {
  for (let y = y0; y < y1 - 1e-6; ) {
    const at = y < skin.end ? y : y - Math.ceil((y - skin.end + 1e-6) / WALL_H) * WALL_H, p = skin.parts.find((q) => at < q.y1)!, tall = Math.min(p.y1 - at, y1 - y), more = Math.min(ROCK_BAND.over / TS, y1 - y - tall);
    stampRound(ctx, s, v, p.pic, top + (y - y0) * per, (tall + more) * per, (at - p.y0) * TS, (tall + more) * TS, lim);
    y += tall;
  }
}

/** the wall's rows as they lay on the view, kept while the tower stands still (he stands, climbs, hops: only the view's height moves): `y` is
 *  its top row, device px from the wall's line at `ringY`; `more` px kept past the view each way, for the view's own small moves */
interface StillWall { cv: HTMLCanvasElement; g: CanvasRenderingContext2D; of: Skin | null; centre: number; k: number; axis: number; y: number }
const STILL = { more: 160 } as const;
let still: StillWall | null = null;
/** the last frame's turn: the same one again, and the tower stands still */
const turnWas = { centre: NaN, k: 0, axis: 0 };
/**
 * The wall from yA to yB (world px; yA is the rock's top where that is in the view) between L and Rr (device px): the rows in view of the
 * tower's skin laid round straight onto the frame, then ONE strip of the round's shade over them. A frame that turns the tower pays for each px
 * once. One that does not copies the same rows, laid once by the same call on a sheet a whole number of px away: px for px the same, so nothing
 * shifts as he stops (spireFoot.test.ts; tools/stopdiff.mjs reads both back from the real paintings).
 */
function drawWall(ctx: CanvasRenderingContext2D, s: SpireSpec, v: SpireView, b: Baked, L: number, Rr: number, yB: number): void {
  const k = v.k, lift = s.r * TILT_SIN, { line, at, per } = wallLine(s.ringY, v.camY, v.vh, k), end = Math.min(Math.round((yB - v.camY) * k), Math.ceil(v.vh * k)), topPx = (s.top - v.camY) * k;
  // (where the line at ringY itself lies, a whole px as every tile's line is; and a sheet's rows from px p0 to p1 of it, its top row at `on`: from
  //  the rock's top, or a whole row of the skin, on down past p1 by the most a side is lifted)
  const ring = at - Math.round((line - s.ringY) * per), w = Rr - L;
  const lay = (g: CanvasRenderingContext2D, u: SpireView, p0: number, p1: number, on: number) => {
    const y0 = Math.max(s.top, s.ringY + Math.floor((p0 / per) * TS) / TS);
    layRows(g, s, u, b.skin, y0, s.ringY + p1 / per + lift + 2, on + (y0 - s.ringY) * per - p0, per);
  };
  const stands = turnWas.centre === v.centre && turnWas.k === k && turnWas.axis === v.axis;
  turnWas.centre = v.centre;
  turnWas.k = k;
  turnWas.axis = v.axis;
  if (!stands) lay(ctx, v, -ring, end - ring, 0);
  else {
    const h = Math.ceil(v.vh * k) + 2 * STILL.more;
    if (!still) { const cv = canvas(w, h); still = { cv, g: cv.getContext('2d')!, of: null, centre: NaN, k, axis: 0, y: 0 }; }
    const q = still;
    if (q.of !== b.skin || q.centre !== v.centre || q.k !== k || q.axis !== v.axis || q.cv.width !== w || q.cv.height !== h || -ring < q.y || end - ring > q.y + h) {
      if (q.cv.width !== w || q.cv.height !== h) { q.cv.width = w; q.cv.height = h; }
      q.of = b.skin; q.centre = roundView.centre = v.centre; q.k = roundView.k = k; q.axis = v.axis; q.y = -ring - STILL.more;
      roundView.axis = v.axis - L / k;
      q.g.setTransform(1, 0, 0, 1, 0, 0);
      q.g.clearRect(0, 0, w, h);
      q.g.imageSmoothingQuality = 'low';
      lay(q.g, roundView, q.y, q.y + h, 0);
    }
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(q.cv, 0, -ring - q.y, w, end, L, 0, w, end);
    ctx.imageSmoothingEnabled = true;
  }
  const S0 = topPx > 0 ? Math.round(topPx - lift * k) : 0;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(shadeRow('rock', w), 0, 0, w, 1, L, S0, w, end - S0);
  ctx.imageSmoothingEnabled = true;
}

/** the crown as the view sees it now, laid round and shaded once a turn as the wall's tile is, on a clear canvas: the wall's own stone behind
 *  its ragged foot, then the crown, then one strip of the round shading over both, inside their own shape */
interface CrownTile { cv: HTMLCanvasElement; g: CanvasRenderingContext2D; centre: number; k: number; axis: number; of: Pic | null }
let crownTile: CrownTile | null = null;
function drawCrown(ctx: CanvasRenderingContext2D, s: SpireSpec, v: SpireView, b: Baked, crown: Pic, L: number, w: number): void {
  const k = v.k, lift = s.r * TILT_SIN, ch = crown.height / TS;
  // (on the canvas: the wall's top at the front, on a whole px, the crown's foot under it and its lifted sides' top over it)
  const at = Math.ceil((ch - CROWN.foot + lift) * k) + 1, h = at + Math.ceil(CROWN.foot * k) + 1;
  if (!crownTile || crownTile.cv.width !== w || crownTile.cv.height !== h) {
    const cv = crownTile?.cv ?? canvas(w, h);
    cv.width = w;
    cv.height = h;
    crownTile = { cv, g: cv.getContext('2d')!, centre: NaN, k, axis: v.axis, of: null };
  }
  const t = crownTile, g = t.g;
  if (t.centre !== v.centre || t.k !== k || t.axis !== v.axis || t.of !== crown) {
    t.centre = roundView.centre = v.centre;
    t.k = roundView.k = k;
    t.axis = v.axis;
    t.of = crown;
    roundView.axis = v.axis - L / k;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, w, h);
    g.imageSmoothingQuality = 'low';
    const up = CROWN.behind;
    layRows(g, s, roundView, b.skin, s.top - up, s.top + 2, at - up * k, k, CROWN.limb);
    stampRound(g, s, roundView, crown, at - (ch - CROWN.foot) * k, ch * k, 0, crown.height, CROWN.limb);
    g.globalCompositeOperation = 'source-atop';
    g.imageSmoothingEnabled = false;
    g.drawImage(shadeRow('rock', w), 0, 0, w, 1, 0, 0, w, h);
    g.imageSmoothingEnabled = true;
    g.globalCompositeOperation = 'source-over';
  }
  // (on whole px, one to one, as the wall's sheet is)
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(t.cv, L, Math.round((s.top - v.camY) * k) - at);
  ctx.imageSmoothingEnabled = true;
}

/** the ledges with the rings below, worked out once a look (the view stands still round the tower while he looks) */
let lookOf: readonly SpireLedge[] | null = null, lookAt = NaN, lookAll: readonly SpireLedge[] = [];
function lookLedges(s: SpireSpec, centre: number, own: readonly SpireLedge[]): readonly SpireLedge[] {
  if (lookOf !== own || lookAt !== centre) { lookOf = own; lookAt = centre; lookAll = [...own, ...belowRings(s, centre, own)]; }
  return lookAll;
}

/** the rock's colour while its painting loads (the first frames of a spire stage only) */
const ROCK_WAIT = 'rgb(62, 78, 72)';

/**
 * The spire, the frame's whole middle layer: its ledges' far lips, the rock in slices with its shading, its crown at the top, then its
 * ledges' fronts. Drawn in device px (it sets its own transform and puts the caller's back). `ledges` are the stage's ledges (flat, every
 * turn's copy).
 */
export function drawSpire(ctx: CanvasRenderingContext2D, s: SpireSpec, v: SpireView, ledges: readonly SpireLedge[]): void {
  warmSpireArt();
  const b = bake(s), k = v.k;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  // (every picture here is drawn near its own size: the cheap smoothing, PERFORMANCE-RULES §2.8)
  ctx.imageSmoothingQuality = 'low';
  const own = drawnLedges(ledges, s.herLedge), drawn = v.look ? lookLedges(s, v.centre, own) : own;
  if (b?.ledges) drawLedges(ctx, s, v, b, b.ledges, drawn, true);
  const lift = s.r * TILT_SIN;
  const yA = Math.max(v.camY, s.top), yB = Math.min(v.camY + v.vh + lift, solidY(s));
  if (yB > yA) {
    const L = Math.round((v.axis - s.r) * k), Rr = Math.round((v.axis + s.r) * k);
    if (!b) {
      const S0 = Math.round((yA - v.camY - lift) * k), S1 = Math.round((yB - v.camY) * k);
      ctx.fillStyle = ROCK_WAIT;
      ctx.fillRect(L, S0, Rr - L, S1 - S0);
    } else drawWall(ctx, s, v, b, L, Rr, yB);
  }
  // (the crown: its foot CROWN.foot over the wall's top, on its lowest course, never a fade into the wall)
  if (b?.crown) {
    const cTop = s.top + CROWN.foot - b.crown.height / TS;
    if (cTop - lift < v.camY + v.vh && s.top + CROWN.foot > v.camY) drawCrown(ctx, s, v, b, b.crown, Math.round((v.axis - s.r) * k), Math.round((v.axis + s.r) * k) - Math.round((v.axis - s.r) * k));
  }
  if (b?.column) drawColumns(ctx, s, v, b.column, ledges, false);
  if (b?.ledges) drawLedges(ctx, s, v, b, b.ledges, drawn, false);
  if (b?.ledgeEnd) drawLedgeEnds(ctx, s, v, b.ledgeEnd, drawn);
  if (b?.column) drawColumns(ctx, s, v, b.column, ledges, true);
  if (s.herLedge) drawHerLedge(ctx, s, v, s.herLedge);
  // (the bank of cloud its foot stands in, in front of the rock and its lowest ring's face: spireFoot.ts)
  ctx.setTransform(k, 0, 0, k, 0, 0);
  drawSpireFoot(ctx, s, v.centre - v.axis, v.camY, v.vw, v.vh, v.t ?? 0, k);
  ctx.restore();
}

/** her ledge's painting (at 2x: 1077 x 390, its walking line 202 px from its top), loaded once */
const HER = { url: new URL('../../assets/w4-49/her-ledge.webp', import.meta.url).href, w: 539, h: 195, walk: 101 } as const;
let herPic: HTMLImageElement | null = null, herStarted = false;
function herLedgePic(): HTMLImageElement | null {
  if (!herStarted && typeof Image !== 'undefined') {
    herStarted = true;
    const im = new Image();
    im.onload = () => { herPic = im; };
    im.src = HER.url;
  }
  return herPic;
}

/**
 * Her ledge round the spire: the painting stretched over its floor (x0..x1), its walking line on the floor, drawn in slices sheared to the
 * curve at the ledges' depth, the front half only (its far end turns away behind the rock). Device px, as drawSpire.
 */
function drawHerLedge(ctx: CanvasRenderingContext2D, s: SpireSpec, v: SpireView, hl: { x0: number; x1: number; y: number }): void {
  const im = herLedgePic();
  if (!im) return;
  const R = s.r + s.depth, k = v.k, top = hl.y - HER.walk;
  if (top + HER.h < v.camY || top - rise(R, Math.PI / 2) > v.camY + v.vh) return;
  let a0 = (hl.x0 - v.centre) / s.r, a1 = (hl.x1 - v.centre) / s.r;
  if (a1 < -Math.PI / 2 || a0 > Math.PI / 2) return;
  a0 = Math.max(a0, -Math.PI / 2);
  a1 = Math.min(a1, Math.PI / 2);
  const span = hl.x1 - hl.x0, H = HER.h * k;
  for (let c0 = a0; c0 < a1 - 1e-6; ) {
    const da = Math.min(a1 - c0, sliceWidth(c0, R, TILT_SIN, k)), c1 = c0 + da;
    const fx0 = v.centre + c0 * s.r, fx1 = v.centre + c1 * s.r;
    const u = ((fx0 - hl.x0) / span) * im.naturalWidth, uw = Math.max(0.5, ((fx1 - fx0) / span) * im.naturalWidth);
    const yA = (top - v.camY - rise(R, c0)) * k, yB = (top - v.camY - rise(R, c1)) * k;
    shearStamp(ctx, im, u, uw, im.naturalHeight, (v.axis + R * Math.sin(c0)) * k, (v.axis + R * Math.sin(c1)) * k, yA, yB, H);
    c0 = c1;
  }
}
