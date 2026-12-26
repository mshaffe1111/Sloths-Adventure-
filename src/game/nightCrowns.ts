/**
 * nightCrowns: THE WOOD OF THE WAY IN, FROM BELOW (8-5; ENG-W5F, the lead 12-26: "a black empty sky over a straight strip of leaves" was not good enough). Out of ART-W6's own treetops (swoopTops.ts, 8-6's sheet):
 * over him crown over crown, moss hanging from them, darker the higher; they stand close round the hole where the roof is thin (nightWood.ts drawHole). And on the roof, behind him, the tops of the next trees.
 * Laid once for its stretch, always the same; drawn crown by crown, only what the view shows.
 */
import { hemReady, layCrown } from './swoopTops.ts';

type G = CanvasRenderingContext2D;
interface Leafy { kind: string; x: number; y: number; k: number; night: number; flip: boolean; /** of which row, 0 the lowest */ row: number; /** how wide and how tall, about (px) */ w: number; h: number; sways: number }
/** each crown's size on its sheet, in px of the world at 1 */
const SIZE: Record<string, readonly [number, number]> = { roofA: [390, 139], roofB: [270, 133], roofC: [160, 88], ceiba: [329, 155], fig: [348, 136], mangrove: [225, 141], bush: [175, 156] };
/** the rows of crowns over the roof's line: how high its foot stands over it, how far apart, how large, how dark, which. The lowest hangs into the wood; the last ones fade into the night */
const ROWS = [
  { up: -84, every: 178, k: [0.86, 1.2], night: 0.2, of: ['roofA', 'fig', 'roofB', 'ceiba', 'mangrove'] },
  { up: 24, every: 205, k: [1.1, 1.5], night: 0.42, of: ['ceiba', 'roofA', 'mangrove', 'fig'] },
  { up: 150, every: 240, k: [1.2, 1.7], night: 0.56, of: ['roofA', 'fig', 'ceiba', 'mangrove'] },
  { up: 300, every: 280, k: [1.3, 1.9], night: 0.66, of: ['fig', 'roofA', 'ceiba'] },
  { up: 470, every: 310, k: [1.4, 2.0], night: 0.74, of: ['ceiba', 'roofA', 'fig'] },
  { up: 660, every: 330, k: [1.5, 2.1], night: 0.8, of: ['roofA', 'ceiba', 'fig'] },
] as const;
const jig = (i: number, n: number): number => { const v = Math.sin(i * 127.1 + n * 311.7) * 43758.5453; return v - Math.floor(v); };
/** the crowns over a wood from x0 to x1, its roof's line at `roof`; round `thin.x`, so far to each side, they stand apart */
export function layCanopy(x0: number, x1: number, roof: number, thin: { x: number; half: number }): Leafy[] {
  const out: Leafy[] = [];
  ROWS.forEach((R, r) => {
    let was = '';
    for (let i = 0, x = x0 - 200 + 90 * (r % 2); x < x1 + 200; x += R.every * (0.82 + 0.4 * jig(i, r)), i++) {
      let kind: string = R.of[Math.floor(jig(i, r + 20) * R.of.length)]; if (kind === was) kind = R.of[(R.of.indexOf(kind as never) + 1) % R.of.length]; was = kind;
      const k = R.k[0] + (R.k[1] - R.k[0]) * jig(i, r + 40), [w0, h0] = SIZE[kind], w = w0 * k, h = h0 * k, y = roof - R.up - h + 34 * (jig(i, r + 60) - 0.5) * (r ? 2 : 1), open = [thin.half * 0.86, thin.half * 0.62][r] ?? 0;
      // (the lowest two stand close round the hole; over it the wood is shut: the only stars are in it)
      const d = x - thin.x, free = open + w * 0.42, at = open && Math.abs(d) < free ? thin.x + (d < 0 ? -free : free) : x;
      out.push({ kind, x: at, y, k, night: R.night, flip: jig(i, r + 80) < 0.5, row: r, w, h, sways: jig(i, r + 90) * 6 });
    }
  });
  return out.reverse(); // (the highest first: the lower ones hang before them)
}
export const crownsThere = (): boolean => hemReady();
export function drawCanopy(g: G, all: readonly Leafy[], v: { x: number; y: number; w: number; h: number }, alpha: number, /** he breaks out: they part (0..1) */ parts: number, t: number, /** what shines between the lowest row and the rest: her light goes by up there, and the lowest stand dark before it */ between?: () => void): void {
  const was = g.globalAlpha; g.globalAlpha = was * alpha; let shone = !between;
  for (const c of all) { if (!shone && c.row === 0) { shone = true; g.globalAlpha = was; between!(); g.globalAlpha = was * alpha; } if (c.x + c.w / 2 < v.x - 8 || c.x - c.w / 2 > v.x + v.w + 8 || c.y > v.y + v.h || c.y + c.h < v.y) continue; layCrown(g, c.kind, c.x + 1.6 * Math.sin(t * 0.7 + c.sways), c.y + 60 * parts, c.k, c.night, c.flip); }
  g.globalAlpha = was;
}
/** the tops of the next trees behind the roof he walks on, a little over its line: straight, it was a clipped hedge */
export function layTops(x0: number, x1: number, roof: number): Leafy[] {
  const out: Leafy[] = [], of = ['mangrove', 'ceiba', 'roofB', 'fig', 'bush'];
  for (let i = 0, x = x0 - 60; x < x1; x += 120 + 90 * jig(i, 5), i++) { const kind = of[(i * 3) % 5], k = 0.62 + 0.4 * jig(i, 6), [w0, h0] = SIZE[kind]; out.push({ kind, x, y: roof - 22 - 46 * jig(i, 7), k, night: 0.36 + 0.16 * jig(i, 8), flip: jig(i, 9) < 0.5, row: 1, w: w0 * k, h: h0 * k, sways: 6 * jig(i, 10) }); }
  return out;
}
