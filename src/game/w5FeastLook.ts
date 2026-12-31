/**
 * w5FeastLook — draws the feast (ENG-W5D; w5Feast.ts has its rules and its state): the tablecloth and the cake it runs over, the icing on
 * its slopes, sugar cubes, cream, the jellies as they squash and swell, the cookies as they crack, crumble and fall, the sleeping beetles
 * on their breath, the cakes he sniffs, Dot pulling him back, the hanging ribbons, and the things standing far off on the table. Every
 * picture comes through one lookup (w5FeastArt.ts), so a painted frame drops in by name. Only what is in view is drawn.
 */
import { drawDotFrame, warmDot } from './dotSprite.ts';
import { mossPath, mossY, type MossPath } from './mossSlide.ts';
import { drawHungSilk } from './hungSilk.ts';
import { COOKIE_CRACK, JAG } from './w5FeastSweets.ts';
import { coatsOf, ICING, type Coat } from './w5FeastIcing.ts';
import { CAKE, standings, tables, type Standing, type Table } from './w5FeastTable.ts';
import { drawFeast, DUSK, FEAST_FRAMES, feastArtReady, feastPic, type FeastFrame } from './w5FeastArt.ts';
import { BEETLE, COOKIE, CREAM, CUBE, DROP, FAR, HOLD, jellyShape, JELLY, RIBBON, SNIFF, type FarKind, type FeastPlay } from './w5Feast.ts';

export interface FeastView { x0: number; x1: number; y0: number; y1: number }

/** the cloth's edge and the cake's icing over a floor: drawn this far over the walk line (px), so his feet are in it, not on its rim */
const EDGE = { cloth: 5 } as const;
const FAR_FRAME: Record<FarKind, FeastFrame> = { fork: 'farFork', spoon: 'farSpoon', teapot: 'farTeapot', cup: 'farCup', cakes: 'farCakes' };
const JELLIES = ['jellyA', 'jellyB', 'jellyC'] as const, CAKES = ['cakeA', 'cakeB', 'cakeC'] as const, CRUMBS = ['crumbA', 'crumbB', 'crumbC'] as const;

const paths = new WeakMap<object, MossPath>();
const pathOf = (r: { pts: ReadonlyArray<{ x: number; y: number }> }): MossPath => {
  let m = paths.get(r);
  if (!m) paths.set(r, (m = mossPath({ pts: r.pts, ends: ['ground', 'ground'] })));
  return m;
};

export function warmFeast(): void { feastArtReady(); warmDot(); }

/**
 * The far things and the ground are small pictures drawn LARGER (a far cup 7 times over): smoothed 'low' (PERFORMANCE-RULES §8). The game's
 * canvas smooths 'high', and enlarging that way was a fifth of 5-3's whole frame; the two differ by 16 levels of 255 at the most, in single
 * pixels, 0.5 on average (16 views, both ways up; ENG-W5D, 12-22)
 */
function enlarging(ctx: CanvasRenderingContext2D, draw: () => void): void {
  const was = ctx.imageSmoothingQuality;
  ctx.imageSmoothingQuality = 'low';
  draw();
  ctx.imageSmoothingQuality = was;
}

/** a face tiled over a box, from its own corner, cut to the view */
function face(ctx: CanvasRenderingContext2D, n: 'icingBody', ox: number, oy: number, x0: number, x1: number, y0: number, y1: number) {
  const [w, h] = FEAST_FRAMES[n];
  for (let i = Math.floor((x0 - ox) / w); ox + i * w < x1; i++) for (let j = Math.max(0, Math.floor((y0 - oy) / h)); oy + j * h < y1; j++) {
    const a = Math.max(x0, ox + i * w), b = Math.min(x1, ox + (i + 1) * w), c = Math.max(y0, oy + j * h), d = Math.min(y1, oy + (j + 1) * h);
    // (a pixel on under the next tile: no background through the join)
    if (b > a && d > c) drawFeast(ctx, n, a, c, b - a + (b < x1 ? 1 : 0), d - c + (d < y1 ? 1 : 0), { u0: (a - ox) / w - i, u1: (b - ox) / w - i, v0: (c - oy) / h - j, v1: (d - oy) / h - j });
  }
}
/**
 * THE FAR TABLE (the lead, 12-22 evening: lanterns and cups hung in the sky, blown up till they blurred): one long table laid all along behind the
 * stage, slow (FAR.par), its lace edge at one height in the view, and everything far off stands ON it, near its painted size. The level's own row
 * (Beat.farTable) says what stands where; between them the table is laid with small things, never in the same turn twice
 */
