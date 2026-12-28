/**
 * threadClimb: THE CLIMB IS FELT in 9-8's painted tower (the lead, 12-27: "twenty floors of one blue wall"; ENG-W5D). Three hours, by how high he is, all of it from what threadPaint.ts already has: low down the mountain's
 * fire is behind the stone, in cracks and in holes where a block is gone; in the middle it is quiet, and there are the windows; at the top the holes show the stars, moonlight falls in, and a wind moves the loose threads. To
 * the right the tower's wall does not end at a line: its blocks reach into the rock, and the rock has the same three hours. It knows no rule and hides nothing: it lies under the floors, or beside them.
 */
import { nightNow, onStone, tiles, type TowerIn } from './threadPaint.ts';

type G = CanvasRenderingContext2D;
interface Rect { x: number; y: number; width: number; height: number }
interface View { x: number; y: number; w: number; h: number }
const DARK = '#0d0e15';
const ramp = (u: number, a: number, b: number) => { const q = Math.max(0, Math.min(1, (u - a) / (b - a))); return q * q * (3 - 2 * q); };
const up = (T: TowerIn, y: number) => (T.foot - y) / (T.foot - T.top);
/** how much of the mountain's fire is behind the stone at this height (1 at the foot, gone below the middle), and how much of the moon's light and its wind (1 at the top) */
export const lavaAt = (T: TowerIn, y: number): number => 1 - ramp(up(T, y), 0.16, 0.46);
export const moonAt = (T: TowerIn, y: number): number => ramp(up(T, y), 0.6, 0.86);

/** a mark in the stone: a crack, or a hole where a block is gone; which of its kind */
export interface Mark { kind: 'crack' | 'hole'; n: number; x: number; y: number; flip: boolean }
const HOLES: ReadonlyArray<ReadonlyArray<readonly [number, number]>> = [
  [[-34, -14], [-20, -25], [4, -22], [22, -27], [35, -9], [30, 14], [12, 25], [-14, 20], [-31, 12]],
  [[-27, -20], [-4, -28], [25, -19], [31, 4], [18, 24], [-7, 27], [-29, 14]],
];
const CRACKS: ReadonlyArray<ReadonlyArray<ReadonlyArray<readonly [number, number]>>> = [
  [[[-62, 26], [-40, 14], [-30, 18], [-10, -2], [8, 4], [26, -16], [44, -14], [62, -30]], [[-10, -2], [-14, -22], [-4, -34]], [[26, -16], [34, 4], [30, 20]]],
  [[[-50, -34], [-34, -20], [-36, -6], [-12, 8], [-8, 24], [16, 30], [40, 44]], [[-12, 8], [10, -4], [20, -22]]],
  [[[-14, -48], [-4, -28], [-16, -10], [2, 8], [-6, 26], [10, 48]], [[2, 8], [24, 4], [40, 14]], [[-16, -10], [-36, -4]]],
];
/** where they are: one or two a storey, where nothing else hangs. Found once. In the tower, and in the rock beside it */
export function marks(T: TowerIn, floors: readonly Rect[], keep: ReadonlyArray<{ x: number; y: number }>, rock?: Rect): Mark[] {
  const out: Mark[] = [], clear = (x: number, y: number) => keep.every((k) => Math.abs(k.x - x) > 74 || Math.abs(k.y - y) > 84) && floors.every((q) => x + 60 < q.x || x - 60 > q.x + q.width || y + 40 < q.y || y - 40 > q.y + q.height) && out.every((m) => Math.hypot(m.x - x, m.y - y) > 170);
  for (let i = 0, y = T.foot - 92; y > T.top + 60; i++, y -= 118) {
    // (the middle is quiet)
    if (lavaAt(T, y) < 0.22 && moonAt(T, y) < 0.4) continue;
    for (const [dx, dy] of [[0.2, 0], [0.8, 14], [0.5, -10], [0.35, 34], [0.66, 40], [0.12, 46], [0.88, 60], [0.5, 66]] as const) {
      const x = T.x0 + (T.x1 - T.x0) * ((((dx + i * 0.37) % 0.78) + 0.11)), yy = y + dy; if (!clear(x, yy)) continue;
      out.push({ kind: moonAt(T, yy) > 0.1 || (i % 3 === 1 && lavaAt(T, yy) > 0.45) ? 'hole' : 'crack', n: i, x, y: yy, flip: i % 4 > 1 }); break;
    }
  }
  if (rock) for (let i = 0, y = T.foot - 70; y > rock.y + 110; i++, y -= 148) for (let j = 0; j < 3; j++) {
    const x = rock.x + 190 + j * 250 + ((i * 97 + j * 53) % 130); if (x > rock.x + rock.width - 60) continue;
    if (lavaAt(T, y) > 0.22) out.push({ kind: (i + j) % 4 === 2 && lavaAt(T, y) > 0.45 ? 'hole' : 'crack', n: i + j, x, y: y + ((i * 31 + j * 61) % 70), flip: (i + j) % 2 > 0 });
  }
  return out;
}

