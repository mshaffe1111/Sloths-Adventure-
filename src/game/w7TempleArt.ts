/**
 * w7TempleArt — World 7's old temple stone and its lianas, from the Hugging Face set (lead review 2026-10-29, src/assets/w7):
 *   temple-run.webp     the temple wall as one wide built wall (2048 x 1024, its courses level all the way across), in three variants
 *                       sharing their edges, made on Hugging Face from the kit's own strips (the lead's round-5 review: strips butted
 *                       side by side showed hard joins however they were cross-faded). It faces every high ledge (a run of banks
 *                       standing HIGH_LEDGE px or more over the floor beside it), repeating left to right on the world's grid and hung
 *                       from its run's top, so a run is one wall; it ends a little under the floor beside it, fading into the soil.
 *   vine-anchors.webp   four stone lintels each with a knotted liana (300 x 220: ax, ay where the liana leaves the frame), each with its
 *                       own liana as a repeating run (liana-a1..a4), and six spare brown runs (liana-1..6). A swinging liana hangs from a
 *                       lintel on its own run, in place of the leafy clump; the spare runs are not drawn (brown vines beside a way up read as ways up too: the lead, 12-24).
 * Pictures only: nothing here is solid. Every draw returns false (or does nothing) until both sheets have loaded.
 */
import { trackAtlas } from './atlasLoader.ts';
import { drawSoil, type DepthAt } from './groundPaint.ts';
import type { Platform } from './types.ts';

export const W7_TEMPLE_URLS = [new URL('../assets/w7/temple-run.webp', import.meta.url).href, new URL('../assets/w7/vine-anchors.webp', import.meta.url).href] as const;
type F = { x: number; y: number; w: number; h: number; ax?: number; ay?: number };
/**
 * temple-run.webp (hfb-w7wallrun, tools/art/hfbatch/make_wallrun.py): the temple wall as one wide built wall, RUN_W x RUN_H, its
 * courses level all the way across, in three variants that share their left and right edges, so any of them repeats next to any other
 * with no join
 */
const RUN: readonly F[] = [{x: 0, y: 0, w: 2048, h: 1024}, {x: 0, y: 1024, w: 2048, h: 1024}];
const RUN_W = 2048;
const RUN_H = 1024;
/** vine-anchors.json: each lintel and its own liana run */
const ANCHORS: ReadonlyArray<{ a: F; run: F }> = [
  { a: { x: 0, y: 0, w: 300, h: 220, ax: 251.3, ay: 220 }, run: { x: 304, y: 0, w: 68, h: 42, ax: 33.9 } },
  { a: { x: 376, y: 0, w: 300, h: 220, ax: 105.6, ay: 220 }, run: { x: 680, y: 0, w: 71, h: 37, ax: 35.5 } },
  { a: { x: 755, y: 0, w: 300, h: 220, ax: 256.5, ay: 220 }, run: { x: 1059, y: 0, w: 71, h: 50, ax: 35.3 } },
  { a: { x: 1134, y: 0, w: 300, h: 220, ax: 90.8, ay: 220 }, run: { x: 1438, y: 0, w: 64, h: 43, ax: 32.2 } },
];
/** a bank this much over the floor beside it is a high ledge, faced with temple wall */
export const HIGH_LEDGE = 90;
/** how far under a bank's top its wall starts (under the painted top band) */
const WALL_TOP = 30;
/** a swinging liana's lintel and run drawn at this scale (its rope about 17 px across, near the kit's 15) */
const ANCHOR_K = 0.72;

const imgs: Array<HTMLImageElement | null> = [null, null];
const ready = [false, false];
function load(i: number) {
  if (imgs[i] || typeof Image === 'undefined') return;
  const im = new Image();
  imgs[i] = im;
  trackAtlas(
    im,
    W7_TEMPLE_URLS[i],
    () => {
      ready[i] = true;
    },
    () => {
      imgs[i] = null;
    },
    () => {
      imgs[i] = null;
      ready[i] = false;
    },
  );
}
/** whether both sheets have loaded (starts the loads) */
export function w7TempleReady(): boolean {
  load(0);
  load(1);
  return ready[0] && ready[1];
}