export function farShown(row: FeastPlay['row'], v: FeastView): Array<{ n: FeastFrame; x: number; y0: number; w: number; h: number; flip: boolean }> {
  if (!row.far.length) return [];
  const cx = (v.x0 + v.x1) / 2, top = v.y0 + (v.y1 - v.y0) * FAR.line, out: ReturnType<typeof farShown> = [], at = (x: number) => cx + (x - cx) * FAR.par;
  const set = (n: FeastFrame, x: number, k: number, flip: boolean) => {
    const w = FEAST_FRAMES[n][0] * k, h = FEAST_FRAMES[n][1] * k;
    if (x + w / 2 >= v.x0 && x - w / 2 <= v.x1) out.push({ n, x, w, h, y0: top + FAR.sit - h, flip });
  };
  const own = row.far.map((t) => t.x);
  // (the small things: a place every FAR.apart of its road, but where one of the row's own stands)
  const G = FAR.apart / FAR.par, i0 = Math.floor((cx - (v.x1 - v.x0) / FAR.par) / G), i1 = Math.ceil((cx + (v.x1 - v.x0) / FAR.par) / G);
  for (let i = i0; i <= i1; i++) {
    const r = Math.sin(i * 12.9898) * 43758.5453, u = r - Math.floor(r), x = (i + 0.3 * u) * G;
    if (own.some((o) => Math.abs(o - x) * FAR.par < FAR.room)) continue;
    set(SMALL[Math.floor(u * 997) % SMALL.length], at(x), 0.62 + 0.2 * ((u * 7) % 1), u > 0.5);
  }
  for (const t of row.far) set(FAR_FRAME[t.kind], at(t.x), 1.15, !!t.flip);
  return out;
}
const SMALL: readonly FeastFrame[] = ['farPlate', 'farCup', 'farCakes', 'farCup', 'farTeapot', 'farPlate', 'farSpoon', 'farCakes'];
/** where the far table's lengths lie across this view (each one's left end, world px): one unbroken table, whatever stands on it (farSky.test.ts) */
export function farTables(v: Pick<FeastView, 'x0' | 'x1'>): number[] {
  const tw = FEAST_FRAMES.farTable[0], cx = (v.x0 + v.x1) / 2, o = cx - cx * FAR.par, out: number[] = [];
  for (let i = Math.floor((v.x0 - o) / tw); o + i * tw < v.x1; i++) out.push(o + i * tw);
  return out;
}
export function drawFeastFar(ctx: CanvasRenderingContext2D, f: FeastPlay, v: FeastView): void { enlarging(ctx, () => layFar(ctx, f, v)); }
function layFar(ctx: CanvasRenderingContext2D, f: FeastPlay, v: FeastView): void {
  if (!f.row.far.length) return;
  const [tw, th] = FEAST_FRAMES.farTable, top = v.y0 + (v.y1 - v.y0) * FAR.line;
  for (const x of farTables(v)) drawFeast(ctx, 'farTable', x, top, tw, th);
  for (const { n, x, y0, w, h, flip } of farShown(f.row, v)) drawFeast(ctx, n, x - w / 2, y0, w, h, { flip });
}

