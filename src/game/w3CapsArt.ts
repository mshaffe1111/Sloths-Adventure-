/**
 * World 3's painted caps and the climb-down trunk top (KIT-W3a-ak, 12-02; ART-W3CAP-c's cuts, packed by tools/art/w3caps/pack.py into
 * one sheet, src/assets/kits/w3caps.webp):
 *   - drawW3Cap: a glowing grotto cap over a World 3 shelf of style 'fungus_shelf' (the shelf hops, w3.ts w3ShelfHops): capS, capM or
 *     capW by the shelf's width (each cut's walk line on the shelf's top, its walk span on the shelf's width), its 3-slice stalk under it
 *     grown down to whatever surface is below (head | the tile repeated, the last cropped | the foot on the surface; a drop shorter than
 *     head + foot draws the two squashed to it: the rule in each stalk's catalog row, CATALOG-MASTER w3-cap#cap*-stalk).
 *   - drawTrunkTop: w3-trunktop#topA (the lead's pick) at the top of a trunk that goes DOWN through a floor (R-165.663, Matt on 3-1: "I
 *     didn't know that there was things you had to climb down"): its floor line on the floor's top, its trunk centre on the climb's x,
 *     drawn over the floor and under Pokey, so a way-down trunk reads as a snapped hollow trunk going on down, never a stump; with a small
 *     teal glow breathing inside its hole (a code-drawn touch, STAGE-RULES §4).
 * Nothing is drawn until the sheet is in (stagePreload 'w3-caps'); the kit's branch and trunk stand in until then.
 */
import { trackAtlas } from './atlasLoader.ts';
import type { Platform } from './types.ts';
import { W3CAPS_CPU, W3CAPS_FRAMES, W3CAPS_URL, type W3CapFrame } from './w3CapsData.ts';
import { capDarkPx } from './humArtData.ts';

let img: HTMLImageElement | null = null;
let ready = false;
/** the sheet DIMMED (a lit cap's warning and its sunk look: capDarkPx), baked once as the sheet comes in, never in a frame */
let darkSheet: HTMLCanvasElement | null = null;
function bakeDark(im: HTMLImageElement): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const cv = document.createElement('canvas');
  cv.width = im.naturalWidth || im.width;
  cv.height = im.naturalHeight || im.height;
  const c = cv.getContext('2d');
  if (!c) return null;
  c.drawImage(im, 0, 0);
  try {
    const d = c.getImageData(0, 0, cv.width, cv.height);
    const a = d.data;
    for (let i = 0; i < a.length; i += 4) {
      if (!a[i + 3]) continue;
      const [r, g, b] = capDarkPx(a[i], a[i + 1], a[i + 2]);
      a[i] = r; a[i + 1] = g; a[i + 2] = b;
    }
    c.putImageData(d, 0, 0);
  } catch {
    return null;
  }
  return cv;
}

/** start the sheet loading (stagePreload 'w3-caps'); true once it is in */
export function w3CapsReady(): boolean {
  if (!img && typeof Image !== 'undefined') {
    const im = new Image();
    img = im;
    // (and the hollow's glow is baked as the sheet comes in, with the stage's load: never in a frame of play, holeGlowPics)
    trackAtlas(im, W3CAPS_URL, () => { ready = true; holeGlowPics(); darkSheet = bakeDark(im); }, () => { img = null; }, () => { img = null; ready = false; darkSheet = null; });
  }
  return ready && !!img;
}

const CAPS = ['capS', 'capM', 'capW'] as const;
/** the cap whose walk span is nearest the shelf's width (each cut's catalog footing: capS 130, capM 192, capW 243 world px) */
export function capFor(width: number): (typeof CAPS)[number] {
  let best: (typeof CAPS)[number] = 'capS', d = Infinity;
  for (const k of CAPS) {
    const f = W3CAPS_FRAMES[k];
    const span = (f.walkX1! - f.walkX0!) / W3CAPS_CPU;
    if (Math.abs(span - width) < d) { d = Math.abs(span - width); best = k; }
  }
  return best;
}