const hash01 = (x: number, salt: number): number => {
  const s = Math.sin(x * 12.9898 + salt * 78.233) * 43758.5453;
  return s - Math.floor(s);
};

/** the run of banks touching edge to edge that p stands in, left to right, each a step of under HIGH_LEDGE from the next */
function runOf(p: Platform, banks: readonly Platform[]): Platform[] {
  const run = [p];
  const step = (a: Platform, b: Platform) => Math.abs(a.y - b.y) < HIGH_LEDGE;
  for (let q: Platform | undefined = p; (q = banks.find((o) => Math.abs(o.x + o.width - run[0].x) < 2 && step(o, run[0]))); ) run.unshift(q);
  for (let q: Platform | undefined = p; (q = banks.find((o) => Math.abs(run[run.length - 1].x + run[run.length - 1].width - o.x) < 2 && step(o, run[run.length - 1]))); ) run.push(q);
  return run;
}

/**
 * is p a high ledge: the run of touching banks it stands in rises HIGH_LEDGE px or more over the floor beside it (the bank touching
 * the run's end, or across a gap of up to 400 px), so a wall's top steps (the plinths, 30 to 40 px apart) are all one wall
 */
export function isHighLedge(p: Platform, banks: readonly Platform[]): boolean {
  return highLedgeFoot(p, banks) !== undefined;
}
/** a high ledge's foot: the top of the highest floor beside its run that it stands HIGH_LEDGE px or more over (undefined: not one) */
export function highLedgeFoot(p: Platform, banks: readonly Platform[]): number | undefined {
  return highLedge(p, banks)?.foot;
}
/**
 * the ground a wall STANDS ON (Platform.stands: its level says so): a bank that lies right under its own bottom from side to side. Such a wall ends at that ground's line (drawGround clips it there): run on down as a wall whose floor lies
 * beside it, it stood in front of the road and stopped in the earth on a cut (7-2's two towers; SCOUT-W6's sweep, 12-24)
 */
export const groundUnder = (p: Platform, banks: readonly Platform[]): Platform | undefined => (!p.stands ? undefined : banks.find((q) => q !== p && q.y - p.y >= HIGH_LEDGE && Math.abs(p.y + p.height - q.y) < 4 && q.x <= p.x + 2 && q.x + q.width >= p.x + p.width - 2));
/** a high ledge's foot, and the top of its run's highest bank (where its wall hangs from) */
export function highLedge(p: Platform, banks: readonly Platform[]): { foot: number; runTop: number } | undefined {
  const run = runOf(p, banks);
  const a = run[0], z = run[run.length - 1];
  const left = banks.filter((q) => !run.includes(q) && q.x + q.width <= a.x + 2 && q.x + q.width > a.x - 400).sort((u, v) => v.x - u.x)[0];
  const right = banks.filter((q) => !run.includes(q) && q.x >= z.x + z.width - 2 && q.x < z.x + z.width + 400).sort((u, v) => u.x - v.x)[0];
  const feet = [left, right, groundUnder(p, banks)].filter((q): q is Platform => !!q && q.y - p.y >= HIGH_LEDGE).map((q) => q.y);
  return feet.length ? { foot: Math.min(...feet), runTop: Math.min(...run.map((q) => q.y)) } : undefined;
}

/**
 * on which side a high ledge meets the ground of a bank HIGH_LEDGE or more HIGHER: that one's wall ends a little under this one's floor (FOOT_DEEP), and from there down this one's wall
 * stood beside its soil in a ruler's cut (7-2's garden, 7-3's court; the lead, 12-24). There the soil comes in over the wall with a broken edge, as it does round a corner over a drop
 */
export function meetsHigher(p: Platform, banks: readonly Platform[]): { underLeft: boolean; underRight: boolean } {
  const higher = banks.filter((o) => o !== p && p.y - o.y >= HIGH_LEDGE);
  return { underLeft: higher.some((o) => Math.abs(o.x + o.width - p.x) < 2), underRight: higher.some((o) => Math.abs(p.x + p.width - o.x) < 2) };
}

