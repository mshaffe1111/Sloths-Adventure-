/**
 * nightCrowns: THE WOOD OF THE WAY IN, FROM BELOW (8-5; ENG-W5F, the lead 12-26: "a black empty sky over a straight strip of leaves" was not good enough). Out of ART-W6's own treetops (swoopTops.ts, 8-6's sheet):
 * great trees behind him whose boughs go up into the roof; over him crown over crown, moss hanging from them, darker the higher; the stars through the gaps; and where the roof is thin a hole with the sky in it.
 * Laid once for its stretch, always the same; drawn crown by crown, only what the view shows.
 */
import { hemReady, layCrown } from './swoopTops.ts';

type G = CanvasRenderingContext2D;
interface Leafy { kind: string; x: number; y: number; k: number; night: number; flip: boolean; /** how wide and how tall, about (px) */ w: number; h: number; sways: number }
/** each crown's size on its sheet, in px of the world at 1 */
const SIZE: Record<string, readonly [number, number]> = { roofA: [390, 139], roofB: [270, 133], roofC: [160, 88], ceiba: [329, 155], fig: [348, 136], mangrove: [225, 141], bush: [175, 156], stem0: [264, 201], tree0: [240, 279] };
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
      const k = R.k[0] + (R.k[1] - R.k[0]) * jig(i, r + 40), [w0, h0] = SIZE[kind], w = w0 * k, h = h0 * k, y = roof - R.up - h + 34 * (jig(i, r + 60) - 0.5) * (r ? 2 : 1), open = thin.half * (1 + 0.16 * r);
      // (the hole goes up through all of them: a crown that would stand in it stands beside it)
      const d = x - thin.x, free = open + w * 0.42, at = Math.abs(d) < free ? thin.x + (d < 0 ? -free : free) : x;
      out.push({ kind, x: at, y, k, night: R.night, flip: jig(i, r + 80) < 0.5, w, h, sways: jig(i, r + 90) * 6 });
    }
  });
  return out.reverse(); // (the highest first: the lower ones hang before them)
}
export const crownsThere = (): boolean => hemReady();
export function drawCanopy(g: G, all: readonly Leafy[], v: { x: number; y: number; w: number; h: number }, alpha: number, /** he breaks out: they part (0..1) */ parts: number, t: number): void {
  const was = g.globalAlpha; g.globalAlpha = was * alpha;
  for (const c of all) { if (c.x + c.w / 2 < v.x - 8 || c.x - c.w / 2 > v.x + v.w + 8 || c.y > v.y + v.h || c.y + c.h < v.y) continue; layCrown(g, c.kind, c.x + 1.6 * Math.sin(t * 0.7 + c.sways), c.y + 60 * parts, c.k, c.night, c.flip); }
  g.globalAlpha = was;
}
/** great trees behind him: each its foot at (x, y), its boughs `tall` over it */
export function drawGreatTrees(g: G, trees: ReadonlyArray<{ x: number; y: number; tall: number; flip?: boolean; night?: number }>, v: { x: number; w: number }, alpha: number): void {
  const was = g.globalAlpha; g.globalAlpha = was * alpha;
  for (const q of trees) { const k = q.tall / SIZE.stem0[1], w = SIZE.stem0[0] * k; if (q.x + w / 2 < v.x || q.x - w / 2 > v.x + v.w) continue; layCrown(g, 'stem0', q.x, q.y - q.tall, k, q.night ?? 0.3, q.flip); }
  g.globalAlpha = was;
}
let beam: HTMLCanvasElement | null = null;
/** starlight down through a hole in the leaves: soft at its sides, widening, gone before it is a shape; a pool of it on the floor under it */
export function drawBeam(g: G, x: number, top: number, floor: number, wide: number, alpha: number, t: number): void {
  if (!beam && typeof document !== 'undefined') {
    const c = document.createElement('canvas'); c.width = 128; c.height = 128; const b = c.getContext('2d')!, d = b.createImageData(128, 128);
    for (let y = 0; y < 128; y++) for (let q = 0; q < 128; q++) {
      const v = y / 127, half = 0.34 + 0.6 * v, u = (q / 127) * 2 - 1, e = Math.max(0, 1 - Math.abs(u) / half), soft = e * e * (3 - 2 * e), rays = 0.8 + 0.13 * Math.sin((u / half) * 9 + 1) + 0.07 * Math.sin((u / half) * 23), a = soft * rays * (0.95 - 0.55 * v) * Math.min(1, v * 9) * Math.min(1, (1 - v) * 5);
      const i = (y * 128 + q) * 4; d.data[i] = 214; d.data[i + 1] = 226; d.data[i + 2] = 255; d.data[i + 3] = 255 * Math.max(0, a);
    }
    b.putImageData(d, 0, 0); beam = c;
  }
  if (!beam) return; const was = g.globalAlpha, h = floor - top;
  g.globalAlpha = was * alpha * (0.42 + 0.05 * Math.sin(t * 1.1)); g.drawImage(beam, x - wide, top, wide * 2, h + 20);
  g.save(); g.translate(x, floor); g.scale(1, 0.16); const p = g.createRadialGradient(0, 0, 4, 0, 0, wide * 0.8); p.addColorStop(0, 'rgba(226,235,255,.62)'); p.addColorStop(0.5, 'rgba(200,214,250,.24)'); p.addColorStop(1, 'rgba(200,214,250,0)'); g.globalAlpha = was * alpha; g.fillStyle = p; g.fillRect(-wide, -wide, wide * 2, wide * 2); g.restore();
  // (dust turns in it, slowly, down)
  g.fillStyle = '#eef3ff'; for (let i = 0; i < 9; i++) { const v = (jig(i, 1) + t * (0.018 + 0.02 * jig(i, 2))) % 1, u = (jig(i, 3) - 0.5) * (0.5 + 0.8 * v) + 0.05 * Math.sin(t * 0.8 + i * 2), r = 0.9 + 1.3 * jig(i, 4); g.globalAlpha = was * alpha * 0.75 * Math.sin(Math.PI * v); g.beginPath(); g.arc(x + u * wide, top + v * h, r, 0, 7); g.fill(); }
  g.globalAlpha = was;
}
