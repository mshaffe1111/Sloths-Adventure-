/** pieces/chainRun — the chain of monkeys as it runs (chain.ts has the rule), a part of the troop's piece (troopPiece.ts): who is on, who reaches, and how it is drawn in gray */
import { CHAIN, beatOf, chainAt, chainThrow, nearHer, waitsAt, type ChainRow } from '../chain.ts';
import { TROOP, type Fly } from '../troop.ts';
import { drawMonkey, type MonkeyLook } from '../troopArt.ts';
import { sound } from '../audio.ts';

export class ChainRun {
  phase: number;
  /** how many have grabbed on (the first, who has the bough, not counted), and how long the chain is now */
  on = 0;
  n = 1;
  /** the one whose turn it is reaches for him; and the pale one, at the other end */
  asks = false;
  tease = false;
  /** how much wider they swing just now (0..1): pumped, and dying away */
  big = 0;
  /** the pale one has them, and shakes (s left); and who she shook off, on her way back to her own bough */
  shakes = 0;
  /** how often the pale one of each turn has had them */
  readonly had: number[] = [];
  private shed: { i: number; x: number; y: number; t: number } | null = null;
  /** where the pale one let go of them */
  private left = { x: 0, y: 0 };
  /** a flick a little too soon, kept till this time, for whoever he comes past first */
  private kept = 0;
  private hers = false;
  private lastNear = -9;
  /** her turn has only just begun: she does not ask for a moment that is half gone (who is quick may have it) */
  private fresh = true;
  /** how far she whose turn it is has come in along her bough, and the pale one down to hers (0..1) */
  private comes = 0;
  private up = 0;
  private paleUp = 0;
  constructor(readonly m: { x: number; y: number }, readonly row: ChainRow, dir: number) { this.phase = dir > 0 ? 0 : Math.PI; }
  get full(): boolean { return this.on >= this.row.joins.length && this.n >= this.on + 1 && this.shakes <= 0; }
  get w(): number { return (Math.PI * 2) / beatOf(this.on + 1); }
  /** his hands */
  at(): { x: number; y: number; a: number } { const q = chainAt(this.phase, this.n, this.big), j = this.shakes > 0 ? 7 * Math.sin(this.shakes * 52) : 0; return { x: this.m.x + q.x + j, y: this.m.y + q.y, a: q.a + j * 0.012 }; }
  throwIn(s: number): Fly { return chainThrow(this.m, this.row, this.phase + this.w * s, this.n, Math.max(0, this.big - CHAIN.calms * s)); }
  pump() { this.big = Math.min(1, this.big + CHAIN.pump); sound.playWhoosh(); }
  private spent(k: number): boolean { return (this.had[k] ?? 0) >= (this.row.tires ?? CHAIN.tires); }
  private paleOn(): boolean { return !!this.row.pale?.includes(this.on) && !this.spent(this.on); }
  /** 'on': she has him now; 'pale': the pale one has him, and the last one will be shaken off */
  step(dt: number, flick: boolean, t: number): 'on' | 'pale' | null {
    this.phase = (this.phase + this.w * dt) % (Math.PI * 2);
    this.big = Math.max(0, this.big - CHAIN.calms * dt);
    if (this.shed && (this.shed.t += dt) > 0.5) this.shed = null;
    this.comes = Math.min(1, this.comes + dt / 0.35);
    this.n = this.n > this.on + 1 ? Math.max(this.on + 1, this.n - dt / CHAIN.joins) : Math.min(this.on + 1, this.n + dt / CHAIN.joins);
    if (this.shakes > 0) {
      this.asks = this.tease = false; this.kept = 0;
      if ((this.shakes -= dt) <= 0 && this.on > 0) { const j = chainJoints(this.m, this.phase, this.n, this.big), q = j[j.length - 1]; this.left = { x: this.at().x - 22 * this.row.joins[this.on], y: this.at().y - CHAIN.link + 24 }; this.on--; this.comes = 0; this.shed = { i: this.on, x: q.x, y: q.y, t: 0 }; sound.playBounce(); }
      return null;
    }
    const turn = this.on < this.row.joins.length && this.n === this.on + 1, big = (s: number) => Math.max(0, this.big - CHAIN.calms * s);
    const near = (s: number) => turn && nearHer(this.row, this.on, this.phase + this.w * s, big(s)), pale = (s: number) => turn && this.paleOn() && nearHer(this.row, this.on, this.phase + this.w * s, big(s), true);
    const soon = [0, 0.1, 0.2, 0.3, TROOP.sees].some(near);
    if (!turn) this.fresh = true; else if (!soon) this.fresh = false;
    this.asks = soon && !this.fresh; this.tease = [0, 0.1, 0.2, 0.3, TROOP.sees].some(pale);
    this.up += ((this.asks ? 1 : 0) - this.up) * Math.min(1, dt * 14); this.paleUp += ((this.tease ? 1 : 0) - this.paleUp) * Math.min(1, dt * 14);
    if (flick && turn && !near(0) && (this.asks || !pale(0))) {
      // (whoever holds out her hands has heard it, however soon it comes: the friend first; or the pale one, unless it was only late for a friend)
      this.hers = !this.asks && this.tease && t - this.lastNear > 0.2; this.kept = this.asks || this.hers ? t + TROOP.sees + 0.1 : 0; if (!this.kept) this.pump();
    }
    else if (flick && !turn && this.on < this.row.joins.length) { this.kept = t + 0.6; this.hers = false; }
    if (near(0)) this.lastNear = t;
    if (!flick && t >= this.kept) return null;
    if (near(0)) { this.on++; this.kept = 0; this.asks = false; this.up = this.comes = 0; sound.playVineGrab(); sound.playBounce(); return 'on'; }
    if (pale(0) && (this.hers || (flick && !this.asks))) { this.had[this.on] = (this.had[this.on] ?? 0) + 1; this.shakes = CHAIN.shakes; this.kept = 0; sound.playVineGrab(); return 'pale'; }
    return null;
  }
  draw(ctx: CanvasRenderingContext2D, p: { x: number; y: number }, t: number, has: boolean) {
    const k = CHAIN.size;
    ctx.fillStyle = '#4a4a55'; ctx.fillRect(this.m.x - 95, this.m.y - 18, 190, 18);
    // she whose turn it is on her own small bough (she comes down to it as her turn comes; so there are never more than the two to look at: her, and the pale one), and she who was shaken off, on her way back
    const bough = (x: number, y: number) => { ctx.fillStyle = '#4a4a55'; ctx.fillRect(x - 55, y - 10, 111, 10); }, down = 420 * (1 - this.comes) ** 2, gone = 520 * this.comes ** 2;
    const one = (x: number, y: number, o: Partial<MonkeyLook>) => { ctx.save(); ctx.translate(x, y); ctx.scale(k, k); drawMonkey(ctx, { x: 0, y: 0 }, { a: 0, up: 0, open: true, lx: p.x - x, ly: p.y - y - 100, rest: -26, t, i: 0, bare: true, ...o }); ctx.restore(); };
    this.row.joins.forEach((s, i) => {
      if (i > this.on + 1 || (i > 0 && !has) || (i > this.on && this.comes >= 1)) return;
      const w = waitsAt(this.row, i), shed = this.shed?.i === i ? this.shed : null, v = shed ? shed.t / 0.5 : 1, hx = this.m.x + w.x + s * 44, hy = this.m.y + w.y - CHAIN.link, next = has && i === this.on && !shed;
      if (i >= this.on - 1) bough(hx, hy);
      if (i < this.on || (i > this.on && !this.had[i])) return;
      one(shed ? shed.x + (hx - shed.x) * v : hx, (shed ? shed.y + (hy - shed.y) * v - 60 * Math.sin(v * Math.PI) : hy) - (i > this.on ? gone : i > 0 && next ? down : 0), { a: (next ? this.up * s * -0.42 : 0) + 0.05 * Math.sin(t * 1.3 + i * 2), up: next ? this.up : 0, long: next ? this.up * 26 : 0, i });
    });
    // the pale one at the other end, in her fit of giggles; when she has them she hangs on to him, and shakes; and off she goes, up into the leaves
    if (has && this.row.pale) for (const i of this.row.pale) {
      const now = i === this.on, q = this.at(), on = now && this.shakes > 0;
      if (now ? this.on >= this.row.joins.length : this.comes >= 1 || (i !== this.on - 1 && !(i === this.on + 1 && this.had[i]))) continue;
      const s = -this.row.joins[i], w = waitsAt(this.row, i, true), hx = this.m.x + w.x + s * 44, hy = this.m.y + w.y - CHAIN.link, off = i > this.on ? this.left : null;
      bough(hx, hy);
      one(on ? q.x + s * 22 : off?.x ?? hx, on ? q.y - CHAIN.link + 24 : (off?.y ?? hy) - (now ? down : gone), { a: now ? this.paleUp * s * -0.42 : 0, up: on ? 1 : now ? this.paleUp : 0, back: true, laughs: this.spent(i) && !on ? 2 : 1, long: now ? this.paleUp * 26 : 0, t: t * (on ? 1.4 : 1), i: 20 + i });
    }
    if (has || this.on) this.links(ctx, chainJoints(this.m, this.phase, this.n, this.big), t, this.on < 1 ? undefined : (() => { const s = this.row.joins[this.on - 1], w = waitsAt(this.row, this.on - 1); return { x: this.m.x + w.x + s * 44, y: this.m.y + w.y - CHAIN.link }; })());
    else { ctx.save(); ctx.translate(this.m.x, this.m.y); ctx.scale(k, k); drawMonkey(ctx, { x: 0, y: 0 }, { a: 0.05 * Math.sin(t * 1.3), up: 0, open: true, lx: p.x - this.m.x, ly: p.y - this.m.y - 100, rest: -26, t, i: 9, bare: true }); ctx.restore(); }
  }
  /** the chain itself along its joints; the last one of them still comes over from where she hung (`from`) */
  private links(ctx: CanvasRenderingContext2D, j: ReturnType<typeof chainJoints>, t: number, from?: { x: number; y: number }) {
    j.forEach((q, i) => {
      const u = i === j.length - 1 && from ? Math.min(1, Math.max(0, this.n - Math.floor(this.n - 1e-6))) : 1, x = from && u < 1 ? from.x + (q.x - from.x) * u : q.x, y = from && u < 1 ? from.y + (q.y - from.y) * u : q.y;
      drawLink(ctx, x, y, q.a, t, i, this.asks ? 1 : 0);
    });
  }
}
/** the joints of the chain from the bough down: each one's feet, and how she hangs */
export function chainJoints(m: { x: number; y: number }, f: number, n: number, big = 0): Array<{ x: number; y: number; a: number }> {
  return Array.from({ length: Math.ceil(n - 1e-6) }, (_, i) => { const q = chainAt(f, i, big), a = chainAt(f, i + 1, big).a; return { x: m.x + q.x, y: m.y + q.y, a }; });
}
export function drawLink(ctx: CanvasRenderingContext2D, x: number, y: number, a: number, t: number, i: number, wide: number) {
  ctx.save(); ctx.translate(x, y); ctx.scale(CHAIN.size, CHAIN.size);
  drawMonkey(ctx, { x: 0, y: 0 }, { a, up: wide, has: true, open: true, lx: Math.sin(a) + 0.4 * Math.sin(t * 2 + i), ly: 1, rest: 0, t, i, bare: true });
  ctx.restore();
}