/** where a cap over shelf `p` draws (world px): its box, its scale, its stalk's centre x */
export function capBox(p: Pick<Platform, 'x' | 'y' | 'width'>): { k: (typeof CAPS)[number]; x: number; y: number; w: number; h: number; s: number; stalkX: number } {
  const k = capFor(p.width);
  const f = W3CAPS_FRAMES[k];
  const s = p.width / ((f.walkX1! - f.walkX0!) / W3CAPS_CPU);
  const x = p.x - (f.walkX0! / W3CAPS_CPU) * s;
  const y = p.y - (f.walkY! / W3CAPS_CPU) * s;
  const st = W3CAPS_FRAMES[`${k}Stalk`];
  return { k, x, y, w: (f.w / W3CAPS_CPU) * s, h: (f.h / W3CAPS_CPU) * s, s, stalkX: x + (st.cx! / W3CAPS_CPU) * s };
}

/** a stalk's three slices drawn from `top` down to `bottom` (world px), centred on `cx`; squashed head and foot when the drop is short */
function drawStalk(ctx: CanvasRenderingContext2D, f: W3CapFrame, cx: number, top: number, bottom: number, s: number, src: CanvasImageSource = img!): void {
  const [h0, t0, f0] = f.slices!;
  const w = (f.w / W3CAPS_CPU) * s;
  const x = cx - w / 2;
  const L = bottom - top;
  if (L <= 0) return;
  const head = (h0 / W3CAPS_CPU) * s, tile = (t0 / W3CAPS_CPU) * s, foot = (f0 / W3CAPS_CPU) * s;
  if (L <= head + foot) {
    const k = L / (head + foot);
    ctx.drawImage(src, f.x, f.y, f.w, h0, x, top, w, head * k);
    ctx.drawImage(src, f.x, f.y + h0 + t0, f.w, f0, x, top + head * k, w, foot * k);
    return;
  }
  ctx.drawImage(src, f.x, f.y, f.w, h0, x, top, w, head);
  // (the tile repeated down, the last one cropped from its top so the foot meets the surface whole)
  let y = top + head;
  const end = bottom - foot;
  while (y < end - 0.5) {
    const part = Math.min(tile, end - y);
    ctx.drawImage(src, f.x, f.y + h0, f.w, t0 * (part / tile), x, y, w, part + 0.5);
    y += part;
  }
  ctx.drawImage(src, f.x, f.y + h0 + t0, f.w, f0, x, end, w, foot);
}

/**
 * One cap over World 3 shelf `p`, its stalk down to the surface `floor` (the top of whatever is under the stalk: a shelf, a bank, a hurt
 * bed's floor or water; the caller finds it; undefined: the stalk stops `most` px under the cap). False until the sheet is in.
 */
export function drawW3Cap(ctx: CanvasRenderingContext2D, p: Pick<Platform, 'x' | 'y' | 'width'>, floor: number | undefined, most = 700): boolean {
  if (!w3CapsReady()) return false;
  const b = capBox(p);
  const f = W3CAPS_FRAMES[b.k];
  const st = W3CAPS_FRAMES[`${b.k}Stalk`];
  // (the stalk's top row meets the cap box's bottom row: drawn first, under the cap; its foot a few px into the surface it grows from)
  const top = b.y + b.h - 2;
  const bottom = floor !== undefined && floor > top ? floor + 4 : top + most;
  drawStalk(ctx, st, b.stalkX, top, bottom, 1);
  ctx.drawImage(img!, f.x, f.y, f.w, f.h, b.x, b.y, b.w, b.h);
  return true;
}

/** a lit cap's numbers: how far a SUNK cap is drawn under its place (px: under the water line, its rim just showing), how far its shiver
 *  shakes it at its warning's end (px), and how long the dim takes to come in over the warning (a share of it) */
export const LIT_CAP = { sink: 18, shake: 2.2 } as const;

