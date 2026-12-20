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
import { canvasLost } from './canvasLost.ts';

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

/** the room round a net's box its bake keeps (world px): the edge rope (16 tall on the line) and the pegs (32) stand out past the box */
export const NET_BAKE_PAD = 20;
const NEEDS: readonly NetPiece[] = ['taut', 'rope', 'peg', 'bundle', 'hole80', 'hole120', 'hole160'];
/** a bake's tile (device px, square): a net is baked at the device's own scale in tiles, only those in and next to the view kept */
export const NET_TILE = 512;
const bakeKey = (n: Net) => `${n.x0},${n.x1},${n.top},${n.bottom},${n.off ? 1 : 0},${(n.holes ?? []).map((h) => `${h.x0}/${h.x1}/${h.y0}/${h.y1}`).join(';')},${(n.cutouts ?? []).map((h) => `${h.x0}/${h.y0}`).join(';')}`;

/**
 * One net baked at one device scale `k` (device px per world px: dpr x zoom, the transform the engine draws the world with). Its box in
 * device px (X0, Y0 whole, so every tile lands on whole device pixels) and its tiles, `${col},${row}` -> canvas, made as they come into
 * view. Painted from the pictures (drawn at twice their world size) straight to the device's pixels and stamped 1:1: the old bake, at
 * world size and stretched ~1.8x to the screen under smoothing 'high' every frame, cost 6.6-8.8 ms at 4-5's fall foot (ENG-FALLFRAME).
 */
interface NetBake { key: string; k: number; X0: number; Y0: number; W: number; H: number; tiles: Map<string, HTMLCanvasElement> }
/** each net's bake at the scale it is drawn at now */
const bakes = new Map<number, NetBake>();
/** each net's bake at the scale before a zoom step, drawn scaled until the new one has every tile in view (then let go) */
const olds = new Map<number, NetBake>();
/** the scale of the last frame drawn: a frame at another scale is a step, and while the zoom moves no tile is baked unless one must be */
let lastK = 0;

const freeBake = (b: NetBake | undefined) => {
  if (b) for (const cv of b.tiles.values()) cv.width = 0;
};
/** a net's box at scale k, in whole device px */
function boxAt(n: Net, k: number) {
  const X0 = Math.floor((n.x0 - NET_BAKE_PAD) * k), Y0 = Math.floor((n.top - NET_BAKE_PAD) * k);
  return { X0, Y0, W: Math.ceil((n.x1 + NET_BAKE_PAD) * k) - X0, H: Math.ceil((n.bottom + NET_BAKE_PAD) * k) - Y0 };
}
/** the tiles (col, row ranges) of a bake that a world rect covers, `ring` tiles more each way, inside the bake */
function tilesOver(b: NetBake, x0: number, x1: number, y0: number, y1: number, ring: number) {
  const cols = Math.ceil(b.W / NET_TILE), rows = Math.ceil(b.H / NET_TILE);
  return {
    c0: Math.max(0, Math.floor((x0 * b.k - b.X0) / NET_TILE) - ring),
    c1: Math.min(cols - 1, Math.floor((x1 * b.k - b.X0) / NET_TILE) + ring),
    r0: Math.max(0, Math.floor((y0 * b.k - b.Y0) / NET_TILE) - ring),
    r1: Math.min(rows - 1, Math.floor((y1 * b.k - b.Y0) / NET_TILE) + ring),
  };
}
/** whether every tile of a bake in a world rect is made (and not taken back) */
function wholeIn(b: NetBake, x0: number, x1: number, y0: number, y1: number): boolean {
  const v = tilesOver(b, x0, x1, y0, y1, 0);
  for (let r = v.r0; r <= v.r1; r++) for (let c = v.c0; c <= v.c1; c++) {
    const cv = b.tiles.get(`${c},${r}`);
    if (!cv || canvasLost(cv, 'net tile')) return false;
  }
  return true;
}
function bakeTile(n: Net, b: NetBake, c: number, r: number): HTMLCanvasElement | null {
  const cv = document.createElement('canvas');
  cv.width = Math.min(NET_TILE, b.W - c * NET_TILE);
  cv.height = Math.min(NET_TILE, b.H - r * NET_TILE);
  const g = cv.getContext('2d');
  if (!g) return null;
  g.imageSmoothingEnabled = true;
  g.imageSmoothingQuality = 'high';
  g.setTransform(b.k, 0, 0, b.k, -(b.X0 + c * NET_TILE), -(b.Y0 + r * NET_TILE));
  paintNet(g, n);
  b.tiles.set(`${c},${r}`, cv);
  return cv;
}

/**
 * The nets in view, each stamped from its bake at the device's scale, 1:1. Re-baked on the zoom's step as the backdrop strips' fits are
 * (scenery.ts drawFitted): while the scale moves the last bake is drawn scaled; once it holds, at most one tile is baked a frame, and a
 * net switches to its new bake when every tile in view is made. A tile in view with nothing to draw it from (the net's first frame, a net
 * untied) is baked at once. Kept: the tiles in view and one ring round them (baked ahead, one a frame), the rest let go.
 */
