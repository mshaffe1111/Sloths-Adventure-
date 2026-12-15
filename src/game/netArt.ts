/**
 * netArt — the climbable net drawn from the lead's painted net set (reference/art/hf45/cut, its README's drawing contract and sizes.json;
 * catalog rows w4-45#*; the edge rope and the peg are 4-4's own painted rope-taut and peg, reference/art/hf44/cut):
 *   - the mesh: `net-taut`, 256 x 256 world, tiled both ways from the net's top-left (8 x 8 cells of 32 world, cords at 16 + 32k);
 *   - a hole: a PATCH (`net-hole-80/120/160`, boxes of 128/160/192 world) drawn in place of the mesh in its box, which sits on the cell lines;
 *   - a slit's box (Net.cutouts): the mesh is not drawn there; its patch (closed, held) is drawn by w4Play.ts drawSlit, cross-faded;
 *   - the edge: `rope-taut` (139 x 16 world, tiled) round the box, a `peg` (28 x 32 world) at each top corner;
 *   - tied up (Net.off): `net-bundle` (220 x 90 world), its top on the net's top, middle over the net, the knot at its top centre;
 *   - Dot caught: `dot-tangled-1..3` at her flying frame's scale (drawTangledDot).
 * Each net is painted once into its own canvas (again only when it changes: untied), then one drawImage a frame. Until its pictures have
 * loaded a net is not drawn (stagePreload.ts decodes them before a stage with nets starts). No stage id here.
 */
import { NET_HOLES, type Net, type NetHole } from './net.ts';

/** the cell (world px): Pokey (89) is about 2.8 cells tall */
export const NET_CELL = 32;

/** each picture: its file and its drawn size (world px, sizes.json) */
export const NET_ART = {
  taut: { file: 'net-taut.webp', w: 256, h: 256 },
  hole80: { file: 'net-hole-80.webp', w: 128, h: 128 },
  hole120: { file: 'net-hole-120.webp', w: 160, h: 160 },
  hole160: { file: 'net-hole-160.webp', w: 192, h: 192 },
  slitClosed: { file: 'net-slit-closed.webp', w: 128, h: 160 },
  slitHeld: { file: 'net-slit-held.webp', w: 128, h: 160 },
  bundle: { file: 'net-bundle.webp', w: 220, h: 90 },
  rope: { file: 'rope-taut.webp', w: 139, h: 16 },
  peg: { file: 'peg.webp', w: 28, h: 32 },
  tangled1: { file: 'dot-tangled-1.webp', w: 176, h: 150 },
  tangled2: { file: 'dot-tangled-2.webp', w: 176, h: 150 },
  tangled3: { file: 'dot-tangled-3.webp', w: 176, h: 150 },
} as const;
export type NetPiece = keyof typeof NET_ART;

/** a hole patch's box size (world px) and the hole inside it he cannot hold (the torn middle: ~80, 120, 160 across) */
export const HOLE_PATCH: ReadonlyArray<{ box: number; hole: number; n: NetPiece }> = NET_HOLES.map((h, i) => ({ ...h, n: (['hole80', 'hole120', 'hole160'] as const)[i] }));
/** the slit's patch box (world px; its middle is the Slit's x, y) */
export const SLIT_BOX = { w: 128, h: 160 } as const;

/** the addresses, for the stage preload */
export const NET_ART_URLS: Record<NetPiece, string> = Object.fromEntries(
  (Object.keys(NET_ART) as NetPiece[]).map((k) => [k, new URL(`../assets/w4-45/${NET_ART[k].file}`, import.meta.url).href]),
) as Record<NetPiece, string>;

const pics = new Map<NetPiece, HTMLImageElement>();
let started = false;
/** start loading the set (once a page) */
export function warmNetArt(): void {
  if (started || typeof Image === 'undefined') return;
  started = true;
  for (const k of Object.keys(NET_ART) as NetPiece[]) {
    const img = new Image();
    img.onload = () => pics.set(k, img);
    img.src = NET_ART_URLS[k];
  }
}
/** a picture, or null until it has loaded */
export const netPic = (k: NetPiece): HTMLImageElement | null => (warmNetArt(), pics.get(k) ?? null);

/** the tests set the pictures straight in (stand-ins of their size), or clear them */
export function setNetArtForTest(set: Partial<Record<NetPiece, HTMLImageElement>> | null): void {
  pics.clear();
  started = true;
  for (const [k, v] of Object.entries(set ?? {})) pics.set(k as NetPiece, v as HTMLImageElement);
}

const BAKE_PAD = 20;
const bakes = new Map<number, { key: string; cv: HTMLCanvasElement }>();
const bakeKey = (n: Net) => `${n.x0},${n.x1},${n.top},${n.bottom},${n.off ? 1 : 0},${(n.holes ?? []).map((h) => `${h.x0}/${h.x1}/${h.y0}/${h.y1}`).join(';')},${(n.cutouts ?? []).map((h) => `${h.x0}/${h.y0}`).join(';')}`;

const NEEDS: readonly NetPiece[] = ['taut', 'rope', 'peg', 'bundle', 'hole80', 'hole120', 'hole160'];