const coats = new WeakMap<object, Coat[]>();
const coatsFor = (row: FeastPlay['row']): Coat[] => { let c = coats.get(row); if (!c) coats.set(row, (c = coatsOf(row))); return c; };
/** a coat's strip from a to b (world x), its top's middle line at y, sheared k */
function strip(ctx: CanvasRenderingContext2D, c: Coat, a: number, b: number, y: number, k = 0) {
  const { w, h, up } = ICING;
  for (let x = a; x < b - 0.01; ) {
    const u = (((c.u0 + (x - c.x0) * c.k) % w) + w) % w, x2 = Math.min(b, x + (w - u) / c.k), u1 = Math.min(w, u + (x2 - x) * c.k);
    ctx.save();
    ctx.transform(1, k, 0, 1, x, y + (x - a) * k - up);
    // (a hair on under the next piece: no background through the join)
    const u2 = Math.min(w, u1 + 0.4 * c.k);
    drawFeast(ctx, 'icingTop', 0, 0, x2 - x + (u2 - u1) / c.k, h, { u0: u / w, u1: u2 / w });
    ctx.restore();
    x = Math.max(x2, x + 0.5);
  }
}
/** the icing over cakes and slopes (w5FeastIcing.ts): first every bare side's crust, then each coat, its two ends over it, the highest first */
function drawCoats(ctx: CanvasRenderingContext2D, f: FeastPlay, v: FeastView) {
  const all = coatsFor(f.row).filter((c) => c.x1 + 12 > v.x0 && c.x0 - 12 < v.x1);
  const [sw, sh] = FEAST_FRAMES.cakeSide, [ew, eh] = FEAST_FRAMES.icingEnd;
  for (const c of all) for (const [e, side] of [[c.left, -1], [c.right, 1]] as const) {
    if (!e || e.x < v.x0 - 30 || e.x > v.x1 + 30) continue;
    // (down to its plate, before whatever table stands by it; against another cake only as far as that one's top)
    const own = standingsFor(f.row).find((q) => Math.abs((side < 0 ? q.x0 : q.x1) - e.x) < 1), free = !!own && (side < 0 ? own.left : own.right);
    if (!free && e.drop < 16) continue;
    const y1 = Math.min(v.y1, free ? Infinity : e.y + e.drop - 4, own ? own.foot - 3 : e.y + CAKE.deep);
    for (let y = e.y + 6; y < y1; ) {
      const v0 = (((y % sh) + sh) % sh) / sh, y2 = Math.min(y1, y + (1 - v0) * sh);
      if (y2 > v.y0) drawFeast(ctx, 'cakeSide', side < 0 ? e.x - 6 : e.x + 6 - sw, y, sw, y2 - y, { v0, v1: v0 + (y2 - y) / sh, flip: side > 0 });
      y = y2 + 0.001;
    }
  }
  for (const c of all) {
    if (c.y - ICING.up > v.y1) continue;
    for (const p of c.parts) {
      const a = Math.max(p.x0, v.x0, c.left ? c.x0 + c.left.reach : c.x0), b = Math.min(p.x1, v.x1, c.right ? c.x1 - c.right.reach : c.x1);
      if (b <= a) continue;
      if (p.slope < 0) { strip(ctx, c, a, b, p.y); continue; }
      // (a slice at a time, each sheared to the slope across it, from the slope's own start: they never slide as the view moves)
      const m = pathOf(f.row.icing[p.slope]), S = 48;
      for (let x = p.x0 + Math.floor((a - p.x0) / S) * S; x < b; x += S) {
        const q = Math.max(x, a), z = Math.min(x + S, b), ya = mossY(m, x), k = (mossY(m, Math.min(x + S, p.x1)) - ya) / (Math.min(x + S, p.x1) - x);
        if (z > q) strip(ctx, c, q, z, ya + (q - x) * k, k);
      }
    }
    for (const [e, side] of [[c.left, -1], [c.right, 1]] as const) if (e && e.x > v.x0 - ew && e.x < v.x1 + ew) {
      const s = e.reach / ICING.end, w = ew * s, off = ICING.corner[0] * s;
      drawFeast(ctx, e.wall ? 'icingWall' : e.long ? 'icingEndLong' : 'icingEnd', side < 0 ? e.x - off : e.x + off - w, e.y - ICING.corner[1], w, eh, { flip: side > 0 });
    }
  }
}
const stood0 = new WeakMap<object, Standing[]>();
const standingsFor = (row: FeastPlay['row']): Standing[] => { let c = stood0.get(row); if (!c) stood0.set(row, (c = standings(row))); return c; };
/** the tablecloth's folds from `top` down over x0..x1, sinking into the dusk */
/** how far down a cloth falls before the dusk has it all (px): past the ground beside the tallest table, so no plain brown shows there */
const FALL = 1000;
const CLOTH = ['clothFace', 'clothFaceB', 'clothFaceC'] as const;
function folds(ctx: CanvasRenderingContext2D, x0: number, x1: number, top: number, v: FeastView, cloth: number) {
  const [w] = FEAST_FRAMES.clothFace, h = FALL, a = Math.max(x0, v.x0), b = Math.min(x1, v.x1), c = Math.max(top, v.y0), d = Math.min(top + h, v.y1);
  if (b <= a) return;
  if (d > c) for (let i = Math.floor(a / w); i * w < b; i++) {
    const p = Math.max(a, i * w), q = Math.min(b, (i + 1) * w);
    if (q > p) drawFeast(ctx, CLOTH[cloth], p, c, q - p, d - c, { u0: p / w - i, u1: q / w - i, v0: (c - top) / h, v1: (d - top) / h });
  }
  if (top + h < v.y1) { ctx.fillStyle = DUSK; ctx.fillRect(a, Math.max(v.y0, top + h - 1), b - a, v.y1 - Math.max(v.y0, top + h - 1)); }
}
/** a china plate under a cake's foot, from a to b, cut from the painted one: its two ends where no other cake stands against it, its middle over and over between */
const PLATE = { out: 30, foot: 45 } as const;
function plate(ctx: CanvasRenderingContext2D, a: number, b: number, foot: number, left: boolean, right: boolean) {
  const [w, h] = FEAST_FRAMES.plateL, x0 = left ? a - PLATE.out : a, x1 = right ? b + PLATE.out : b, y = foot - PLATE.foot;
  const l = left ? Math.min(w, (x1 - x0) / 2) : 0, r = right ? Math.min(w, (x1 - x0) / 2) : 0;
  drawFeast(ctx, 'plateShade', x0 + (left ? 8 : 0), foot + 4, x1 - x0 - (left ? 8 : 0) - (right ? 8 : 0), 32);
  // (its middle turn about, an odd number of times: each piece's rim runs on into the next one's, and into the ends')
  const mid = x1 - x0 - l - r, n = Math.max(1, 2 * Math.round((mid / FEAST_FRAMES.plateM[0] - 1) / 2) + 1), mw = mid / n;
  if (mid > 0) for (let i = 0; i < n; i++) drawFeast(ctx, 'plateM', x0 + l + i * mw - 0.5, y, mw + 1, h, { flip: i % 2 === 1 });
  if (l) drawFeast(ctx, 'plateL', x0, y, l, h);
  if (r) drawFeast(ctx, 'plateR', x1 - r, y, r, h);
}
const laid = new WeakMap<object, Table[]>();
const tablesFor = (row: FeastPlay['row']): Table[] => { let c = laid.get(row); if (!c) laid.set(row, (c = tables(row, standingsFor(row)))); return c; };
/** a table's lace edge: the painted cloth's own round ends where it hangs free, its middle tiled between, the whole drawn out or in a little so they meet */
function lace(ctx: CanvasRenderingContext2D, t: Table, v: FeastView) {
  const [ew, eh] = FEAST_FRAMES.clothEnd, half = FEAST_FRAMES.clothTop[0] / 2, y = t.y - EDGE.cloth, L = t.left.out > 0, R = t.right.out > 0;
  const x0 = t.x0 - t.left.out, x1 = t.x1 + t.right.out, W = x1 - x0, ends = (L ? ew : 0) + (R ? ew : 0);
  // (with two round ends, whole halves of the tile between them; with one or none the tile runs on from it, to be cut where it meets a wall)
  let n = 0, k = 1;
  if (L && R) { n = Math.max(0, Math.round((W - ends) / half)); if (n === 0 || W / (ends + (n - 1) * half) < (ends + n * half) / W) n = Math.max(0, n - 1); k = W / (ends + n * half); }
  const e = Math.min(ew * k, W), from = R && !L ? x1 - e : x0 + (L ? e : 0), to = R ? x1 - e : x1, tw = half * k;
  if (L || !R) for (let j = 0; ; j++) {
    const a = from + j * tw, b = Math.min(to, a + tw);
    if (a >= Math.min(to - 0.5, v.x1)) break;
    if (b > v.x0) drawFeast(ctx, 'clothTop', a, y, b - a + 0.5, eh, { u0: j % 2 ? 0.5 : 0, u1: (j % 2 ? 0.5 : 0) + ((b - a) / tw) / 2 });
  }
  if (R && !L) for (let j = 0; ; j++) {
    const b = to - j * tw, a = Math.max(x0, b - tw);
    if (b <= Math.max(x0 + 0.5, v.x0)) break;
    if (a < v.x1) drawFeast(ctx, 'clothTop', a, y, b - a + 0.5, eh, { u0: (j % 2 ? 0.5 : 1) - ((b - a) / tw) / 2, u1: j % 2 ? 0.5 : 1 });
  }
  if (L && x0 + e > v.x0) drawFeast(ctx, 'clothEnd', x0, y, e, eh);
  if (R && x1 - e < v.x1) drawFeast(ctx, 'clothEnd', x1 - e, y, e, eh, { flip: true });
}

