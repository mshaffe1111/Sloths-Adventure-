/**
 * swoopTops — THE TREETOPS IN PAINT (8-6; ENG-SWIM's hook, ART-W6's crowns): whole crowns of our own painted trees by moonlight (reference/art/w8-treetops/crowns.py on t-art-w6), stacked down any hill as a wood
 * stands on a slope, each lower one pale before the dark foot of the one over it. Laid once by its line and baked into the wave's picture (swoopArt.ts bake), never drawn crown by crown while he flies.
 */
import AT from '../assets/w8/crowns.json' with { type: 'json' };
import { trackAtlas } from './atlasLoader.ts';
import type { Treetops } from './swoop.ts';

const URL_ = new URL('../assets/w8/crowns.webp', import.meta.url).href;
type Kind = { box: readonly number[]; rim: ReadonlyArray<readonly number[]> };
const KINDS = AT.crowns as unknown as Record<string, Kind>, NAMES = Object.keys(KINDS), /** (the wide ones have a dark foot: small, they stood on the slopes as little mushrooms) */ SMALL = ['mangrove', 'bush'], HI = AT.hi;
/** `out`: no leaf stands further over the line his feet touch than this (px); `in_`: and where it lies further under it than this, one more crown goes; `sizes`: the great ones first, the small ones in what is left;
 *  `sprig`: a sprig stands out so far (px), only on a slope; `deep`: how far down the wood is filled; `night`: how dark it is down there */