export function drawNets(ctx: CanvasRenderingContext2D, nets: readonly Net[], view: { x0: number; x1: number }) {
  if (NEEDS.some((k) => !netPic(k))) return;
  for (const n of nets) {
    if (n.x1 < view.x0 - 60 || n.x0 > view.x1 + 60) continue;
    const key = bakeKey(n);
    let b = bakes.get(n.id);
    if (!b || b.key !== key) {
      const cv = b?.cv ?? document.createElement('canvas');
      cv.width = Math.ceil(n.x1 - n.x0 + BAKE_PAD * 2);
      cv.height = Math.ceil(n.bottom - n.top + BAKE_PAD * 2);
      const c = cv.getContext('2d');
      if (!c) continue;
      c.clearRect(0, 0, cv.width, cv.height);
      c.save();
      c.translate(BAKE_PAD - n.x0, BAKE_PAD - n.top);
      paintNet(c, n);
      c.restore();
      b = { key, cv };
      bakes.set(n.id, b);
    }
    ctx.drawImage(b.cv, n.x0 - BAKE_PAD, n.top - BAKE_PAD);
  }
}

/** the hole patch for a hole's box (its width), or null when the box is not one of the patch sizes */
export const holePatch = (h: NetHole) => HOLE_PATCH.find((p) => Math.abs(h.x1 - h.x0 - p.box) < 1 && Math.abs(h.y1 - h.y0 - p.box) < 1) ?? null;

function paintNet(ctx: CanvasRenderingContext2D, n: Net) {
  if (n.off) {
    // tied up: the painted bundle, its top on the net's top, over the net's middle
    const B = NET_ART.bundle;
    ctx.drawImage(netPic('bundle')!, (n.x0 + n.x1) / 2 - B.w / 2, n.top, B.w, B.h);
    return;
  }
  // the mesh, tiled from the net's top-left, not inside a hole's or a slit's patch box
  ctx.save();
  ctx.beginPath();
  ctx.rect(n.x0, n.top, n.x1 - n.x0, n.bottom - n.top);
  for (const h of [...(n.holes ?? []), ...(n.cutouts ?? [])]) ctx.rect(h.x0, h.y0, h.x1 - h.x0, h.y1 - h.y0);
  ctx.clip('evenodd');
  const T = NET_ART.taut;
  const taut = netPic('taut')!;
  for (let y = n.top; y < n.bottom; y += T.h) for (let x = n.x0; x < n.x1; x += T.w) ctx.drawImage(taut, x, y, T.w, T.h);
  ctx.restore();
  // the holes' patches
  for (const h of n.holes ?? []) {
    const p = holePatch(h);
    if (p) ctx.drawImage(netPic(p.n)!, h.x0, h.y0, p.box, p.box);
  }
  // the edge rope round it (4-4's taut line), and a peg at each top corner
  const R = NET_ART.rope;
  const rope = netPic('rope')!;
  const run = (len: number) => {
    for (let s = 0; s < len; s += R.w) {
      const w = Math.min(R.w, len - s);
      ctx.drawImage(rope, 0, 0, (rope.naturalWidth || rope.width) * (w / R.w), rope.naturalHeight || rope.height, s, -R.h / 2, w, R.h);
    }
  };
  for (const [x, y, a, len] of [[n.x0, n.top, 0, n.x1 - n.x0], [n.x0, n.bottom, 0, n.x1 - n.x0], [n.x0, n.top, Math.PI / 2, n.bottom - n.top], [n.x1, n.top, Math.PI / 2, n.bottom - n.top]] as const) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(a);
    run(len);
    ctx.restore();
  }
  const P = NET_ART.peg;
  for (const x of [n.x0, n.x1]) ctx.drawImage(netPic('peg')!, x - P.w / 2, n.top - P.h / 2, P.w, P.h);
}

/** a slit's two patches cross-faded (`open` 0 closed .. 1 held wide), its box's middle at (x, y). False until loaded */
export function drawSlitPatch(ctx: CanvasRenderingContext2D, x: number, y: number, open: number): boolean {
  const c = netPic('slitClosed'), h = netPic('slitHeld');
  if (!c || !h) return false;
  const x0 = x - SLIT_BOX.w / 2, y0 = y - SLIT_BOX.h / 2;
  ctx.save();
  if (open < 1) ctx.drawImage(c, x0, y0, SLIT_BOX.w, SLIT_BOX.h);
  if (open > 0) {
    ctx.globalAlpha *= open;
    ctx.drawImage(h, x0, y0, SLIT_BOX.w, SLIT_BOX.h);
  }
  ctx.restore();
  return true;
}

/** Dot caught: her tangled frames, looped 1-2-3-2 at TANGLED_FRAME s each (tug, squawk, tug the other way) */
export const TANGLED_FRAME = 0.18;
/** her body centre in the files (px), the files facing left (as the atlas) */
const TANGLED_C = { x: 86, y: 74 } as const;
export const tangledFrame = (t: number): NetPiece => (['tangled1', 'tangled2', 'tangled3', 'tangled2'] as const)[Math.floor(t / TANGLED_FRAME) % 4];

/** draw Dot tangled at her body centre (x, y), at her flying frame's scale `k`, facing `face`. False until loaded */
export function drawTangledDot(ctx: CanvasRenderingContext2D, x: number, y: number, k: number, face: -1 | 1, t: number): boolean {
  const pic = netPic(tangledFrame(t));
  if (!pic) return false;
  const W = NET_ART.tangled1;
  ctx.save();
  ctx.translate(x, y);
  if (face === 1) ctx.scale(-1, 1);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(pic, -TANGLED_C.x * k, -TANGLED_C.y * k, W.w * k, W.h * k);
  ctx.restore();
  return true;
}