/** a slope's underside: CAKE.deep under it, but never higher than the foot of the cake it goes on from */
const underside = (f: FeastPlay, m: MossPath) => {
  const foot = standingsFor(f.row).find((c) => Math.abs(c.x1 - m.x0) < 1)?.foot ?? -Infinity;
  return (x: number) => Math.max(foot, mossY(m, x) + CAKE.deep);
};
/** the ground the feast lays: tablecloth, cakes on their plates, and the icing slopes (before every other piece) */
export function drawFeastGround(ctx: CanvasRenderingContext2D, f: FeastPlay, v: FeastView): void { enlarging(ctx, () => layGround(ctx, f, v)); }
function layGround(ctx: CanvasRenderingContext2D, f: FeastPlay, v: FeastView): void {
  const inView = (q: { x0: number; x1: number }) => q.x1 > v.x0 - 30 && q.x0 < v.x1 + 30;
  const cakes = standingsFor(f.row).filter(inView);
  // the cloth and the plate under a slope follow it down, a slice at a time, each sheared to the slope across it
  for (const r of f.row.icing) {
    const m = pathOf(r), x0 = Math.max(m.x0, v.x0), x1 = Math.min(m.x1, v.x1);
    if (x1 <= x0) continue;
    const S = 48, under = underside(f, m), cloth = tablesFor(f.row).find((t) => Math.abs(t.x1 - m.x0) < 1)?.cloth ?? 0;
    for (let x = m.x0 + Math.floor((x0 - m.x0) / S) * S; x < x1; x += S) {
      const z = Math.min(x + S, m.x1), ya = under(x), k = (under(z) - ya) / (z - x), fh = FALL, [fw] = FEAST_FRAMES.clothFace, u0 = (((x % fw) + fw) % fw) / fw, ph = FEAST_FRAMES.plateM[1];
      ctx.save();
      ctx.transform(1, k, 0, 1, x, ya);
      if (ya + fh < v.y1 + 60) { ctx.fillStyle = DUSK; ctx.fillRect(0, fh - 1, z - x + 0.6, v.y1 + 200 - ya); }
      drawFeast(ctx, CLOTH[cloth], 0, 0, z - x + 0.6, fh, { u0, u1: Math.min(1, u0 + (z - x) / fw) });
      drawFeast(ctx, 'plateM', 0, -PLATE.foot, z - x + 0.6, ph);
      ctx.restore();
    }
  }
  // every table, the lowest first: its cloth's folds, a free side rolling away into shadow, then its lace
  for (const t of tablesFor(f.row)) if (t.x1 + 60 > v.x0 && t.x0 - 60 < v.x1 && t.y < v.y1 + EDGE.cloth) {
    const a = t.x0 - t.left.out * 0.6, b = t.x1 + t.right.out * 0.6, top = t.y + 6, [hw] = FEAST_FRAMES.hem;
    folds(ctx, a, b, top, v, t.cloth);
    for (const [e, x, flip] of [[t.left, a, false], [t.right, b - hw, true]] as const) {
      const y0 = Math.max(top, e.side), y1 = Math.min(v.y1, top + FALL * 0.8);
      if (y1 > y0 + 4) drawFeast(ctx, 'hem', x, y0, hw, y1 - y0, { flip });
    }
    lace(ctx, t, v);
  }
  // the plates, then what stands on them
  for (const c of cakes) if (c.foot - 60 < v.y1) plate(ctx, c.x0, c.x1, c.foot, c.left, c.right);
  // the slopes: a thick slice of cake that follows them down
  for (const r of f.row.icing) {
    const m = pathOf(r), x0 = Math.max(m.x0, v.x0), x1 = Math.min(m.x1, v.x1);
    if (x1 <= x0) continue;
    const xs: number[] = [];
    for (let x = x0; ; x = Math.min(x1, x + 24)) { xs.push(x); if (x >= x1) break; }
    ctx.save();
    ctx.beginPath();
    let top = Infinity, low = -Infinity;
    for (const x of xs) { const y = mossY(m, x); top = Math.min(top, y); low = Math.max(low, y); ctx.lineTo(x, y + 2); }
    const under = underside(f, m);
    for (const x of xs.reverse()) ctx.lineTo(x, under(x));
    ctx.closePath();
    ctx.clip();
    face(ctx, 'icingBody', 0, 0, x0, x1, Math.max(top, v.y0), Math.min(v.y1, Math.max(low + CAKE.deep, under(x0))));
    ctx.restore();
  }
  // the cakes, each down to its plate
  for (const c of cakes) {
    const on = f.row.icing.some((r) => r.pts[0].x === c.x1 && r.pts[0].y === c.y) ? 1 : 0; // (a pixel on, under the slope that goes on from it)
    face(ctx, 'icingBody', 0, 0, Math.max(c.x0, v.x0), Math.min(c.x1 + on, v.x1), Math.max(c.y, v.y0), Math.min(c.foot, v.y1));
    // (its sides turn out of the light, and its foot is in the plate's own shade)
    const w = Math.min(FEAST_FRAMES.cakeShade[0], (c.x1 - c.x0) * 0.4), top = Math.max(c.y, v.y0), h = Math.min(c.foot, v.y1) - top;
    if (h > 0 && c.left) drawFeast(ctx, 'cakeShade', c.x0, top, w, h);
    if (h > 0 && c.right && !on) drawFeast(ctx, 'cakeShade', c.x1 - w, top, w, h, { flip: true });
  }
  drawCoats(ctx, f, v);
  for (const c of cakes) if (c.foot < v.y1 + 20) {
    if (c.left) drawFeast(ctx, 'crumbs', c.x0 - 14, c.foot - 11, 56, 16);
    if (c.right && !f.row.icing.some((r) => Math.abs(r.pts[0].x - c.x1) < 1)) drawFeast(ctx, 'crumbs', c.x1 - 38, c.foot - 10, 56, 16, { flip: true });
  }
}