/** a high ledge's wall runs this far under the floor beside it, the soil coming back over its last FOOT_FADE px */
const FOOT_DEEP = 150;
const FOOT_FADE = 110;
/** over a drop its foot leans in to the soil under it over this much (px) */
const FOOT_JOIN = 190;
/** how far under the walking line a high wall's outer side starts to be worn (px) */
const WORN_FROM = 34;
/** ... and no further than this (the soil's own end is 100 in at the most, groundPaint.ts endFace) */
const LEAN_MOST = 110;
/** how wide the soil wraps round a high ledge's corner (px), give or take its wobble */
const WRAP_W = 26;

/** where that soil's inner edge runs at height y; `d`: the way in from the wall's edge */
const wrapAt = (edge: number, d: number, y: number): number => edge + d * (WRAP_W + 9 * Math.sin(y * 0.031 + edge) + 6 * Math.sin(y * 0.083 + edge * 0.7));
/**
 * a wall that stands on ground (groundUnder) is painted down to this line and no further: the ground's own, a little uneven, a hand in behind its turf. Where it meets a higher bank's earth, that earth
 * comes on down over the turf's end with the same broken edge. A closed path round all that may show
 */
export function standLine(p: Platform, ground: Platform, meets: { underLeft?: boolean; underRight?: boolean }): Array<[number, number]> {
  const l = p.x, r = p.x + p.width, up = p.y - 400, low = ground.y + 64, at = (x: number) => ground.y + 7 + 3 * Math.sin(x * 0.11) + 2 * Math.sin(x * 0.31), out: Array<[number, number]> = [[l - 400, up], [r + 400, up]];
  const down = (edge: number, d: number) => Array.from({ length: 11 }, (_, i): [number, number] => { const y = ground.y + 8 + i * 5.6; return [wrapAt(edge, d, y), y]; });
  let x0 = l - 400, x1 = r + 400;
  if (meets.underRight) { const e = down(r, -1); out.push([r + 400, low], ...e.reverse()); x1 = e[e.length - 1][0]; }
  if (meets.underLeft) x0 = wrapAt(l, 1, ground.y + 8);
  for (let x = x1; x > x0; x -= 9) out.push([x, at(x)]);
  if (meets.underLeft) out.push(...down(l, 1), [l - 400, low]); else out.push([x0, at(x0)]);
  return out;
}

/**
 * a high ledge's face, from under its top band down to `bottom` (or to FOOT_DEEP under the floor beside it, `foot`), between view.x0
 * and view.x1: the composed temple wall laid on the world's grid, so every bank of a run shows one wall and its courses carry on from
 * bank to bank
 */
