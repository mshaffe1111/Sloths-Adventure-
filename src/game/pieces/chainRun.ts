/** pieces/chainRun — the chain of monkeys as it runs (chain.ts has the rule), a part of the troop's piece (troopPiece.ts): who is on, who reaches, and how it is drawn in gray */
import { CHAIN, beatOf, chainAt, chainThrow, nearHer, waitsAt, type ChainRow } from '../chain.ts';
import { TROOP, type Fly } from '../troop.ts';
import { drawMonkey, type MonkeyLook } from '../troopArt.ts';
import { handsOf, HOLDS, painted, paintBough, paintLog, paintSitter } from '../troopPaint.ts';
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
  /** SHE HAS STOLEN ONE, and it is to be seen (W8-PITCH-1, the lead): `i` out of the chain, pulled over to the side of the pale one of turn `by`, dangled there, and back to her own bough */
  private theft: { i: number; by: number; x: number; y: number; a: number; t: number } | null = null;
  /** how often the pale one of each turn has had them */
  readonly had: number[] = [];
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
  /** (in paint) since when nobody hangs on them: they swing out, and are not in the way of the next ones */
  private left = -1;
  /** they have all flown off with him: the log and the boughs stay, and the pale ones look on */
  gone = false;
  constructor(readonly m: { x: number; y: number }, readonly row: ChainRow, dir: number) { this.phase = dir > 0 ? 0 : Math.PI; }
  get full(): boolean { return this.on >= this.row.joins.length && this.n >= this.on + 1 && !this.theft; }
  get w(): number { return (Math.PI * 2) / beatOf(this.on + 1); }
  /** his hands */
  at(): { x: number; y: number; a: number } { const q = chainAt(this.phase, this.n, this.big); return { x: this.m.x + q.x, y: this.m.y + q.y, a: q.a }; }
  throwIn(s: number): Fly { return chainThrow(this.m, this.row, this.phase + this.w * s, this.n, Math.max(0, this.big - CHAIN.calms * s)); }
  pump() { this.big = Math.min(1, this.big + CHAIN.pump); sound.playWhoosh(); }
  private spent(k: number): boolean { return (this.had[k] ?? 0) >= (this.row.tires ?? CHAIN.tires); }
  private paleOn(): boolean { return !!this.row.pale?.includes(this.on) && !this.spent(this.on); }
  /** 'on': she has him now; 'pale': the pale one has him, and the last one will be shaken off */
  step(dt: number, flick: boolean, t: number): 'on' | 'pale' | null {
    this.phase = (this.phase + this.w * dt) % (Math.PI * 2);
    this.big = Math.max(0, this.big - CHAIN.calms * dt);
    if (this.theft && (this.theft.t += dt) > CHAIN.back) this.theft = null;
    this.comes = Math.min(1, this.comes + dt / 0.35);
    if (this.theft && this.theft.t < CHAIN.grabs) { const j = chainJoints(this.m, this.phase, this.n, this.big); Object.assign(this.theft, j[j.length - 1]); }
    else this.n = this.n > this.on + 1 ? Math.max(this.on + 1, this.n - dt / CHAIN.shrinks) : Math.min(this.on + 1, this.n + dt / CHAIN.joins);
    const turn = this.on < this.row.joins.length && this.n === this.on + 1 && !this.theft, big = (s: number) => Math.max(0, this.big - CHAIN.calms * s);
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
    if (near(0)) { this.on++; this.kept = 0; this.asks = false; this.up = this.comes = 0; return 'on'; }
    if (pale(0) && (this.hers || (flick && !this.asks))) { this.had[this.on] = (this.had[this.on] ?? 0) + 1; const j = chainJoints(this.m, this.phase, this.n, this.big), q = j[j.length - 1]; this.on--; this.theft = { i: this.on, by: this.on + 1, ...q, t: 0 }; this.kept = 0; this.comes = 0; this.up = 0; return 'pale'; }
    return null;
  }
  draw(ctx: CanvasRenderingContext2D, p: { x: number; y: number }, t: number, has: boolean) {
    const k = CHAIN.size;
    if (painted()) paintLog(ctx, this.m.x - 120, this.m.x + 120, this.m.y - 14); else { ctx.fillStyle = '#4a4a55'; ctx.fillRect(this.m.x - 95, this.m.y - 18, 190, 18); }
    // she whose turn it is on her own small bough (she comes down to it as her turn comes; so there are never more than the two to look at: her, and the pale one), and she who was shaken off, on her way back
    const bough = (x: number, y: number) => { if (painted()) { paintBough(ctx, x, y, 0.85); return; } ctx.fillStyle = '#4a4a55'; ctx.fillRect(x - 55, y - 10, 111, 10); }, paint = painted(), down = paint ? 0 : 420 * (1 - this.comes) ** 2, gone = paint ? 0 : 520 * this.comes ** 2;
    const one = (x: number, y: number, o: Partial<MonkeyLook>) => { ctx.save(); ctx.translate(x, y); ctx.scale(k, k); drawMonkey(ctx, { x: 0, y: 0 }, { a: 0, up: 0, open: true, lx: p.x - x, ly: p.y - y - 100, rest: -26, t, i: 0, bare: true, key: `c${Math.round(this.m.x)}:${o.i}`, wx: x, wy: y, ...o }); ctx.restore(); };
    const th = this.theft, home = (i: number, pale = false) => { const s = pale ? -this.row.joins[i] : this.row.joins[i], w = waitsAt(this.row, i, pale); return { s, x: this.m.x + w.x + s * 44, y: this.m.y + w.y - CHAIN.link }; };
    // (in paint nobody drops out of the sky: the boughs stand there from the first, and whose turn it is not yet sits asleep on hers. Her turn: she tips over backwards and hangs by her feet. The pale one tips up again and looks on)
    const ease = (u: number) => u * u * (3 - 2 * u), tips = (s: number, hung: number) => (paint ? s * 2.75 * (1 - ease(hung)) : 0), sits = (h: { x: number; y: number }, i: number, asleep: boolean, pale = false) => paintSitter(ctx, h.x, h.y - 11, 0, { x: p.x - h.x, y: p.y - h.y }, t, i + (pale ? 20 : 0), k * 0.94, { young: true, asleep, pale });
    if (this.gone) { this.row.joins.forEach((_, i) => { const h = home(i); bough(h.x, h.y); }); for (const i of this.row.pale ?? []) { const h = home(i, true); bough(h.x, h.y); if (paint) sits(h, i, false, true); } return; }
    if (paint) {
      this.row.joins.forEach((_, i) => { const h = home(i), mine = i === this.on && (has || i === 0), back = i === this.on + 1 && !!this.had[i] && this.comes < 1; bough(h.x, h.y); if (i >= this.on && !mine && !back && th?.i !== i) sits(h, i, true); });
      for (const i of this.row.pale ?? []) { const h = home(i, true), hung = (i === this.on && has && this.on < this.row.joins.length) || (has && i === this.on + 1 && !!this.had[i]) || (has && i === this.on - 1 && this.comes < 1); bough(h.x, h.y); if (!hung) sits(h, i, i >= this.on, true); }
    }
    this.row.joins.forEach((_, i) => {
      if (i > this.on + 1 || (i > 0 && !has) || (i > this.on && this.comes >= 1)) return;
      const { s, x, y } = home(i), next = has && i === this.on;
      if (i >= this.on - 1 && !paint) bough(x, y);
      if (i < this.on || (i > this.on && !this.had[i]) || th?.i === i) return;
      one(x, y - (i > this.on ? gone : i > 0 && next && !this.had[i] ? down : 0), { a: (next ? this.up * s * -0.42 : 0) + 0.05 * Math.sin(t * 1.3 + i * 2) + tips(s, i > this.on ? 1 - this.comes : i > 0 && next && !this.had[i] ? this.comes : 1), up: next ? this.up : 0, long: next ? this.up * 26 : 0, i });
    });
    // (where she whom the pale one has pulled out hangs by her feet: from the chain over to the pale one's side)
    const dangles = (th: { by: number; x: number; y: number; t: number }) => { const p0 = home(th.by, true), a = p0.s * 0.16, hand = { x: p0.x + Math.sin(a) * CHAIN.link + 14 * k, y: p0.y + Math.cos(a) * CHAIN.link - 4 }, w = Math.min(1, Math.max(0, th.t - CHAIN.grabs) / CHAIN.pulls), u = w * w * (3 - 2 * w); return { x: th.x + (hand.x - th.x) * u, y: th.y + (hand.y - th.y) * u }; };
    // the pale one at the other end, in her fit of giggles. Whom she has stolen she dangles from her free hand, out at the side, where nothing is in front of it; and she stays there, laughing, till they have come back to her
    if (has && this.row.pale) for (const i of this.row.pale) {
      const now = i === this.on, stays = i === this.on + 1 && !!this.had[i], { s, x, y } = home(i, true), holds = th?.by === i && th.t < CHAIN.laughs;
      if (now ? this.on >= this.row.joins.length : !stays && (i !== this.on - 1 || this.comes >= 1)) continue;
      if (!paint) bough(x, y);
      one(x, y - (now ? (this.had[i] ? 0 : down) : stays ? 0 : gone), { a: (holds ? s * 0.16 : now ? this.paleUp * s * -0.42 : 0) + tips(s, now ? (this.had[i] ? 1 : this.comes) : stays ? 1 : 1 - this.comes), up: holds ? 1 : now ? this.paleUp : 0, back: true, laughs: this.spent(i) && !holds ? 2 : 1, long: now ? this.paleUp * 26 : 0, i: 20 + i, ...(paint && holds && th ? { hold: ((f) => { const h = holdsAt({ x, y }, s * 0.16, f, 0, false); const u = (h[0].x + h[1].x) / 2, v = (h[0].y + h[1].y) / 2 - 55, d = Math.hypot(u, v) || 1, far = Math.min(1, (118 + Math.max(0, d - 118) * ease(Math.min(1, th.t / CHAIN.grabs))) / d); /* (her arm shoots out too, as far as the feet of the one she steals, and draws her in) */ return [{ x: u * far, y: 55 + v * far }, h[1]] as typeof h; })(dangles(th)) } : {}) });
    }
    // and the stolen one herself: pulled out, dangled, and home in one leap over all of them
    if (th && (paint || th.t >= CHAIN.grabs)) {
      const p0 = home(th.by, true), k0 = home(th.i), sm = (u: number) => u * u * (3 - 2 * u), g = sm(Math.min(1, Math.max(0, th.t - CHAIN.grabs) / 0.25)), his = this.at(), v = sm(Math.min(1, Math.max(0, (th.t - CHAIN.laughs) / (CHAIN.back - CHAIN.laughs)))), { x: x1, y: y1 } = dangles(th);
      one(x1 + (k0.x - x1) * v, y1 + (k0.y - y1) * v - 190 * Math.sin(v * Math.PI), { a: th.a * (1 - g) + g * (1 - v) * (0.3 * Math.sin(th.t * 11) + p0.s * 0.12), up: 1 - v, i: th.i, ...(th.t < CHAIN.grabs ? { hold: holdsAt(th, th.a, his, his.a, true) } : {}) });
    }
    if (has) this.left = -1; else if (this.left < 0) this.left = t;
    const calm = has || !painted() ? 1 : 0.3 + 0.7 * Math.exp(-(t - this.left) / 0.7);
    // (she who has just this moment got him is there at once)
    const n = painted() && this.on ? Math.max(this.n, this.on + 0.002) : this.n, j = chainJoints(this.m, this.phase, painted() ? Math.min(n, this.on + 1) : n, this.big);
    if (has || this.on) this.links(ctx, calm < 1 ? hangs(this.m, j, calm) : j, n, t, this.on < 1 ? undefined : (() => { const s = this.row.joins[this.on - 1], w = waitsAt(this.row, this.on - 1); return { x: this.m.x + w.x + s * 44, y: this.m.y + w.y - CHAIN.link }; })(), has);
    else { ctx.save(); ctx.translate(this.m.x, this.m.y); ctx.scale(k, k); drawMonkey(ctx, { x: 0, y: 0 }, { a: 0.05 * Math.sin(t * 1.3), up: 0, open: true, lx: p.x - this.m.x, ly: p.y - this.m.y - 100, rest: -26, t, i: 9, bare: true, key: `c${Math.round(this.m.x)}`, wx: this.m.x, wy: this.m.y }); ctx.restore(); }
  }
  /** the chain itself along its joints; the last one of them still comes over from where she hung (`from`) */
  private links(ctx: CanvasRenderingContext2D, j: ReturnType<typeof chainJoints>, now: number, t: number, from?: { x: number; y: number }, has = true) {
    if (painted()) {
      // (from the lowest up: each one's hands lie over the feet they hold. The last one, climbing on, has him by one paw and then by the other before the one above lets go of them, one after the other too, and takes her feet. Nobody's
      //  arm is ever longer than when she hangs: she who is climbing on comes down so far that hers will do, and she who is let go of, or who gets him back from a stolen one, holds out her hands to him as far as they go)
      const n = j.length - 1, his = this.at(), u = from && n > 0 && !this.theft ? Math.min(1, Math.max(0, now - Math.floor(now - 1e-6))) : 1, at = j.map((q, i) => (i === n && from && u < 1 ? { x: from.x + (q.x - from.x) * u, y: from.y + (q.y - from.y) * u, a: q.a } : q)), long = CHAIN.link * 1.04;
      if (u < 1) { const q = at[n], dx = q.x - his.x, dy = q.y - his.y, d = Math.hypot(dx, dy) || 1; if (d > long) { q.x = his.x + (dx / d) * long; q.y = his.y + (dy / d) * long; } }
      const soft = (from: number, long: number) => { const v = Math.min(1, Math.max(0, (u - from) / long)); return v * v * (3 - 2 * v); }, mix = (a: ReturnType<typeof holdsAt>, b: ReturnType<typeof holdsAt>, w: (k: number) => number) => a.map((q, k) => ({ x: q.x + (b[k].x - q.x) * w(k), y: q.y + (b[k].y - q.y) * w(k) })) as typeof a, near = this.row.joins[this.on - 1] > 0 ? 1 : 0;
      const reach = (h: ReturnType<typeof holdsAt>) => h.map((q) => { const l = Math.hypot(q.x, q.y - 55), most = 104, k = l > most ? most / l : 1; return { x: q.x * k, y: 55 + (q.y - 55) * k }; }) as typeof h;
      for (let i = n; i >= 0; i--) {
        const me = at[i], free = i === n && !has; let hold = i === n ? holdsAt(me, me.a, his, his.a, true) : holdsAt(me, me.a, at[i + 1], at[i + 1].a, false);
        if (u < 1 && i === n - 1) hold = reach(mix(holdsAt(me, me.a, his, his.a, true), hold, (k) => soft(k === near ? 0.1 : 0.2, 0.3)));
        if (u < 1 && i === n && n > 0) hold = mix(handsOf({ a: me.a, up: 1, open: true, lx: 0, ly: 1, rest: 0, t, i }), hold, (k) => soft(k === near ? 0 : 0.08, 0.12));
        // (a stolen one: she above shoots out her arms past her, as long as they must be, one paw and then the other; only then is the stolen one pulled out, and her arms draw him up to her)
        const th = this.theft; if (i === n && th && th.t < CHAIN.grabs) { const s = th.t / CHAIN.grabs; hold = mix(holdsAt(me, me.a, th, th.a, false), hold, (k) => { const v = Math.min(1, Math.max(0, (s - (k ? 0.3 : 0)) / 0.7)); return v * v * (3 - 2 * v); }); }
        drawLink(ctx, me.x, me.y, me.a, t, i, this.asks ? 1 : 0, free ? undefined : hold);
      }
      return;
    }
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
/** the same chain, swinging only so much of its swing */
const hangs = (m: { x: number; y: number }, j: ReturnType<typeof chainJoints>, k: number): ReturnType<typeof chainJoints> => { let x = m.x, y = m.y; return j.map((q) => { const o = { x, y, a: q.a * k }; x += Math.sin(o.a) * CHAIN.link; y += Math.cos(o.a) * CHAIN.link; return o; }); };
/** (in paint) what she whose feet are at `me`, hanging by `a`, takes hold of: the feet of the next one, at `at`, who hangs by `b`; or `his` paws. In her own turned px (troopPaint.ts Grip) */
export function holdsAt(me: { x: number; y: number }, a: number, at: { x: number; y: number }, b: number, his: boolean): [{ x: number; y: number }, { x: number; y: number }] {
  const k = CHAIN.size, h = his ? HOLDS * k : 9 * k, dn = his ? 0 : 3 * k, c = Math.cos(a), s = Math.sin(a);
  return [-1, 1].map((e) => { const x = (at.x + e * h * Math.cos(b) + dn * Math.sin(b) - me.x) / k, y = (at.y - e * h * Math.sin(b) + dn * Math.cos(b) - me.y) / k; return { x: x * c - y * s, y: x * s + y * c }; }) as [{ x: number; y: number }, { x: number; y: number }];
}
export function drawLink(ctx: CanvasRenderingContext2D, x: number, y: number, a: number, t: number, i: number, wide: number, hold?: [{ x: number; y: number }, { x: number; y: number }], look?: { x: number; y: number }) {
  ctx.save(); ctx.translate(x, y); ctx.scale(CHAIN.size, CHAIN.size);
  drawMonkey(ctx, { x: 0, y: 0 }, { a, up: wide, has: !look, open: true, lx: look ? look.x - x : Math.sin(a) + 0.4 * Math.sin(t * 2 + i), ly: look ? look.y - y : 1, rest: 0, t, i, bare: true, key: `link${i}`, wx: x, wy: y, hold });
  ctx.restore();
}