/** a picture `w` x `h`, its foot's middle at (x, foot), stretched sx, sy about its foot and turned `rot` about it */
function stood(ctx: CanvasRenderingContext2D, n: FeastFrame, x: number, foot: number, w: number, h: number, o: { sx?: number; sy?: number; rot?: number; flip?: boolean } = {}) {
  const W = w * (o.sx ?? 1), H = h * (o.sy ?? 1);
  if (!o.rot) { drawFeast(ctx, n, x - W / 2, foot - H, W, H, { flip: o.flip }); return; }
  ctx.save();
  ctx.translate(x, foot);
  ctx.rotate(o.rot);
  drawFeast(ctx, n, -W / 2, -H, W, H, { flip: o.flip });
  ctx.restore();
}

/** a cookie nobody stands on: so often (s) crumbs come out of its crack, and so long each falls (s) */
const IDLE = { every: 3.2, falls: 0.8 } as const;
/** a cookie on its two silk threads: whole; cracked where he stands, its two pieces sagging apart and shaking, its crumbs falling; broken, they drop away
 *  and the threads fly up */
function drawCookie(ctx: CanvasRenderingContext2D, c: { x: number; y: number }, k: { crack: number; broke: number }, timer: number | undefined, broken: boolean, t: number, hold: number, up: number) {
  const { w: W, h: H } = COOKIE, x0 = c.x - W / 2, y0 = c.y - 5, cut = Number.isNaN(k.crack) ? 0 : k.crack, at = W / 2 + cut;
  /** one half, its broken edge jagged, turned `rot` about its outer end, moved dx, dy */
  const half = (d: -1 | 1, dx: number, dy: number, rot: number, alpha: number) => {
    ctx.save();
    ctx.translate(x0 + (d < 0 ? 13 : W - 13) + dx, y0 + 14 + dy);
    ctx.rotate(rot);
    ctx.translate(-(d < 0 ? 13 : W - 13), -14);
    const jag = () => JAG.forEach((j, i) => ctx.lineTo(at + j, (i * H) / (JAG.length - 1)));
    ctx.beginPath();
    ctx.moveTo(d < 0 ? -4 : W + 4, -4);
    ctx.lineTo(at, -4);
    jag();
    ctx.lineTo(d < 0 ? -4 : W + 4, H);
    ctx.closePath();
    ctx.save();
    ctx.clip();
    drawFeast(ctx, 'cookie', 0, 0, W, H, { alpha });
    ctx.restore();
    // (the bare crumb along the break)
    ctx.beginPath();
    jag();
    ctx.globalAlpha *= alpha;
    ctx.strokeStyle = '#5f3518'; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.restore();
  };
  if (broken) {
    if (k.broke > 0.9) return;
    const u = k.broke, fall = 14 + 0.5 * 1500 * u * u;
    drawHungSilk(ctx, { x: x0, y: y0 + 6 - 900 * u, width: W, height: 8 }, up);
    for (const d of [-1, 1] as const) half(d, d * 26 * u, fall, d * u * 1.6, Math.max(0, 1 - u / 0.9));
    // (golden crumbs fly up from the break and fall, two chips among them)
    for (let i = 0; i < 12; i++) {
      const r = (i * 0.618034) % 1, s = (i * i * 0.754878 + 0.2) % 1, n = i % 6 === 4 ? 'chip' : CRUMBS[i % 3], z = n === 'chip' ? 11 : 7 + 7 * s;
      drawFeast(ctx, n, x0 + at + (r - 0.5) * (30 + 260 * u) - z / 2, c.y - (150 + 190 * s) * u + 700 * u * u - z / 2, z, z, { alpha: Math.max(0, 1 - Math.max(0, u - 0.4) / 0.5) });
    }
    return;
  }
  const on = timer !== undefined, u = on ? 1 - timer / hold : 0, shake = on ? Math.sin(t * 52) * (0.6 + 1.8 * u) : 0;
  if (u < COOKIE.second) {
    drawFeast(ctx, 'cookie', x0 + shake * 0.5, y0 + u * 3, W, H);
    // (a crack where he stands, running down it as he waits)
    if (on) {
      const n = Math.min(JAG.length, 3 + Math.floor((u / COOKIE.second) * (JAG.length - 2)));
      for (const [col, lw, dx] of [['rgba(255, 226, 170, 0.8)', 2, 2], ['#4f2a14', 2.6, 0]] as const) {
        ctx.beginPath();
        for (let i = 0; i < n; i++) ctx.lineTo(x0 + shake * 0.5 + at + JAG[i] + dx, y0 + 3 + u * 3 + (i * (H - 5)) / (JAG.length - 1));
        ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.stroke();
      }
    }
  }
  // (each piece held by its own thread, its broken end sinking)
  else for (const d of [-1, 1] as const) half(d, shake * 0.5 + d * (1 + 3 * u), u * 3, d * (0.04 + 0.12 * (u - COOKIE.second)), 1);
  drawHungSilk(ctx, { x: x0 + (on ? shake * 0.5 : 0), y: y0 + 4 + u * 3, width: W, height: 32 }, up);
  if (!on) {
    // (nobody on it: now and then two or three crumbs come out of its crack, each cookie in its own time)
    const beat = t / IDLE.every + ((c.x * 0.618034) % 1), n = 2 + (Math.floor(beat) % 2), s0 = (beat % 1) * IDLE.every;
    for (let i = 0; i < n; i++) {
      const p = (s0 - i * 0.22) / IDLE.falls, s = 6 + (i % 2) * 2.5;
      if (p > 0 && p < 1) drawFeast(ctx, CRUMBS[i % 3], x0 + W * COOKIE_CRACK + (i - 1) * 5 - s / 2, y0 + H - 8 + 90 * p * p, s, s, { alpha: Math.min(1, 3 * (1 - p)) });
    }
    return;
  }
  if (Number.isNaN(k.crack)) return;
  for (let i = 0; i < 5; i++) {
    // (each crumb falls from the crack over and over, each on its own beat)
    const p = (u * 2.6 + i * 0.37) % 1;
    if (u * 2.6 < i * 0.3) continue;
    const s = 8 + (i % 3) * 3;
    drawFeast(ctx, CRUMBS[i % 3], c.x + k.crack + (i - 2) * 9 - s / 2, c.y + 26 + 130 * p * p, s, s, { alpha: 1 - p * 0.7 });
  }
}

