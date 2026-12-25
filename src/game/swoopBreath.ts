/**
 * swoopBreath — THE TREE THAT BREATHES (8-6's first new idea, ENG-SWIM; the lead, 12-24: "build it in gray, never longer than one breath of hanging"). So many sleep in one hollow crown that their
 * breath comes out at the top, warm: out... and in. An open leaf over it goes up as long as they breathe out. It turns his one button round: until now holding only ever meant sinking slowly.
 *   the clock   each tree breathes by itself, seen from afar by the leaves that go up and come down. It is never against him: as he comes flying they are just breathing in, and begin to breathe out
 *               as he comes over them. On the rim the clock is true: he sees it come, and leaps with it; thrown back there he has half a second
 *   the way on  at the top the breath is over and he drifts out over the edge: to let go there is the longest fall there is
 */
import { breathReady, paintBreath } from './swoopBreathArt.ts';
import { mastReady, paintMast } from './swoopMast.ts';
import { paintHead, sleepersReady } from './swoopSleepers.ts';
import { hemReady, layRim } from './swoopTops.ts';
import { SKETCH } from './swoopArt.ts';
import { type Crest, type Wood } from './swoop.ts';

export const BREATH = {
  /** out and in (s) */
  out: 2,
  in: 1.5,
  /** how fast it lifts an open leaf (px/s), and it dies away over the last of its height (px) */
  lift: 255,
  dies: 70,
  /** it swells and fades in so long (s) */
  swells: 0.15,
  fades: 0.25,
  /** as he comes flying they hurry or dawdle this much, to be ready for him (share) */
  waits: [0.6, 1.9],
  /** thrown back on to the rim he stands so long before they breathe out (s) */
  ready: 0.45,
  /** WHAT IS SEEN FIRST (the lead, 12-24: the reason, and not only the light): in the last of the in-breath, so long, their chests are full and the leaves on the rim stand up (s); the light in the
   *  breath comes so long after the leaves have gone up, and is whole so long after that (s) */
  lifts: 0.5,
  light: [0.2, 0.35],
  /** who sets off while they breathe out has the whole breath before him, however late his thumb was: it begins again from here (s) */
  whole: 0.2,
} as const;

/** the breath of one crown */
export class Lungs {
  /** where in its breath it is: out first, then in (s) */
  t: number;
  /** how far the leaves in it have risen, all told (breaths) */
  air = 0;
  private inside = false;
  constructor(readonly c: Crest, /** which crest it is */ readonly i: number) { this.t = BREATH.out + ((i * 0.77) % BREATH.in); }
  get out(): boolean { return this.t < BREATH.out; }
  /** how hard they breathe out just now, 0 to 1 */
  get strength(): number { return this.out ? Math.min(1, this.t / BREATH.swells + 0.2, (BREATH.out - this.t) / BREATH.fades) : 0; }
  over(x: number): boolean { return x > this.c.x - this.c.flat[0] && x < this.c.x + this.c.flat[1]; }
  /** he has been thrown back on to the rim: they are about to breathe out */
  set(): void { this.t = BREATH.out + BREATH.in - BREATH.ready; this.inside = true; }
  /** he sets off from the rim. `helped`: they breathe out for him now, whatever they were doing */
  go(helped: boolean): void { if (this.out) this.t = Math.min(this.t, BREATH.whole); else if (helped) this.t = 0; }
  /** how full their chests are (0 to 1), and how far the leaves on the rim stand up before it comes (0 to 1) */
  get full(): number { return this.out ? 1 - (this.t / BREATH.out) ** 0.8 : ((this.t - BREATH.out) / BREATH.in) ** 1.4; }
  get stirs(): number { return this.out ? Math.max(0, 1 - this.t / 0.5) : Math.max(0, 1 - (BREATH.out + BREATH.in - this.t) / BREATH.lifts); }
  /** how bright the breath is (0 to 1) */
  get shine(): number { return this.strength * Math.max(0, Math.min(1, (this.t - BREATH.light[0]) / BREATH.light[1])); }
  /** `comes`: he is in the air on his way to it, so far from its edge (px); `here`: he is over it, in the air or on its rim */
  step(dt: number, comes: number | null, here: boolean): void {
    const all = BREATH.out + BREATH.in; let rate = 1;
    if (comes !== null && comes > 0 && comes < 420) rate = Math.max(BREATH.waits[0], Math.min(BREATH.waits[1], (all - this.t) / (comes / 165)));
    this.t = (this.t + dt * rate) % all;
    if (here && !this.inside) this.t = 0;
    this.inside = here;
    this.air += dt * (this.out ? 0.75 * Math.max(0.3, this.strength) : this.stirs > 0 ? 0.3 * this.stirs : -0.3);
  }
  /** on over it (px/s): from its rim to its edge in one breath, less what he still has of his own way */
  get drift(): number { return (this.c.flat[0] + this.c.flat[1] - 73) / BREATH.out; }
  /** what an open leaf is carried up at here (px/s); 0: nothing */
  lift(x: number, y: number): number {
    const top = this.c.y - this.c.breath!;
    return this.over(x) && this.strength > 0 && y > top - 40 ? BREATH.lift * this.strength * Math.max(0.02, Math.min(1, (y - top) / BREATH.dies)) : 0;
  }
}