export function drawNets(ctx: CanvasRenderingContext2D, nets: readonly Net[], view: { x0: number; x1: number; y0?: number; y1?: number }) {
  if (NEEDS.some((k) => !netPic(k))) return;
  const t = ctx.getTransform();
  const k = Math.hypot(t.a, t.b);
  if (!(k > 0) || !Number.isFinite(k)) return;
  const moving = lastK !== 0 && Math.abs(k - lastK) > 1e-9;
  lastK = k;
  let budget = moving ? 0 : 1;
  const vy0 = view.y0 ?? -1e9, vy1 = view.y1 ?? 1e9;
  const kept = new Set<number>();
  // (one view's width and height of margin: a net that far off is let go whole)
  const mx = view.x1 - view.x0, my = view.y0 === undefined || view.y1 === undefined ? 1e9 : view.y1 - view.y0;
  const ahead: Array<{ n: Net; b: NetBake; c: number; r: number }> = [];
  for (const n of nets) {
    if (n.x1 < view.x0 - mx || n.x0 > view.x1 + mx || n.bottom < vy0 - my || n.top > vy1 + my) continue;
    kept.add(n.id);
    const key = bakeKey(n);
    let b = bakes.get(n.id);
    if (b && b.key !== key) {
      // (the net changed (untied): neither bake shows it now)
      freeBake(b);
      freeBake(olds.get(n.id));
      olds.delete(n.id);
      b = undefined;
    }
    if (b && Math.abs(b.k - k) > 1e-9) {
      // a zoom step: this bake is the old one now if it was whole in view (an older one goes); one still being made is let go
      if (wholeIn(b, view.x0, view.x1, vy0, vy1)) {
        freeBake(olds.get(n.id));
        olds.set(n.id, b);
      } else freeBake(b);
      b = undefined;
    }
    if (!b) {
      b = { key, k, ...boxAt(n, k), tiles: new Map() };
      bakes.set(n.id, b);
    }
    if (n.x1 + NET_BAKE_PAD < view.x0 || n.x0 - NET_BAKE_PAD > view.x1 || n.bottom + NET_BAKE_PAD < vy0 || n.top - NET_BAKE_PAD > vy1) continue;
    const vis = tilesOver(b, view.x0, view.x1, vy0, vy1, 0);
    // (a tile the phone took back is baked again)
    for (const [id, cv] of b.tiles) if (canvasLost(cv, 'net tile')) b.tiles.delete(id);
    const missing: Array<[number, number]> = [];
    for (let r = vis.r0; r <= vis.r1; r++) for (let c = vis.c0; c <= vis.c1; c++) if (!b.tiles.has(`${c},${r}`)) missing.push([c, r]);
    let old = olds.get(n.id);
    if (old && !wholeIn(old, view.x0, view.x1, vy0, vy1)) {
      freeBake(old);
      olds.delete(n.id);
      old = undefined;
    }
    const oldVis = old ? tilesOver(old, view.x0, view.x1, vy0, vy1, 0) : null;
    if (missing.length && !old) {
      // nothing else shows it: every tile in view now
      for (const [c, r] of missing) bakeTile(n, b, c, r);
      missing.length = 0;
    }
    while (missing.length && budget > 0) {
      const [c, r] = missing.shift()!;
      bakeTile(n, b, c, r);
      budget--;
    }
    if (missing.length && old && oldVis) {
      // the old bake, scaled, until the new one is whole in view
      for (let r = oldVis.r0; r <= oldVis.r1; r++) for (let c = oldVis.c0; c <= oldVis.c1; c++) {
        const cv = old.tiles.get(`${c},${r}`)!;
        ctx.drawImage(cv, (old.X0 + c * NET_TILE) / old.k, (old.Y0 + r * NET_TILE) / old.k, cv.width / old.k, cv.height / old.k);
      }
    } else {
      if (old) {
        freeBake(old);
        olds.delete(n.id);
      }
      // 1:1: the tile's pixels on the device's, at whole device pixels (the camera is snapped to them; a shake is rounded)
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      const ex = Math.round(t.e), ey = Math.round(t.f);
      for (let r = vis.r0; r <= vis.r1; r++) for (let c = vis.c0; c <= vis.c1; c++) {
        const cv = b.tiles.get(`${c},${r}`);
        if (cv) ctx.drawImage(cv, b.X0 + c * NET_TILE + ex, b.Y0 + r * NET_TILE + ey);
      }
      ctx.restore();
    }
    // the ring round the view: baked ahead (one a frame, when the zoom holds), the rest let go
    const ring = tilesOver(b, view.x0, view.x1, vy0, vy1, 1);
    for (const id of [...b.tiles.keys()]) {
      const [c, r] = id.split(',').map(Number);
      if (c < ring.c0 - 1 || c > ring.c1 + 1 || r < ring.r0 - 1 || r > ring.r1 + 1) {
        b.tiles.get(id)!.width = 0;
        b.tiles.delete(id);
      }
    }
    for (let r = ring.r0; r <= ring.r1; r++) for (let c = ring.c0; c <= ring.c1; c++) if (!b.tiles.has(`${c},${r}`)) ahead.push({ n, b, c, r });
  }
  while (budget > 0 && ahead.length) {
    const a = ahead.shift()!;
    bakeTile(a.n, a.b, a.c, a.r);
    budget--;
  }
  // a net far out of view is let go whole
  for (const id of [...bakes.keys()]) if (!kept.has(id)) {
    freeBake(bakes.get(id));
    bakes.delete(id);
    freeBake(olds.get(id));
    olds.delete(id);
  }
}

/** the bytes the nets' bakes hold now (the tiles of every bake, the old ones included): the memory check (ENG-FALLFRAME) */
export function netBakeBytes(): { bytes: number; largest: number; tiles: number } {
  let bytes = 0, largest = 0, tiles = 0;
  for (const m of [bakes, olds]) for (const b of m.values()) for (const cv of b.tiles.values()) {
    const s = cv.width * cv.height * 4;
    bytes += s;
    largest = Math.max(largest, s);
    tiles++;
  }
  return { bytes, largest, tiles };
}
/** the tests start from no bakes */
export function resetNetBakesForTest(): void {
  for (const m of [bakes, olds]) {
    for (const b of m.values()) freeBake(b);
    m.clear();
  }
  lastK = 0;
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