/** everything he may stand on or bump, behind him */
export function drawFeastBack(ctx: CanvasRenderingContext2D, f: FeastPlay, v: FeastView): void {
  const vis = (x: number, pad: number) => x > v.x0 - pad && x < v.x1 + pad;
  const { row: R, st } = f, t = st.t;
  for (const r of R.ribbons) {
    if (!vis(r.x, 60)) continue;
    const [mw, mh] = FEAST_FRAMES.ribbonMid, [tw, th] = FEAST_FRAMES.ribbonTail, [bw, bh] = FEAST_FRAMES.ribbonBow, end = r.bottom - th * 0.6;
    // (it sways in short lengths, each a hair beside the last: no step in its edge)
    const S = mh / 8, sway = (y: number) => Math.sin(t * 1.1 + (y - r.top) * 0.01) * 1.5;
    // (counted up from its tail, so its shine runs on into it)
    for (let i = Math.max(0, Math.floor((end - v.y1) / S)); end - i * S > Math.max(r.top, v.y0); i++) {
      const h = Math.min(S, end - i * S - r.top), y = end - i * S - h, v1 = 1 - (i % 8) / 8;
      drawFeast(ctx, 'ribbonMid', r.x - mw / 2 + sway(y), y, mw, h + 0.5, { v0: v1 - h / mh, v1 });
    }
    drawFeast(ctx, 'ribbonTail', r.x - tw / 2 + sway(end), end, tw, th);
    drawFeast(ctx, 'ribbonBow', r.x - bw / 2, r.top - bh * 0.7, bw, bh);
  }
  for (const c of R.cream) {
    if (c.x1 < v.x0 || c.x0 > v.x1) continue;
    const n = Math.max(1, Math.round((c.x1 - c.x0) / FEAST_FRAMES.cream[0])), w = (c.x1 - c.x0) / n;
    for (let i = 0; i < n; i++) drawFeast(ctx, 'cream', c.x0 + i * w - 4, c.y + CREAM.sink - CREAM.h, w + 8, CREAM.h, { flip: i % 2 === 1 });
  }
  for (const c of R.cubes) if (vis(c.x, 60)) for (let k = 0; k < c.n; k++) {
    drawFeast(ctx, (Math.round(c.x / 60) + k) % 2 ? 'cubeB' : 'cubeA', c.x - CUBE.w / 2 - 1, c.y - (k + 1) * CUBE.h - 1, CUBE.w + 2, CUBE.h + 3);
  }
  R.bridges.forEach((b, bi) => {
    for (let i = 0; i < b.n; i++) {
      const x = b.x0 + i * (JELLY.w + b.gap) + JELLY.w / 2;
      if (vis(x, 90)) stood(ctx, JELLIES[(i + bi) % 3], x, b.foot + 2, JELLY.w + 6, JELLY.h + 4, jellyShape(st.jellies[bi][i], t + i * 0.7));
    }
  });
  R.drops.forEach((d, i) => {
    const x = (d.x0 + d.x1) / 2, w = Math.abs(d.x1 - d.x0);
    if (vis(x, w)) stood(ctx, 'jellyBig', x, d.foot + 2, w + 2, DROP.h + 4, { ...jellyShape(st.big[i], t, f.heaving(i) ? 1 : 0), sx: 1 });
  });
  R.cookies.forEach((c, i) => {
    const q = f.plat(c.id);
    if (q && vis(c.x, 120)) drawCookie(ctx, c, st.cookies[i], q.fragileTimer, !!q.broken, t, q.creak ?? HOLD, v.y0 - 20);
  });
  R.beetles.forEach((b, i) => {
    if (!vis(b.x, 90)) return;
    // (it swells with the breath its shell rises on; the bubble grows and shrinks with it)
    const u = Math.sin((st.breath[i] * 2 * Math.PI) / BEETLE.period);
    stood(ctx, u > 0 ? 'beetleB' : 'beetleA', b.x, b.y + 3, BEETLE.w, BEETLE.h + BEETLE.amp * u, { flip: !!b.flip });
  });
  const sn = f.sniffing;
  for (const s of R.sniffs) {
    if (!vis(s.x, 60)) continue;
    // (bumped, it jiggles)
    const j = sn?.cake === s ? Math.exp(-sn.t * 6) * Math.sin(sn.t * 38) * 0.06 : 0;
    const [w, h] = FEAST_FRAMES[CAKES[s.take]];
    stood(ctx, CAKES[s.take], s.x, s.y + 3, w, h, { sx: 1 + j, sy: 1 - j });
  }
}

/** DOT TUGS HIM BACK, over him (her own painted frames, a stand-in for the painted tug): she darts to his back as he leans in, takes hold
 *  and pulls away from the cake, leaning right back */
export function drawFeastFront(ctx: CanvasRenderingContext2D, f: FeastPlay, hero: { x: number; y: number } | null): void {
  const sn = f.sniffing;
  if (!sn || !hero || sn.t <= 0.2) return;
  const inn = Math.min(1, (sn.t - 0.2) / 0.25), pull = sn.tug > 0 ? 1 : 0;
  const x = hero.x - sn.dir * (SNIFF.at + 34 * (1 - inn) + 6 * Math.sin(sn.t * 26) * pull), y = hero.y - 58 - 30 * (1 - inn);
  drawDotFrame(ctx, pull ? 'yelp' : 'flinch', x, y, SNIFF.dot, sn.dir, -0.4 * pull);
}