/** the hollow crown with all who sleep in it, only the tops of their heads over the rim, and the breath over it with its bits of leaf */
export function drawBreath(ctx: CanvasRenderingContext2D, q: Lungs, t: number, flat: boolean, /** the wood it stands in */ of?: Wood): void {
  const { c } = q, w = c.flat[0] + c.flat[1], mid = c.x + (c.flat[1] - c.flat[0]) / 2, high = c.breath!, k = q.shine, br = q.full, st = q.stirs;
  ctx.save(); const paint = !flat && breathReady(); if (paint) paintBreath(ctx, mid, c.y, w, high, k, q.air, t);
  // the breath: a soft column, wider at the top
  if (!paint && k > 0) {
    const g = ctx.createLinearGradient(0, c.y, 0, c.y - high - 40); g.addColorStop(0, `rgba(255, 240, 214, ${(0.3 * k).toFixed(3)})`); g.addColorStop(0.75, `rgba(255, 240, 214, ${(0.13 * k).toFixed(3)})`); g.addColorStop(1, 'rgba(255, 240, 214, 0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(mid - w * 0.36, c.y); ctx.bezierCurveTo(mid - w * 0.42, c.y - high * 0.4, mid - w * 0.5, c.y - high * 0.7, mid - w * 0.55, c.y - high - 40); ctx.lineTo(mid + w * 0.55, c.y - high - 40); ctx.bezierCurveTo(mid + w * 0.5, c.y - high * 0.7, mid + w * 0.42, c.y - high * 0.4, mid + w * 0.36, c.y); ctx.fill();
  }
  // leaves and down in it: up with the breath, slowly down again
  if (!paint) for (let i = 0; i < 16; i++) {
    const s = (i * 0.618) % 1, p = (((s + q.air * (0.8 + 0.4 * ((i * 0.37) % 1))) % 1) + 1) % 1, x = mid + ((((i * 0.273) % 1) - 0.5) * 0.74 * w) * (1 + 0.4 * p) + Math.sin(t * 2 + i) * 7, y = c.y - 6 - p * (high - 20), a = Math.min(1, p * 8, (1 - p) * 4);
    ctx.save(); ctx.translate(x, y); ctx.rotate(i + t * 1.4 * (i % 2 ? 1 : -1)); ctx.globalAlpha *= a * 0.9; ctx.fillStyle = i % 3 ? (flat ? '#c9ccd2' : '#9cc26a') : '#f2efe4'; ctx.beginPath(); ctx.ellipse(0, 0, i % 3 ? 9 : 5, i % 3 ? 3.6 : 4, 0, 0, 7); ctx.fill(); ctx.restore();
  }
  // the hollow, their heads in it, and its front rim over them
  ctx.fillStyle = flat ? '#26262b' : '#0b1119'; ctx.beginPath(); ctx.ellipse(mid, c.y + 5, w / 2 - (paint ? 34 : 12), paint ? 13 : 15, 0, 0, 7); ctx.fill();
  if (!flat && sleepersReady() && hemReady()) {
    // in paint: World 1's squirrels, a mother and her small ones by turns, and the rim in leaves
    const m = Math.max(3, Math.floor((w - 60) / 36));
    for (let i = 0; i < m; i++) { const x = mid + (i - (m - 1) / 2) * 35, kid = i % 2 === 1; ctx.save(); ctx.beginPath(); ctx.rect(x - 40, c.y - 70, 80, 86); ctx.clip(); paintHead(ctx, x, c.y + (kid ? 12 : 10) - 5 * br, kid, i < m / 2 ? 1 : -1, br); ctx.restore(); }
    // (and its leaves stand up a little, trembling, as the breath is about to come)
    layRim(ctx, mid - w / 2 + 6, mid + w / 2 - 6, (x) => c.y + 4 + 11 * (1 - ((x - mid) / (w / 2)) ** 2) - st * (9 + 2.5 * Math.sin(t * 21 + x * 0.2)), of); ctx.restore(); return;
  }
  const n = Math.max(3, Math.floor((w - 50) / 38));
  for (let i = 0; i < n; i++) {
    const x = mid + (i - (n - 1) / 2) * 37, up = 1 + 15 * br + (i % 2 ? 2 : 0);
    ctx.save(); ctx.beginPath(); ctx.rect(x - 30, c.y - 60, 60, 72); ctx.clip(); ctx.translate(x, c.y + 22 - up); ctx.scale(0.58 + 0.12 * br, 0.56 + 0.17 * br);
    ctx.fillStyle = '#8c98a3'; ctx.strokeStyle = '#2b353e'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(0, -21, 27, 22, 0, 0, 7); ctx.fill(); ctx.stroke(); for (const e of [-1, 1]) { ctx.beginPath(); ctx.arc(e * 15, -40, 7, 0, 7); ctx.fill(); ctx.stroke(); }
    ctx.lineWidth = 3; for (const e of [-1, 1]) { ctx.beginPath(); ctx.arc(e * 8, -29, 4.5, 0.25, Math.PI - 0.25); ctx.stroke(); }
    ctx.restore();
  }
  ctx.fillStyle = flat ? SKETCH.hill : '#141d2b'; ctx.beginPath(); ctx.moveTo(mid - w / 2, c.y + 4); ctx.quadraticCurveTo(mid, c.y + 27, mid + w / 2, c.y + 4); ctx.lineTo(mid + w / 2, c.y + 40); ctx.lineTo(mid - w / 2, c.y + 40); ctx.fill();
  ctx.strokeStyle = flat ? SKETCH.rim : '#3c4d5e'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(mid - w / 2, c.y + 4); ctx.quadraticCurveTo(mid, c.y + 27, mid + w / 2, c.y + 4); ctx.stroke();
  // (the leaves of the rim: they lie, and stand up as the breath is about to come)
  for (let i = 0; i < 11; i++) {
    const u = (i + 0.5) / 11, x = mid + (u - 0.5) * (w - 26), y = c.y + 4 + 23 * 2 * u * (1 - u) * 1.0, lies = (u < 0.5 ? -1 : 1) * 1.25, a = lies * (1 - st) + (u - 0.5) * 0.9 * st + Math.sin(t * 21 + i * 2) * 0.13 * st, l = 17 + 9 * st;
    ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.fillStyle = flat ? '#aeb3bb' : '#7fa35a'; ctx.strokeStyle = flat ? '#46464e' : '#24361f'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 2); ctx.quadraticCurveTo(-7, -l * 0.55, 0, -l); ctx.quadraticCurveTo(7, -l * 0.55, 0, 2); ctx.fill(); ctx.stroke(); ctx.restore();
  }
  ctx.restore();
}