export function drawW7TempleWall(
  ctx: CanvasRenderingContext2D, p: Platform, bottom: number, view?: { x0: number; x1: number; y0?: number }, foot?: number, viewBottom = bottom, runTop = p.y,
  /** `left`, `right`: that side stands over a drop; `underLeft`, `underRight`: it meets the ground of a bank as much higher (its soil comes in over the wall there too, under the floor) */
  wrap: { left?: boolean; right?: boolean; underLeft?: boolean; underRight?: boolean } = {},
  /** the darkening with depth of the bank's own soil (drawSoil's viewBottom, viewTop, depthAt): the soil that comes back over the wall is that same soil, and shaded by any other measure it stood on it as a lighter box */
  soil: { bottom: number; top?: number; depthAt?: DepthAt } = { bottom: viewBottom, top: view?.y0 },
  /** where the bank's own soil ends at each height, left and right: over a drop the wall comes in to it before it stops */
  ends?: { left: (y: number) => number; right: (y: number) => number },
): boolean {
  if (!w7TempleReady()) return false;
  const img = imgs[0]!;
  const top = p.y + WALL_TOP;
  // (the wall stands from the ledge down to a little under the floor beside it, then the soil takes over: underground the ledge is the
  // same ground as the floor, with no straight seam between them down the screen)
  const end = foot === undefined ? bottom : Math.min(bottom, foot + FOOT_DEEP);
  if (end <= top) return true;
  // (to the bank's own edges: the painted end wraps the soil round its corner afterwards)
  const x0 = view ? Math.max(p.x, view.x0 - 20) : p.x, x1 = view ? Math.min(p.x + p.width, view.x1 + 20) : p.x + p.width;
  if (x1 <= x0) return true;
  // (over a drop its outer side is worn, a few px in here and there: to the bank's own edge all the way down it was a ruler's cut against the open air. True for the first WORN_FROM px under the
  // walking line, so the ground still ends where he falls)
  // (THE SOIL UNDER IT STANDS FURTHER IN, 40 px and more: the wall's foot hung out over the hole as a square block, 7-5, DIRECT-63 12-24. Its last FOOT_JOIN px lean in to where that soil ends)
  const leans = (right: boolean, y: number, at: number): number => { const own = (right ? wrap.right : wrap.left) && end < bottom ? ends?.[right ? 'right' : 'left'](y) : undefined, u = Math.max(0, Math.min(1, (y - end + FOOT_JOIN) / FOOT_JOIN)); return own === undefined ? 0 : (own - at) * u * u * (3 - 2 * u); };
  const worn = (right: boolean): Array<[number, number]> => {
    const edge = right ? p.x + p.width : p.x, on = right ? wrap.right : wrap.left, d = right ? -1 : 1, out: Array<[number, number]> = [[edge, p.y - 6]];
    for (let y = p.y + WORN_FROM; y < end + 24; y += 14) out.push([on ? edge + d * Math.max(0, Math.min(1, (y - p.y - WORN_FROM) / 40) * (6 + 4 * Math.sin(y * 0.041 + edge) + 3.5 * Math.sin(y * 0.137 + edge * 0.3))) : edge, y]);
    for (const q of out) q[0] += leans(right, q[1], q[0]);
    out.push([out[out.length - 1][0], end + 26]);
    return out;
  };
  const sideL = worn(false), sideR = worn(true);
  ctx.save();
  ctx.beginPath();
  sideL.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])));
  for (let i = sideR.length - 1; i >= 0; i--) ctx.lineTo(sideR[i][0], sideR[i][1]);
  ctx.closePath();
  ctx.clip();
  ctx.save();
  ctx.beginPath();
  ctx.rect(x0, top, x1 - x0, end - top + 2);
  ctx.clip();
  // (one picture tall, hung from the run's top: every bank of a run, its tops a step apart, shows the same courses; across, the world's
  // repeat of RUN_W, each repeat one of the three variants by its place)
  const y0 = runTop + WALL_TOP;
  for (let tx = Math.floor(x0 / RUN_W) * RUN_W; tx < x1; tx += RUN_W) {
    const f = RUN[Math.floor(hash01(tx / RUN_W, 41) * RUN.length) % RUN.length];
    for (let ty = y0; ty < end; ty += RUN_H) ctx.drawImage(img, f.x, f.y, f.w, f.h, tx, ty, RUN_W + 0.5, RUN_H);
  }
  ctx.restore();
  // (where the ledge drops to a floor, the soil wraps round the wall's corner: a band of it down the stone's edge, its inner edge wobbling,
  // outlined thin and dark like the painted kit, never a ruler-straight cut)
  for (const right of [false, true]) {
    const over = right ? wrap.right : wrap.left;
    if (!over && !(right ? wrap.underRight : wrap.underLeft)) continue;
    // (beside a higher bank the soil begins under this floor's top band)
    const edge = right ? p.x + p.width : p.x, d = right ? -1 : 1, from = over ? p.y - 4 : top - 6;
    const pts: Array<[number, number]> = [];
    for (let y = from; y <= end + 24; y += 24) pts.push([wrapAt(edge, d, y), y]);
    for (const q of pts) q[0] += leans(right, q[1], edge);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(edge, from);
    for (const q of pts) ctx.lineTo(q[0], q[1]);
    ctx.lineTo(edge, end + 24);
    ctx.closePath();
    ctx.clip();
    drawSoil(ctx, 7, Math.min(edge, edge + d * (WRAP_W + 16 + (ends ? LEAN_MOST : 0))), Math.max(edge, edge + d * (WRAP_W + 16 + (ends ? LEAN_MOST : 0))), from, end + 24, soil.bottom, soil.top, true, soil.depthAt);
    ctx.restore();
    ctx.save();
    ctx.strokeStyle = 'rgba(22, 18, 12, 0.85)';
    ctx.lineWidth = 2.5;
    ctx.lineJoin = 'round';
    // (over the wall's last FOOT_FADE px it thins away with the wall: to its end at full strength it stopped as a stub in the earth)
    const fades = end < bottom ? end - FOOT_FADE : Infinity, whole = pts.filter((q) => q[1] <= fades), A = ctx.globalAlpha;
    ctx.beginPath();
    whole.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])));
    ctx.stroke();
    for (let i = Math.max(1, whole.length); i < pts.length && pts[i][1] < end; i++) {
      ctx.globalAlpha = A * Math.max(0, 1 - (pts[i][1] - fades) / FOOT_FADE);
      ctx.beginPath();
      ctx.moveTo(pts[i - 1][0], pts[i - 1][1]);
      ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.stroke();
    }
    ctx.restore();
  }
  // (its worn side's own ink, on the stone: gone with the wall where the soil takes over)
  for (const [on, pts] of [[wrap.left, sideL], [wrap.right, sideR]] as const) {
    if (!on) continue;
    ctx.save();
    ctx.strokeStyle = 'rgba(22, 18, 12, 0.85)';
    ctx.lineWidth = 5;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    pts.filter((q) => q[1] >= p.y + WORN_FROM && (end >= bottom || q[1] <= end - FOOT_FADE)).forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])));
    ctx.stroke();
    ctx.restore();
  }
  // (the soil comes back over the wall's last FOOT_FADE px, in steps of rising strength)
  if (end < bottom) {
    // (the last step at full strength, overlapping the wall's end by a few px: no trace of the wall below it)
    const N = 10, h = FOOT_FADE / N;
    for (let i = 0; i < N; i++) {
      const a = end - FOOT_FADE + i * h;
      ctx.save();
      ctx.globalAlpha = (i + 1) / N;
      ctx.beginPath();
      ctx.rect(x0, a, x1 - x0, i === N - 1 ? h + 6 : h + 0.5);
      ctx.clip();
      drawSoil(ctx, 7, x0, x1, a, a + h + 7, soil.bottom, soil.top, true, soil.depthAt);
      ctx.restore();
    }
  }
  ctx.restore();
  return true;
}