/** what a lit cap shows (3-4's lit cap: barRows.ts 'caps', a beat pad that keeps the stage bar; padPiece.ts brickNow): LIT while it holds
 *  and its clock is quiet; DIMMING to dark through its warning ('the dim is the warning': lit caps hold, dim ones don't), shivering; SUNK
 *  while its clock is on ('gone'). `dark`: the dim's share (0 lit, 1 dark) */
export function litCapLook(now: { solid: boolean; tell: number }): { state: 'lit' | 'dark' | 'sunk'; dark: number } {
  if (!now.solid) return { state: 'sunk', dark: 1 };
  if (now.tell <= 0) return { state: 'lit', dark: 0 };
  return { state: now.tell >= 0.999 ? 'dark' : 'lit', dark: Math.min(1, now.tell) };
}

/**
 * A LIT CAP over its beat pad `p` (world px), drawn with World 3's painted cap (the cap nearest its width, as 3-1 draws its shelf hops:
 * capBox), its stalk down to the water (`water`: the stage's water line under it; none: the stalk stops `most` px down). LIT as painted;
 * through its warning it DIMS (its baked dark sheet laid over it, coming in by the tell) and shivers; SUNK, the dark cap drawn LIT_CAP.sink
 * px lower, cut at the water line, with `ripple` drawn where it went under (World 2's pad ripple, riverArt.ts). False until the sheet is in.
 */
export function drawLitCap(ctx: CanvasRenderingContext2D, p: Pick<Platform, 'x' | 'y' | 'width'>, water: number | undefined, now: { solid: boolean; tell: number }, t: number, ripple: (cx: number, surfaceY: number, w: number) => void, most = 700): boolean {
  if (!w3CapsReady()) return false;
  const b = capBox(p);
  const f = W3CAPS_FRAMES[b.k];
  const st = W3CAPS_FRAMES[`${b.k}Stalk`];
  const look = litCapLook(now);
  const dark = darkSheet;
  const lay = (src: CanvasImageSource, dx: number, dy: number) => {
    const top = b.y + b.h - 2 + dy;
    const bottom = water !== undefined && water > top ? water + 4 : top + most;
    drawStalk(ctx, st, b.stalkX + dx, top, bottom, 1, src);
    ctx.drawImage(src, f.x, f.y, f.w, f.h, b.x + dx, b.y + dy, b.w, b.h);
  };
  if (look.state === 'sunk') {
    // (cut at the water line: a rect clip, one a sunk cap; under no water, cut at its own walk line)
    const line = water ?? p.y + LIT_CAP.sink;
    ctx.save();
    ctx.beginPath();
    ctx.rect(b.x - 20, b.y - 40, b.w + 40, line - (b.y - 40));
    ctx.clip();
    ctx.globalAlpha = 0.85;
    lay(dark ?? img!, 0, LIT_CAP.sink);
    ctx.restore();
    if (water !== undefined) ripple(p.x + p.width / 2, water, p.width * 1.1);
    return true;
  }
  const shake = look.dark > 0 ? Math.sin(t * 38 + p.x) * LIT_CAP.shake * look.dark : 0;
  if (look.dark >= 0.999 && dark) lay(dark, shake, 0);
  else {
    lay(img!, shake, 0);
    if (look.dark > 0 && dark) {
      ctx.save();
      ctx.globalAlpha = look.dark;
      lay(dark, shake, 0);
      ctx.restore();
    }
  }
  return true;
}

/** the trunk top's box (world px) for a trunk at `x` through a floor whose top is `floorY` */
export function trunkTopBox(x: number, floorY: number): { x: number; y: number; w: number; h: number; holeY: number } {
  const f = W3CAPS_FRAMES.topA;
  const w = f.w / W3CAPS_CPU, h = f.h / W3CAPS_CPU;
  // (the hollow's middle in the cut: about 80 cut px from its top, on the trunk's centre line)
  return { x: x - f.cx! / W3CAPS_CPU, y: floorY - f.floorY! / W3CAPS_CPU, w, h, holeY: floorY - (f.floorY! - 80) / W3CAPS_CPU };
}

