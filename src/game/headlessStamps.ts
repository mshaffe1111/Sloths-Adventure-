/**
 * WHAT A SET OF STAMPS LOOKS LIKE, for tests without a canvas (ENG-W6LEAF): recorded drawImage calls of ground squares laid on a grid of device pixels as a browser lays them:
 * smoothed between four pixels, never reading past the call's own source box, a side that falls inside a pixel covering only its share of it. The squares hold a made-up
 * picture, coarse as soil is, so a cut in the wrong place, a hair between two parts, a part left out or laid twice comes out as a number.
 */
export interface StampRec { src: unknown; a: number[] }
export interface Grid { a: number; e: number; f: number; /** the device pixels looked at */ x0: number; y0: number; x1: number; y1: number }
/** the paint at a place of the world: how much of it there is, 0..1 */
export type Paint = (x: number, y: number) => number;

const CHUNK = 256, PAD = 2, SKY = [150, 205, 215];
/** where a call's square lies: its corner in the world, and its pixels a world px */
const squareOf = (r: StampRec) => { const s = r.a[2] / r.a[6]; return { s, x: Math.round((r.a[4] - (r.a[0] / s - PAD)) / CHUNK) * CHUNK, y: Math.round((r.a[5] - (r.a[1] / s - PAD)) / CHUNK) * CHUNK }; };
/** the same squares, each stamped whole and once */
export const whole = (recs: readonly StampRec[]): StampRec[] => { const by = new Map<unknown, StampRec>(); for (const r of recs) if (!by.has(r.src)) { const q = squareOf(r); by.set(r.src, { src: r.src, a: [PAD * q.s, PAD * q.s, CHUNK * q.s, CHUNK * q.s, q.x, q.y, CHUNK, CHUNK] }); } return [...by.values()]; };
/** one pixel of the made-up soil: brown, its grain up to 40 of 255 from one pixel to the next */
const soil = (u: number, v: number, c: number) => 70 + c * -18 + (((Math.sin(u * 12.9898 + v * 78.233) * 43758.5453) % 1) + 1) % 1 * 40;

export function look(recs: readonly StampRec[], t: Grid, paint: Paint): Float64Array {
  const W = t.x1 - t.x0, H = t.y1 - t.y0, out = new Float64Array(W * H * 3).map((_, i) => SKY[i % 3]);
  for (const r of recs) {
    const q = squareOf(r), [sx, sy, sw, sh, dx, dy, dw, dh] = r.a, X0 = dx * t.a + t.e, X1 = (dx + dw) * t.a + t.e, Y0 = dy * t.a + t.f, Y1 = (dy + dh) * t.a + t.f, px = [0, 0, 0, 0];
    const texel = (u: number, v: number, w: number) => { const a = paint(q.x - PAD + (u + 0.5) / q.s, q.y - PAD + (v + 0.5) / q.s) * w; px[3] += a; for (let c = 0; c < 3; c++) px[c] += a * soil(u, v, c); };
    for (let y = Math.max(t.y0, Math.floor(Y0 + 1e-6)); y < Math.min(t.y1, Math.ceil(Y1 - 1e-6)); y++) for (let x = Math.max(t.x0, Math.floor(X0 + 1e-6)); x < Math.min(t.x1, Math.ceil(X1 - 1e-6)); x++) {
      const share = (Math.min(x + 1, X1) - Math.max(x, X0)) * (Math.min(y + 1, Y1) - Math.max(y, Y0));
      const u = Math.max(sx + 0.5, Math.min(sx + sw - 0.5, sx + ((x + 0.5 - X0) / (X1 - X0)) * sw)) - 0.5, v = Math.max(sy + 0.5, Math.min(sy + sh - 0.5, sy + ((y + 0.5 - Y0) / (Y1 - Y0)) * sh)) - 0.5;
      const iu = Math.floor(u + 1e-9), iv = Math.floor(v + 1e-9), fu = Math.max(0, u - iu), fv = Math.max(0, v - iv);
      px.fill(0);
      texel(iu, iv, (1 - fu) * (1 - fv)); texel(iu + 1, iv, fu * (1 - fv)); texel(iu, iv + 1, (1 - fu) * fv); texel(iu + 1, iv + 1, fu * fv);
      const at = ((y - t.y0) * W + x - t.x0) * 3;
      for (let c = 0; c < 3; c++) out[at + c] = out[at + c] * (1 - px[3] * share) + px[c] * share;
    }
  }
  return out;
}
/** the most a colour of any pixel differs between these stamps and the same squares stamped whole (`of`: the squares to go by, when these are faulty), of 255 */
export function mostApart(recs: readonly StampRec[], t: Grid, paint: Paint, of: readonly StampRec[] = recs): number {
  const a = look(recs, t, paint), b = look(whole(of), t, paint);
  let most = 0;
  for (let i = 0; i < a.length; i++) most = Math.max(most, Math.abs(a[i] - b[i]));
  return most;
}
/** the same stamps with a fault planted in them */
export const planted: Record<'a part left out' | 'a part laid twice, a little over' | 'a cut inside a pixel' | 'a part read three pixels off', (recs: readonly StampRec[], scale: number) => StampRec[]> = {
  'a part left out': (r) => r.filter((_, i) => i % 2 === 0),
  'a part laid twice, a little over': (r, s) => r.flatMap((q) => [q, { src: q.src, a: q.a.map((v, i) => (i === 5 ? v - 1.5 / s : v)) }]),
  'a cut inside a pixel': (r, s) => r.flatMap(({ src, a }) => { const w = Math.floor((a[6] * s) / 2) / s + 0.5 / s, k = a[2] / a[6]; return [{ src, a: [a[0], a[1], w * k, a[3], a[4], a[5], w, a[7]] }, { src, a: [a[0] + w * k, a[1], a[2] - w * k, a[3], a[4] + w, a[5], a[6] - w, a[7]] }]; }),
  'a part read three pixels off': (r) => r.map((q) => ({ src: q.src, a: q.a.map((v, i) => (i === 1 ? v + 3 : v)) })),
};
/** the most a picture stamped in parts may differ from the whole one, any colour of any pixel, of 255 (the lead, 12-23) */
export const APART = 9;