/**
 * A swinging liana hung from a stone lintel: the lintel fixed at its top (the liana leaves it at (x, topY)), the anchor's own liana run
 * repeated down the vine's length, turned with the vine by `ang`. False until the sheets have loaded.
 */
export function drawW7SwingLiana(ctx: CanvasRenderingContext2D, v: { x: number; topY: number; bottomY: number; id: number }, ang: number): boolean {
  if (!w7TempleReady()) return false;
  const img = imgs[1]!;
  const { a, run } = ANCHORS[Math.abs(v.id) % ANCHORS.length];
  const len = v.bottomY - v.topY;
  const rw = run.w * ANCHOR_K;
  const rh = run.h * ANCHOR_K;
  ctx.save();
  ctx.translate(v.x, v.topY);
  ctx.rotate(-ang);
  ctx.beginPath();
  ctx.rect(-rw, -4, rw * 2, len + 4);
  ctx.clip();
  // (each repeat overlaps the next by a pixel so no seam shows)
  for (let y = -4; y < len; y += rh - 1) ctx.drawImage(img, run.x, run.y, run.w, run.h, -run.ax! * ANCHOR_K, y, rw, rh);
  ctx.restore();
  // the lintel over the top, not turning: its knot hides where the run starts
  ctx.drawImage(img, a.x, a.y, a.w, a.h, v.x - a.ax! * ANCHOR_K, v.topY - a.ay! * ANCHOR_K + 6, a.w * ANCHOR_K, a.h * ANCHOR_K);
  return true;
}