/** the hollow's glow at its weakest (k 0) and strongest (k 1): its radius, and the light's strength at its middle and half way out */
const HOLE_GLOW = { r: [15, 18], mid: [0.55, 0.8], half: [0.3, 0.45], res: 2 } as const;
/** the glow's two pictures, weakest and strongest, baked ONCE (a radial gradient each, made here and never in a frame); null where there
 *  is no canvas to bake on */
let holeGlow: [HTMLCanvasElement, HTMLCanvasElement] | null | undefined;
function holeGlowPics(): [HTMLCanvasElement, HTMLCanvasElement] | null {
  if (holeGlow !== undefined) return holeGlow;
  if (typeof document === 'undefined') return (holeGlow = null);
  const R = HOLE_GLOW.r[1], px = R * 2 * HOLE_GLOW.res;
  const one = (i: 0 | 1): HTMLCanvasElement | null => {
    const cv = document.createElement('canvas');
    cv.width = px; cv.height = px;
    const c = cv.getContext('2d');
    if (!c) return null;
    c.setTransform(HOLE_GLOW.res, 0, 0, HOLE_GLOW.res, 0, 0);
    const r = HOLE_GLOW.r[i];
    const g = c.createRadialGradient(R, R, 1, R, R, r);
    g.addColorStop(0, `rgba(150, 255, 240, ${HOLE_GLOW.mid[i]})`);
    g.addColorStop(0.5, `rgba(60, 220, 210, ${HOLE_GLOW.half[i]})`);
    g.addColorStop(1, 'rgba(40, 200, 200, 0)');
    c.fillStyle = g;
    c.fillRect(R - r, R - r, r * 2, r * 2);
    return cv;
  };
  const weak = one(0), strong = one(1);
  return (holeGlow = weak && strong ? [weak, strong] : null);
}

/** the climb-down trunk top at (x, floorY), with its hole's teal glow breathing (`time` s; `seed` staggers trunks). False until the sheet is in */
export function drawTrunkTop(ctx: CanvasRenderingContext2D, x: number, floorY: number, time: number, seed: number): boolean {
  if (!w3CapsReady()) return false;
  const f = W3CAPS_FRAMES.topA;
  const b = trunkTopBox(x, floorY);
  ctx.drawImage(img!, f.x, f.y, f.w, f.h, b.x, b.y, b.w, b.h);
  // (the teal glow inside the hollow: a soft breathing light, as the hole's rim is lit in the cut)
  // (NO GRADIENT IN A FRAME, ENG-31FIX 12-05 (PERFORMANCE-RULES §8.1; ENG-SKY31's find): this made one radial gradient per trunk top
  //  per frame, and a view with three trunk tops in it broke the frame's limit of 2 (3-1's listed layout 9, upright: GRADIENTS 3.00).
  //  The glow is baked once as two pictures, its weakest and its strongest, and added at (1 - k) and k: added light sums, so its
  //  middle and half-way strengths at every k are the ones the gradient had; the radius breathes 15 to 18 px as the two cross)
  const pics = holeGlowPics();
  if (!pics) return true;
  const k = 0.5 + 0.5 * Math.sin(time * 2.4 + seed);
  const R = HOLE_GLOW.r[1];
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = 1 - k;
  ctx.drawImage(pics[0], x - R, b.holeY - R, R * 2, R * 2);
  ctx.globalAlpha = k;
  ctx.drawImage(pics[1], x - R, b.holeY - R, R * 2, R * 2);
  ctx.restore();
  return true;
}

/** a trunk that goes down THROUGH a floor: its top within 14 px of a sound piece's top and its x at least 16 px inside that piece's span, so
 *  the trunk top's hole rim lies on the floor (a trunk standing beside a shelf's end, its top level with it, keeps the kit's trunk) */
export function throughFloor(v: { x: number; topY: number }, platforms: ReadonlyArray<Pick<Platform, 'x' | 'y' | 'width' | 'broken'>>): boolean {
  return platforms.some((p) => !p.broken && Math.abs(p.y - v.topY) <= 14 && v.x >= p.x + 16 && v.x <= p.x + p.width - 16);
}