/* made once, at twice its size, when the pictures are in */
let made: { crack: HTMLCanvasElement[]; fire: HTMLCanvasElement[]; stars: HTMLCanvasElement[]; warm: HTMLCanvasElement; cool: HTMLCanvasElement; beam: HTMLCanvasElement; edge: HTMLCanvasElement; crown: HTMLCanvasElement } | null = null;
const canvas = (w: number, h: number, draw: (g: G) => void, k = 2) => { const c = document.createElement('canvas'); c.width = w * k; c.height = h * k; const g = c.getContext('2d'); if (g) { g.scale(k, k); draw(g); } return c; };
/** how far the wall's blocks reach into the rock, and how high the piece is that is laid again and again (as high as the wall's own) */
const EDGE = { w: 112, h: 480 } as const;
/** what is left of the wall over its top: so high at the most, from over its left wall to its right */
const CROWN = { h: 74, left: 60 } as const;
function make(T: TowerIn): typeof made {
  if (made) return made; const sky = nightNow(); if (!sky || typeof document === 'undefined') return null;
  const run = (g: G, q: ReadonlyArray<readonly [number, number]>) => { g.beginPath(); q.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); };
  const hole = (n: number, from: readonly [number, number, number, number], rim: string, hot = false) => canvas(90, 74, (g) => {
    g.translate(45, 37); g.lineJoin = 'round'; run(g, HOLES[n]); g.closePath(); g.save(); g.clip(); g.drawImage(sky, ...from, -40, -32, 80, 64); if (hot) { /* (deep in: dark over it, the fire low down behind) */ g.fillStyle = 'rgba(206, 70, 20, 0.6)'; g.fillRect(-45, -37, 90, 74); const f = g.createLinearGradient(0, -28, 0, 28); f.addColorStop(0, 'rgba(34, 12, 12, 0.94)'); f.addColorStop(0.45, 'rgba(70, 20, 12, 0.6)'); f.addColorStop(1, 'rgba(255, 140, 54, 0.4)'); g.fillStyle = f; g.fillRect(-45, -37, 90, 74); }
    // (the stone is thick: its dark on the far side, its lit edge on the near one)
    g.strokeStyle = 'rgba(8, 9, 16, 0.62)'; g.lineWidth = 17; g.translate(-4, -5); run(g, HOLES[n]); g.closePath(); g.stroke(); g.restore();
    run(g, HOLES[n]); g.closePath(); g.strokeStyle = DARK; g.lineWidth = 4.5; g.stroke(); g.save(); g.clip(); g.strokeStyle = rim; g.lineWidth = 7; g.globalAlpha = 0.8; run(g, HOLES[n].slice(3, 8)); g.stroke(); g.restore();
  });
  const fade = (c: string, a: number) => canvas(1, 256, (g) => { const f = g.createLinearGradient(0, 0, 0, 256); for (let i = 0; i <= 8; i++) f.addColorStop(i / 8, `rgba(${c}, ${(a * ramp(i / 8, 0, 1)).toFixed(3)})`); g.fillStyle = f; g.fillRect(0, 0, 1, 256); }, 1);
  made = {
    crack: CRACKS.map((q) => canvas(150, 116, (g) => { g.translate(75, 58); g.lineCap = g.lineJoin = 'round'; for (const [c, w] of [[DARK, 9.5], ['#6e2210', 5.6], ['#c9481c', 3], ['#f07a38', 1.1]] as const) q.forEach((l, i) => { g.strokeStyle = c; g.lineWidth = i ? w * 0.72 : w; run(g, l); g.stroke(); }); })),
    fire: [hole(0, [1180, 1200, 56, 45], '#7a3018', true), hole(1, [1560, 1080, 56, 45], '#7a3018', true)],
    stars: [hole(0, [620, 60, 200, 160], '#9fb2e6'), hole(1, [330, 120, 200, 160], '#9fb2e6')],
    warm: fade('206, 74, 30', 0.2), cool: fade('128, 156, 226', 0.17),
    beam: canvas(256, 256, (g) => { const f = g.createLinearGradient(0, 0, 0, 256); f.addColorStop(0, 'rgba(168, 190, 246, 0.5)'); f.addColorStop(1, 'rgba(168, 190, 246, 0)'); g.fillStyle = f; for (const [a, b] of [[150, 96], [176, 60], [206, 30]] as const) { g.beginPath(); g.moveTo(a, 0); g.lineTo(a + b * 0.42, 0); g.lineTo(a + b * 0.42 - 110, 256); g.lineTo(a - 134, 256); g.closePath(); g.fill(); } }, 1),
    // (the tower broke off up there: here a block still stands on the wall, there two, there none)
    crown: canvas(T.x1 - T.x0 + CROWN.left, CROWN.h + 4, (g) => {
      const x0 = T.x0 - CROWN.left, W = T.x1 - x0, block = (x: number, y: number, w: number, h: number) => { g.save(); g.beginPath(); g.moveTo(x + 2, y + h); g.lineTo(x, y + 5); g.lineTo(x + 6, y); g.lineTo(x + w - 9, y + 2); g.lineTo(x + w, y + 9); g.lineTo(x + w - 1, y + h); g.closePath(); g.save(); g.clip(); g.translate(-x0, -(T.top - CROWN.h)); tiles(g, 'wall', { x: x0 - 2, y: T.top - CROWN.h - 2, w: W + 4, h: CROWN.h + 8 }, x0, T.top - CROWN.h, T.x1, T.top + 4, T.x0 - 14, T.foot - 26); g.fillStyle = 'rgba(128, 156, 226, 0.2)'; g.fillRect(x0 - 2, T.top - CROWN.h - 2, W + 4, CROWN.h + 8); g.restore(); g.strokeStyle = DARK; g.lineWidth = 2.6; g.lineJoin = 'round'; g.stroke(); g.strokeStyle = 'rgba(176, 190, 232, 0.34)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + 6, y + 2.6); g.lineTo(x + w - 9, y + 4.4); g.stroke(); g.restore(); };
      for (let x = 0, i = 0; x < W; i++) { const w = Math.min(W - x, 40 + ((i * 31) % 34)), one = [30, 24, 0, 27, 0, 0, 26, 33, 22, 0][i % 10]; if (one && w > 20) { if (i % 10 === 0 || i % 10 === 7) block(x + 7, CROWN.h - one - 25, w * 0.66, 27); block(x, CROWN.h - one, w, one + 3); } x += w; }
    }),
    // (block by block, some long, some short, each with its dark line and the dark it throws on the rock)
    edge: canvas(EDGE.w, EDGE.h, (g) => {
      const rows: Array<[number, number, number]> = []; for (let y = 0, i = 0; y < EDGE.h; i++) { const h = Math.min(EDGE.h - y, 34 + ((i * 29) % 34)), w = [58, 20, 84, 38, 9, 66, 30, 96, 48, 14][i % 10]; rows.push([y, EDGE.h - y - h < 24 ? EDGE.h - y : h, w]); y += rows[rows.length - 1][1]; }
      g.fillStyle = 'rgba(6, 7, 14, 0.5)'; for (const [y, h, w] of rows) g.fillRect(0, y + 5, w + 8, h);
      const ox = T.x1 - 2, oy = T.foot - 26 - EDGE.h; g.lineJoin = 'round';
      for (const [y, h, w] of rows) { g.save(); g.beginPath(); g.rect(0, y, w, h); g.clip(); g.translate(-ox, -oy); tiles(g, 'wall', { x: ox - 2, y: oy - 2, w: EDGE.w + 4, h: EDGE.h + 4 }, ox - 2, oy - 2, ox + EDGE.w, oy + EDGE.h + 2, T.x0 - 14, T.foot - 26); g.restore(); g.strokeStyle = DARK; g.lineWidth = 2.6; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.lineTo(w, y + h); g.lineTo(0, y + h); g.stroke(); g.fillStyle = 'rgba(170, 182, 220, 0.22)'; g.fillRect(1, y + 1.5, w - 3, 1.8); }
    }),
  };
  return made;
}
/** a colour that comes in over the whole of a zone, its part that is in the view */
const wash = (g: G, c: HTMLCanvasElement, v: View, x0: number, x1: number, y0: number, y1: number, flip: boolean) => {
  const a = Math.max(x0, v.x), b = Math.min(x1, v.x + v.w), c0 = Math.max(Math.min(y0, y1), v.y), c1 = Math.min(Math.max(y0, y1), v.y + v.h), H = Math.abs(y1 - y0); if (b <= a || c1 <= c0) return;
  const lo = Math.min(y0, y1), at = (y: number) => (flip ? 256 - ((y - lo) / H) * 256 : ((y - lo) / H) * 256);
  if (!flip) { g.drawImage(c, 0, at(c0), 1, Math.max(0.5, at(c1) - at(c0)), a, c0, b - a, c1 - c0); return; }
  g.save(); g.translate(0, c0 + c1); g.scale(1, -1); g.drawImage(c, 0, at(c1), 1, Math.max(0.5, at(c0) - at(c1)), a, c0, b - a, c1 - c0); g.restore();
};
const put = (g: G, m: Mark, T: TowerIn, v: View, t: number, glow: (x: number, y: number, r: number, a: number) => void): void => {
  if (!made || m.x < v.x - 90 || m.x > v.x + v.w + 90 || m.y < v.y - 70 || m.y > v.y + v.h + 70) return;
  const fire = lavaAt(T, m.y), moon = moonAt(T, m.y), c = m.kind === 'crack' ? made.crack[m.n % 3] : moon > 0.1 ? made.stars[m.n % 2] : made.fire[m.n % 2], w = c.width / 2, h = c.height / 2, a = Math.max(fire, moon), beat = 0.86 + 0.14 * Math.sin(t * 1.1 + m.n * 2.3);
  if (fire > 0.05 && moon <= 0.1) glow(m.x, m.y, m.kind === 'hole' ? 74 : 62, 0.42 * fire * beat);
  g.save(); g.globalAlpha = Math.min(1, m.kind === 'hole' ? 0.6 + a : 0.4 + a * 0.7) * (m.kind === 'crack' ? beat : 1); g.translate(m.x, m.y); if (m.flip) g.scale(-1, 1); g.drawImage(c, -w / 2, -h / 2, w, h); g.restore();
};
/** ON THE TOWER'S WALL, under the floors and everything that hangs there */
export function paintHours(g: G, v: View, T: TowerIn, all: readonly Mark[], t: number, glow: (x: number, y: number, r: number, a: number) => void): void {
  if (!make(T)) return; const H = T.foot - T.top;
  wash(g, made!.warm, v, T.x0, T.x1, T.foot - H * 0.46, T.foot, false); wash(g, made!.cool, v, T.x0, T.x1, T.top, T.foot - H * 0.58, true);
  for (const m of all) if (m.x < T.x1) put(g, m, T, v, t, glow);
  if (v.y < T.top + 4) g.drawImage(made!.crown, T.x0 - CROWN.left, T.top - CROWN.h, T.x1 - T.x0 + CROWN.left, CROWN.h + 4);
  // (moonlight, in over the wall: broad bands, one after the other, breathing)
  for (let y = T.top - 40, i = 0; y < T.foot - H * 0.6; y += 470, i++) { const a = moonAt(T, y + 200); if (a < 0.05 || y > v.y + v.h || y + 440 < v.y) continue; g.save(); g.beginPath(); g.rect(T.x0, T.top, T.x1 - T.x0, H); g.clip(); onStone(g, () => { g.globalAlpha = a * (0.4 + 0.08 * Math.sin(t * 0.5 + i)); g.drawImage(made!.beam, T.x0 + (i % 2) * 60, y, T.x1 - T.x0 - 60, 440); }); g.restore(); }
}
/** BESIDE THE TOWER, on the rock: the same hours, and the wall's last blocks reaching into it */
export function paintBeside(g: G, v: View, T: TowerIn, rock: Rect, all: readonly Mark[], t: number, glow: (x: number, y: number, r: number, a: number) => void): void {
  if (v.x + v.w < rock.x || !make(T)) return; const H = T.foot - T.top, x1 = rock.x + rock.width, y0 = rock.y + 26;
  g.save(); g.beginPath(); g.rect(rock.x, y0, rock.width, T.foot - y0); g.clip();
  const from = T.foot - 26; for (let y = from + Math.floor((Math.max(y0, v.y) - from) / EDGE.h) * EDGE.h; y < Math.min(T.foot, v.y + v.h); y += EDGE.h) g.drawImage(made!.edge, T.x1 - 2, y, EDGE.w, EDGE.h);
  wash(g, made!.warm, v, rock.x, x1, T.foot - H * 0.46, T.foot, false); wash(g, made!.cool, v, rock.x, x1, y0, T.foot - H * 0.58, true);
  for (const m of all) if (m.x >= T.x1) put(g, m, T, v, t, glow);
  g.restore();
}
/** THE WIND at the top: loose threads under the floors, and now and then one that flies by */
export function paintWind(g: G, v: View, T: TowerIn, floors: readonly Rect[], keep: ReadonlyArray<{ x: number; y: number }>, t: number): void {
  const w0 = moonAt(T, v.y + v.h * 0.4); if (w0 < 0.03 && moonAt(T, v.y) < 0.03) return;
  g.save(); g.lineCap = 'round';
  const line = (make: () => void) => { for (const [c, w] of [[DARK, 4], ['#cfcab8', 1.9]] as const) { g.strokeStyle = c; g.lineWidth = w; make(); g.stroke(); } };
  for (const q of floors) {
    if (q.width < 200 || q.x >= T.x1 - 4 || q.x + q.width <= T.x0 || q.y < v.y - 90 || q.y > v.y + v.h) continue; const a = moonAt(T, q.y); if (a < 0.15) continue;
    for (const [i, u] of [0.17, 0.58, 0.83].entries()) {
      const x = q.x + q.width * u + ((q.y * 7) % 23), y = q.y + q.height, L = 26 + ((q.y + i * 37) % 30); if (keep.some((k) => Math.abs(k.x - x) < 40 && k.y > y - 60 && k.y < y + 150)) continue;
      const s = (0.55 + 0.3 * Math.sin(t * 1.7 + x * 0.02) + 0.15 * Math.sin(t * 4.3 + y)) * -30 * a; line(() => { g.beginPath(); g.moveTo(x, y - 1); g.bezierCurveTo(x, y + L * 0.4, x + s * 0.5, y + L * 0.7, x + s, y + L * (1 - Math.abs(s) * 0.006)); });
    }
  }
  for (let i = 0; i < 4; i++) { const u = (t * (0.16 + i * 0.03) + i * 0.27) % 1, x = v.x + v.w * (1.1 - 1.2 * u), y = v.y + v.h * (0.16 + 0.22 * i) + 26 * Math.sin(u * 9 + i * 2); if (moonAt(T, y) < 0.3) continue; g.globalAlpha = 0.6 * Math.sin(Math.PI * u); g.strokeStyle = '#cfd6ee'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 9, y - 6, x + 15, y + 6, x + 26, y + 2 * Math.sin(t * 3 + i)); g.stroke(); }
  g.restore();
}