export const CROWNS = { out: 2.5, in_: 7, sizes: [1.5, 1.2, 0.92, 0.7, 0.5, 0.36, 0.25, 0.22], deep: 1150, sprig: 15, night: 0.9 } as const;
export interface Crown8 { /** one of the four crowns, or a stretch of trunk */ kind: string; x: number; y: number; k: number; flip: boolean; night: number; /** of the rows inside: it may give way to a trunk */ row?: boolean }
let pic: HTMLImageElement | null = null, asked = false;
const MORE = AT.more as unknown as Record<string, readonly number[]>, box = (k: string): readonly number[] => MORE[k] ?? KINDS[k].box;
const cuts = new Map<string, HTMLCanvasElement>();
export function hemReady(): boolean {
  if (!asked && typeof Image !== 'undefined') { asked = true; const im = new Image(); trackAtlas(im, URL_, () => { pic = im; }, () => { asked = false; }, () => { pic = null; asked = false; cuts.clear(); }); }
  return !!pic;
}
/** the wood on the hills from `a` to `b`: the same line, the same wood, always */
export function wood(T: Treetops, a: number, b: number): Crown8[] {
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const out: Crown8[] = [], line: Array<{ x: number; y: number; nx: number; ny: number; done: boolean }> = [];
  for (let x = a, s = 1e9; x < b; x += 1) { const m = T.slope(x), l = Math.hypot(1, m); s += l; if (s >= 5) { s = 0; line.push({ x, y: T.at(x), nx: m / l, ny: -1 / l, done: false }); } }
  const N = line.length, at = (x: number) => line[Math.max(0, Math.min(N - 1, lookup[Math.max(0, Math.min(lookup.length - 1, Math.floor((x - a) / 4)))]))], lookup: number[] = [];
  for (let i = 0, x = a; x < b; x += 4) { while (i < N - 1 && line[i].x < x) i++; lookup.push(i); }
  // how far a point stands out over the line (px; under 0: inside), measured across it
  // (from a table, a point every 2 px: it is asked a million times)
  const Y = new Float32Array(Math.ceil((b - a) / 2) + 1200).map((_, i) => T.at(a - 1200 + i * 2)), NY = Y.map((y, i) => 1 / Math.hypot(1, ((Y[i + 1] ?? y) - y) / 2));
  const over = (x: number, y: number) => { const i = Math.max(0, Math.min(Y.length - 1, Math.round((x - a + 1200) / 2))); return (Y[i] - y) * NY[i]; };
  const rims = (c: Crown8) => KINDS[c.kind].rim.map(([u, v]) => [c.x + (c.flip ? -u : u) * c.k, c.y + v * c.k] as const);
  // two alike side by side, as large and as high as each other, look like one and its mirror: never
  const twin = (c: Crown8) => c.k >= 0.45 && out.some((o) => o.kind === c.kind && Math.abs(o.x - c.x) < ((KINDS[c.kind].box[2] / HI) * (o.k + c.k)) * 0.6 && Math.abs(o.y - c.y) < (KINDS[c.kind].box[3] / HI) * c.k * 0.4 && Math.max(o.k, c.k) / Math.min(o.k, c.k) < 1.4);
  // how far its furthest leaf stands out
  const far_ = (c: Crown8) => { let m = -1e9; const f = (c.flip ? -1 : 1) * c.k; for (const q of KINDS[c.kind].rim) { const v = over(c.x + q[0] * f, c.y + q[1] * c.k); if (v > m) m = v; } return m; };
  let last = '';
  for (const k of CROWNS.sizes) {
    const step = Math.max(1, Math.round((k * 26) / 5)), want = k < 0.24 ? 1 : Math.max(3, Math.round((k * 50) / 5));
    for (let i = Math.floor(rnd() * step); i < N; i += step) {
      const p = line[i]; if (p.done) continue;
      let best: Crown8 | null = null, most = 0;
      for (let t = 0; t < 7; t++) {
        const of = k < 0.45 ? SMALL : NAMES, kind = of[Math.floor(rnd() * of.length)]; if (kind === last && t < 4) continue;
        const h = KINDS[kind].box[3] / HI, w = KINDS[kind].box[2] / HI, c: Crown8 = { kind, x: p.x - p.nx * (w / 2) * k + (rnd() - 0.5) * 30 * k, y: p.y - h * k * (0.62 * (1 + p.ny) + 0.02), k: k * (0.92 + 0.16 * rnd()), flip: rnd() < 0.5, night: 0 };
        for (let n = 0; n < 9; n++) { let far = -1e9; far = far_(c); const d = far - CROWNS.out; if (Math.abs(d) < 0.5) break; c.x -= p.nx * d * 0.9; c.y -= p.ny * d * 0.9; }
        if (twin(c) || far_(c) > CROWNS.out + 1.5) continue;
        const got = new Set<number>(); for (const [x, y] of rims(c)) if (over(x, y) > -CROWNS.in_) for (let j = Math.max(0, lookup[Math.max(0, Math.min(lookup.length - 1, Math.floor((x - a) / 4)))] - 5); j < N && line[j].x < x + 14; j++) if (!line[j].done && Math.hypot(line[j].x - x, line[j].y - y) < 13) got.add(j);
        if (got.size > most) { most = got.size; best = c; }
      }
      if (best && most >= want) { last = best.kind; out.push(best); for (const [x, y] of rims(best)) if (over(x, y) > -CROWNS.in_) for (let j = Math.max(0, lookup[Math.max(0, Math.min(lookup.length - 1, Math.floor((x - a) / 4)))] - 5); j < N && line[j].x < x + 14; j++) if (Math.hypot(line[j].x - x, line[j].y - y) < 13) line[j].done = true; }
    }
  }
  // where no crown went in (the bottom of a narrow dip), small bushes side by side: it was bare dark there
  for (let i = 0; i < N; i++) {
    if (line[i].done) continue; let j = i; while (j < N - 1 && !line[j + 1].done) j++;
    if ((j - i + 1) * 5 >= 25) for (let q = i + 2; q <= j; q += 5) { const p = line[q], k = 0.2 + 0.06 * rnd(); out.push({ kind: SMALL[Math.floor(rnd() * 2)], x: p.x - p.nx * 14, y: p.y - 4 + 14 * (1 + p.ny), k, flip: rnd() < 0.5, night: 0 }); }
    i = j;
  }
  // and always across the bottom of a narrow dip: the crowns of its two sides end there in their own dark
  for (let x = a + 100; x < b - 100; x += 4) if (T.at(x) >= T.at(x - 4) && T.at(x) > T.at(x + 4) && T.at(x) - Math.min(T.at(x - 50), T.at(x + 50)) > 14) for (let u = -30; u <= 30; u += 15) { const c: Crown8 = { kind: SMALL[Math.floor(rnd() * 2)], x: x + u + (rnd() - 0.5) * 6, y: T.at(x) - 5 - Math.abs(u) * 0.3 + 6 * rnd(), k: 0.28 + 0.08 * rnd(), flip: rnd() < 0.5, night: 0 }; const [, , w, h] = KINDS[c.kind].box; if ([-0.42, 0.42].every((q) => over(c.x + q * (w / HI) * c.k, c.y + (h / HI) * c.k * 0.45) < 12)) out.push(c); }
  // the wood inside, crown behind crown, darker the deeper it stands
  for (let row = 0, y = -1e3; row < 60; row++) {
    if (!row) { y = Math.min(...line.map((q) => q.y)) + 90; } else y += 92;
    for (let x = a + (row % 2) * 95; x < b; x += 190) {
      const px = x + (rnd() - 0.5) * 80, py = y + (rnd() - 0.5) * 50, deep = -over(px, py); if (deep < 60 || py - T.at(px) > CROWNS.deep) continue;
      const c: Crown8 = { kind: NAMES[Math.floor(rnd() * NAMES.length)], x: px, y: py, k: 0.8 + 0.4 * rnd(), flip: rnd() < 0.5, night: 0 };
      for (let t = 1; t < 4 && twin(c); t++) c.kind = NAMES[(NAMES.indexOf(c.kind) + 1) % NAMES.length];
      if (far_(c) > -16) { c.k *= 0.6; if (far_(c) > -12) continue; }
      c.night = 1; c.row = true; out.push(c);
    }
  }
  for (const c of out) { if (MORE[c.kind]) continue; const d = c.y - KINDS[c.kind].box[3] / HI / 2 * c.k - T.at(c.x), w = Math.max(0, Math.min(1, Math.max(0, d) / 620)); c.night = Math.min(CROWNS.night, (c.night ? 0.3 : 0) + 0.62 * w); }
  // sprigs stand out of the rim here and there, on the slopes, never where he may stand: behind the leaves, a little of them over
  for (let i = 30, n = 0; i < N - 30; n++) {
    const p = line[i], kind = `sprig${n % 2}`, w = MORE[kind][2] / HI, h = MORE[kind][3] / HI, c: Crown8 = { kind, x: p.x - p.nx * (w * 0.5 - CROWNS.sprig), y: p.y - CROWNS.sprig * 0.8 - h * 0.12, k: 0.85 + 0.3 * rnd(), flip: p.nx > 0 === (n % 2 === 0), night: 0 };
    if (Math.abs(p.nx) < 0.93 && ![-70, 0, 70].some((d) => T.crown(p.x + d) || Math.abs(T.slope(p.x + d)) < 0.25) && [-0.5, -0.25, 0, 0.25, 0.5].every((u) => over(c.x + u * w * c.k, c.y + 0.12 * h) < CROWNS.sprig + 1)) out.push(c);
    i += 26 + Math.floor(rnd() * 34);
  }
  const low = (c: Crown8) => (c.kind[0] === 's' ? -1e4 : c.kind === 'trunk' ? c.y + 60 : c.y + (box(c.kind)[3] / HI) * c.k * 0.1);
  out.sort((p, q) => low(p) - low(q));
  // a trunk or two in every hill, out of the dark under a crown and down behind the crowns below it: where most of it is seen
  const leaf = (c: Crown8, x: number, y: number) => { const [, , w, h] = box(c.kind); return Math.abs(x - c.x) < (w / HI) * c.k * 0.42 && y > c.y + 10 && y < c.y + (h / HI) * c.k * 0.55; }, stems: Array<{ i: number; c: Crown8 }> = [];
  for (let x = a + 300; x < b - 300; x += 10) if (T.at(x) <= T.at(x - 10) && T.at(x) < T.at(x + 10) && T.at(x) < T.at(x + 260) - 80) {
    const found: Array<{ i: number; c: Crown8; seen: number }> = [];
    out.forEach((c, i) => { const [, , w, h] = box(c.kind), H = (h / HI) * c.k, W = (w / HI) * c.k; if (MORE[c.kind] || c.k < 0.6 || Math.abs(c.x - x) > 260 || c.y - T.at(x) > 420) return;
      for (const u of [-0.12, 0, 0.12]) { const tx = c.x + u * W, ty = c.y + H * (c.kind === 'bush' || c.kind === 'mangrove' ? 0.6 : 0.44); if (over(tx - 40, ty) > -30 || over(tx + 40, ty) > -30) continue; let seen = 0; for (let y = ty + 16; y < ty + 150; y += 12) { if (out.some((q, n) => n > i && !q.row && !MORE[q.kind] && (leaf(q, tx - 16, y) || leaf(q, tx + 16, y)))) break; seen++; } found.push({ i, c: { kind: 'trunk', x: tx, y: ty, k: 0.8 + 0.25 * rnd(), flip: rnd() < 0.5, night: Math.min(0.6, c.night) }, seen }); } });
    found.sort((p, q) => q.seen - p.seen); const one = found[0], two = found.find((q) => Math.abs(q.c.x - one.c.x) > 110); for (const q of [one, two]) if (q && q.seen > 3) stems.push(q);
  }
  for (const q of stems.sort((p, q) => q.i - p.i)) out.splice(q.i, 0, q.c); // (behind its own crown: laid over it, its top showed through on the leaves)
  return out.filter((c, n) => !(c.row && stems.some((q) => out.indexOf(q.c) < n && [30, 70, 110].some((d) => leaf(c, q.c.x - 14, q.c.y + d) || leaf(c, q.c.x + 14, q.c.y + d)))));
}
const laid = new WeakMap<Treetops, Crown8[]>();
/** one kind of crown, the night already in it (in ten steps) */
function cut(kind: string, night: number): HTMLCanvasElement {
  const n = Math.round(night * 10), key = kind + n, had = cuts.get(key); if (had) return had;
  const [x, y, w, h] = box(kind), c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d')!;
  g.drawImage(pic!, x, y, w, h, 0, 0, w, h); if (n) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = `rgba(9, 15, 28, ${n / 10})`; g.fillRect(0, 0, w, h); }
  cuts.set(key, c); return c;
}
/** the hills from x0 to x1; `from` is where the wood begins (x), so that two pictures meet with no seam */
export function layHem(g: CanvasRenderingContext2D, T: Treetops, from: number, x0: number, x1: number, _sharp: number): void {
  let all = laid.get(T); if (!all) { let to = x1 + 4000; for (let x = x1; x < x1 + 40000; x += 500) if (Math.abs(T.slope(x)) > 0.001) to = x + 2500; laid.set(T, (all = wood(T, from, to))); }
  for (const c of all) {
    const [, , w, h] = box(c.kind), W = (w / HI) * c.k, H = (h / HI) * c.k; if (c.x + W / 2 < x0 - 4 || c.x - W / 2 > x1 + 4) continue;
    g.save(); g.translate(c.x, c.y); if (c.flip) g.scale(-1, 1); g.drawImage(cut(c.kind, c.night), -W / 2, 0, W, H); g.restore();
  }
}
/** the rim of a hollow crown in leaves, from x0 to x1 along `y`: small crowns side by side, the same ones always */
export function layRim(g: CanvasRenderingContext2D, x0: number, x1: number, y: (x: number) => number): void {
  const n = Math.max(3, Math.round((x1 - x0) / 26));
  for (let i = 0; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n, kind = SMALL[(i * 5) % 7 < 4 ? 0 : 1], [, , w, h] = box(kind), k = 0.27 + 0.07 * ((i * 0.618) % 1); g.drawImage(cut(kind, 0.1), x - (w / HI / 2) * k, y(x) - 6 + 5 * ((i * 0.37) % 1), (w / HI) * k, (h / HI) * k); }
}
/** one crown by itself, the middle of its top at (x, y) */
export function layCrown(g: CanvasRenderingContext2D, kind: string, x: number, y: number, k: number, night: number, flip = false): void {
  const [, , w, h] = box(kind), W = (w / HI) * k; g.save(); g.translate(x, y); if (flip) g.scale(-1, 1); g.drawImage(cut(kind, night), -W / 2, 0, W, (h / HI) * k); g.restore();
}
