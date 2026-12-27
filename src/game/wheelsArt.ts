/**
 * wheelsArt — A WHEEL HE TURNS, ITS PIPE AND ITS BUCKETS drawn (wheels.ts, ENG-W6TIDE). NAMED STAND-INS, through one lookup each: the wheel is World 6's
 * painted sluice wheel (w6PropsData.ts), its disc cut out and turned; the pipe is a root, code-drawn, the water in it a brighter line behind its head; the
 * bucket is the floats' boat (tideArt.ts). Baked once: no gradient, filter or clip in a frame (PERFORMANCE-RULES §2).
 */
import { trackAtlas } from './atlasLoader.ts';
import type { WaterView } from './openWaterArt.ts';
import { drawFloat } from './tideArt.ts';
import { W6_WATER_FRAMES, W6_WATER_URL } from './w6PropsData.ts';
import { along } from './lookAlong.ts';
import { BUCKET, type WheelRow } from './wheels.ts';

type G = CanvasRenderingContext2D;
/** how tall it is drawn (px: over one and a half Pokeys, as w6WheelArt.ts has it), and its disc on its picture: middle, half its width and height (px) */
export const WHEEL_PIC = { h: 140, disc: { x: 103, y: 91, rx: 70, ry: 85 } } as const;
export const WHEEL_FRAMES = { stand: 'the wheel\'s root post and feet, no handle', disc: 'the wheel itself, face on, its handle on it: turned by code', post: 'the root post in front of the wheel' } as const;
const F = W6_WATER_FRAMES['sluice-wheel'];
let sheet: HTMLImageElement | null = null;
const parts: { stand?: HTMLCanvasElement; disc?: HTMLCanvasElement; post?: HTMLCanvasElement } = {};
export function warmWheels(): void {
  if (sheet || typeof Image === 'undefined') return;
  const im = (sheet = new Image()), gone = () => { sheet = null; };
  trackAtlas(im, W6_WATER_URL, () => bake(im), gone, gone);
}
function bake(im: HTMLImageElement) {
  const make = (w: number, h: number, draw: (g: G) => void): HTMLCanvasElement | undefined => {
    if (typeof document === 'undefined') return undefined;
    const c = document.createElement('canvas'), g = ((c.width = w), (c.height = h), c.getContext('2d'));
    if (!g) return undefined;
    draw(g);
    return c;
  };
  const D = WHEEL_PIC.disc, all = (g: G) => g.drawImage(im, F.x, F.y, F.w, F.h, 0, 0, F.w, F.h);
  const cut = (g: G, pts: ReadonlyArray<readonly [number, number]>) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.clip(); };
  parts.stand = make(F.w, F.h, (g) => { cut(g, [[0, 0], [174, 0], [174, 122], [140, 160], [F.w, 180], [F.w, F.h], [0, F.h]]); all(g); });
  // (its face is seen a little from the side: pulled out round, so it turns true, and pushed back as it is drawn)
  parts.disc = make(D.ry * 2, D.ry * 2, (g) => { g.beginPath(); g.arc(D.ry, D.ry, D.ry, 0, 7); g.clip(); g.drawImage(im, F.x + D.x - D.rx, F.y + D.y - D.ry, D.rx * 2, D.ry * 2, 0, 0, D.ry * 2, D.ry * 2); });
  parts.post = make(F.w, F.h, (g) => { cut(g, [[107, 86], [126, 86], [131, 100], [131, 165], [178, 195], [178, F.h], [30, F.h], [56, 200], [104, 178], [107, 130]]); all(g); });
}
/** the wheel, the middle of its foot at (x, floor), turned by `a` (rad) */
export function drawTurnWheel(ctx: G, x: number, floor: number, a: number, v: WaterView): void {
  if (x < v.x0 - 90 || x > v.x1 + 90 || floor < v.y0 || floor - WHEEL_PIC.h > v.y1 || !parts.stand || !parts.disc || !parts.post) return;
  const s = WHEEL_PIC.h / F.h, D = WHEEL_PIC.disc;
  ctx.save();
  ctx.translate(x, floor + 3);
  ctx.scale(s, s);
  ctx.drawImage(parts.stand, -F.ax, -F.ay);
  if (a) {
    ctx.save();
    ctx.translate(D.x - F.ax, D.y - F.ay);
    ctx.scale(D.rx / D.ry, 1);
    ctx.rotate(a);
    ctx.drawImage(parts.disc, -D.ry, -D.ry);
    ctx.restore();
    ctx.drawImage(parts.post, -F.ax, -F.ay);
  } else ctx.drawImage(parts.disc, D.x - F.ax - D.rx, D.y - F.ay - D.ry, D.rx * 2, D.ry * 2), ctx.drawImage(parts.post, -F.ax, -F.ay);
  ctx.restore();
}
/** its pipe, a hollow root: dry, or with its water as far as `wet` px along it, the head of it bright */
export function drawPipe(ctx: G, w: WheelRow, at: readonly number[], wet: number, time: number, v: WaterView): void {
  const P = w.pipe!, len = at[at.length - 1];
  const seen = (i: number) => Math.max(P[i][0], P[i + 1][0]) > v.x0 - 30 && Math.min(P[i][0], P[i + 1][0]) < v.x1 + 30 && Math.max(P[i][1], P[i + 1][1]) > v.y0 - 30 && Math.min(P[i][1], P[i + 1][1]) < v.y1 + 30;
  const line = (to: number) => {
    let any = false, pen = false;
    ctx.beginPath();
    for (let i = 0; i + 1 < P.length && at[i] < to; i++) {
      if (!seen(i)) { pen = false; continue; }
      const e = at[i + 1] <= to ? P[i + 1] : along({ pts: P as Array<readonly [number, number]>, at: at as number[] }, to);
      if (!pen) ctx.moveTo(P[i][0], P[i][1]);
      ctx.lineTo(e[0], e[1]);
      any = pen = true;
    }
    return any;
  };
  ctx.save();
  ctx.lineCap = ctx.lineJoin = 'round';
  for (const [c, t] of [['#241d18', 30], ['#5b4a3a', 24], ['#77634d', 13], ['#2c2621', 9]] as const) { ctx.strokeStyle = c; ctx.lineWidth = t; if (line(len)) ctx.stroke(); }
  if (wet > 0) {
    for (const [c, t] of [['#58b8b0', 9], ['#c9f4e6', 4]] as const) { ctx.strokeStyle = c; ctx.lineWidth = t; if (line(wet)) ctx.stroke(); }
    if (wet < len) {
      const [x, y] = along({ pts: P as Array<readonly [number, number]>, at: at as number[] }, wet);
      ctx.fillStyle = 'rgba(214, 252, 240, 0.9)';
      ctx.beginPath(); ctx.arc(x, y, 13 + Math.sin(time * 30) * 2, 0, 7); ctx.fill();
    }
  }
  ctx.restore();
}
/** the rope, and one bucket hung on it, its floor's middle at (x, y) */
export function drawRope(ctx: G, x: number, top: number, bottom: number, w: number, v: WaterView): void {
  if (x < v.x0 - w || x > v.x1 + w) return;
  const y0 = Math.max(top - 60, v.y0), y1 = Math.min(bottom + 30, v.y1);
  if (y1 <= y0) return;
  ctx.fillStyle = '#4a3b2c';
  for (const s of [-1, 1]) ctx.fillRect(x + s * (w / 2 + 3) - 2.5, y0, 5, y1 - y0);
}
export function drawBucket(ctx: G, x: number, y: number, w: number, k: number, v: WaterView): void {
  if (y > v.y1 + 40 || y + BUCKET.h < v.y0 - 40) return;
  drawFloat(ctx, 'boat', x - w / 2, y, w, 0, k * 2, v);
}