/** THE MAST: a dead top that stands out of the wood, higher than any swoop; on it three small scratches, a bird's foot (8-6's find). (x, y) its tip where he stands, `foot` where it comes out of the leaves */
export function drawMast(ctx: CanvasRenderingContext2D, x: number, y: number, foot: number, found: number, flat: boolean): void {
  if (!flat && mastReady()) return paintMast(ctx, x, y, foot - y + 60, Math.max(0, Math.min(1, found / 0.5)) || 0);
  ctx.save(); ctx.translate(x, y); ctx.lineJoin = 'round';
  const h = foot - y + 60, col = flat ? '#74747d' : '#4c5a68', dark = flat ? '#3f3f46' : '#1c2732';
  ctx.fillStyle = col; ctx.strokeStyle = dark; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-26, 0); ctx.lineTo(26, 0); ctx.quadraticCurveTo(17, 40, 19, h * 0.5); ctx.lineTo(27, h); ctx.lineTo(-27, h); ctx.lineTo(-19, h * 0.5); ctx.quadraticCurveTo(-17, 40, -26, 0); ctx.fill(); ctx.stroke();
  ctx.lineCap = 'round'; for (const [x0, y0, x1, y1] of [[17, 120, 62, 82], [-17, 176, -54, 146]]) { ctx.strokeStyle = dark; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); }
  // the pale place, and the three scratches in it: they catch the light when he has come
  const k = Math.max(0, Math.min(1, found / 0.5)) || 0;
  ctx.fillStyle = '#d9d2bd'; ctx.beginPath(); ctx.ellipse(0, 52, 14, 24, 0, 0, 7); ctx.fill();
  if (k > 0) { ctx.fillStyle = `rgba(255, 236, 160, ${(0.35 * k).toFixed(3)})`; ctx.beginPath(); ctx.ellipse(0, 52, 30, 42, 0, 0, 7); ctx.fill(); }
  ctx.strokeStyle = '#4a3b2a'; ctx.lineWidth = 3.4; for (const a of [-0.42, 0, 0.42]) { ctx.beginPath(); ctx.moveTo(Math.sin(a) * 5, 64); ctx.lineTo(Math.sin(a) * 22, 64 - Math.cos(a) * 24); ctx.stroke(); }
  ctx.restore();
}

