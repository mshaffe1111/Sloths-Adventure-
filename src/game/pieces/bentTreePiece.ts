/**
 * pieces/bentTreePiece — THE BENT TREES running on a stage (bentTree.ts, ENG-STEPFOOT; direct/lay.ts Beat.bentTrees), and the breath that bends them: he comes to a
 * tree and is up on its tip; his thumb is the tree's till he is thrown and down again. A throw into nothing is looked at where it falls, and puts him back on the same
 * tree for nothing. Thrown onto a tree's own ledge he hops to that tree by himself. After three misses somebody made of smoke flies the throw first. Gray only so far.
 */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import { PHYS } from '../physics.ts';
import { sound } from '../audio.ts';
import { vibrate } from '../haptics.ts';
import { dayBox, drawDay } from '../bentDayLook.ts';
import { BENT, BREATH, bendFor, breathAt, landsAt, pullOf, PullThumb, throwOf, tipAt, withBreath, type Bend, type BentTreeRow } from '../bentTree.ts';

const NEAR = 26, /** a miss is looked at this long (s) */ LOOK = 0.45, /** he is lost this far under his tree (px) */ UNDER = 330;
/** the hop to the tree (s, px); the one of smoke: after so many misses, its flight again every so often (s) */
const HOP = { s: 0.32, up: 46 } as const, SMOKE = { after: 3, every: 2.2, /** his pull goes back this long, and is held at the least so long (s) */ pulls: 0.7, holds: 0.5 } as const;
/** the look over the day: this long, and how fast it comes and goes (s, 1/s) */
const GAZE = { s: 3.4, rate: 2.6 } as const;
const UPRIGHT: Bend = { k: 0, side: 1 };
export interface Shot extends Bend { tree: number; /** where he came down, off the tree's foot */ x: number; y: number; fell: boolean; t: number }
export class BentTreePiece implements StagePiece {
  readonly kind = 'bentTree';
  readonly layers: readonly PieceLayer[] = ['world', 'front'];
  readonly thumb = new PullThumb();
  /** every throw so far: how far bent, and where he came down */
  readonly shots: Shot[] = [];
  /** the tree he is on, or was thrown by */
  at: BentTreeRow | null = null;
  state: 'off' | 'hops' | 'on' | 'whips' | 'flies' | 'lost' | 'gulp' | 'done' = 'off';
  /** the tree's bend now, his pull and the breath in it; and his pull alone (null: he does not pull) */
  bend: Bend = UPRIGHT;
  pull: Bend | null = null;
  private t = 0;
  private gone: Bend = UPRIGHT;
  private v = { vx: 0, up: 0 };
  private hop = { x: 0, y: 0 };
  private home = 0;
  private misses = 0;
  /** the one of smoke: the bend he wants, the one he has; then his flight, since when (s) and how long */
  private smoke: { t: number; vx: number; up: number; for: number; flies: boolean; bend: Bend; want: Bend } | null = null;
  private waits = 0;
  private readonly sway = new Map<BentTreeRow, { t: number } & Bend>();
  /** where he let go last, under each tree */
  private readonly leaf = new Map<BentTreeRow, { x: number; t: number }>();
  private puff: { x: number; y: number; t: number } | null = null;
  private blown = 0;
  /** the look over the day: how long it has lasted (over: Infinity), and how much of it shows */
  private gaze = 0;
  private far_ = 0;
  constructor(readonly rows: readonly BentTreeRow[]) {}

  private breath(host: PieceHost, r: BentTreeRow | null) { return r?.breath ? breathAt(host.t) : 0; }
  private next(): { x: number; y: number } | null { const r = this.at!, n = this.rows[this.rows.indexOf(r) + 1]; return n ? { x: n.x, y: n.floor } : r.goal ? { x: (r.goal.x0 + r.goal.x1) / 2, y: r.goal.floor } : null; }
  private sit(host: PieceHost, b: Bend) { const r = this.at!, q = tipAt(b); this.bend = b; Object.assign(host.player, { x: r.x + q.x, y: r.floor + q.y, vx: 0, vy: 0, grounded: true }); }
  private open(r: BentTreeRow, host: PieceHost) { if (this.at !== r) this.misses = 0; this.at = r; this.state = 'on'; this.pull = null; this.t = this.waits = 0; this.smoke = null; this.thumb.reset(); host.thumbs?.(this.thumb); const n = this.next(); if (n) host.player.facing = n.x < r.x ? -1 : 1; }
  private climb(r: BentTreeRow, host: PieceHost) { if (this.at !== r) this.misses = 0; this.at = r; this.state = 'hops'; this.t = 0; this.hop = { x: host.player.x, y: host.player.y }; host.thumbs?.(this.thumb); }
  private shut(host: PieceHost) { this.state = 'off'; this.pull = null; host.thumbs?.(null); }
  /** the tree as far as it bends, and the ledge he is to be thrown to, are both in the picture from the first pull till he is down: upright he is never under 48 px for it */
  private look(host: PieceHost) {
    const r = this.at!, n = this.next(), p = host.player;
    if (!n) return;
    if (r.day && this.state === 'on' && this.gaze < GAZE.s) { const d = dayBox(host.view.h > host.view.w); host.frame({ x0: r.x + d.x0, x1: r.x + d.x1, y0: r.floor + d.y0, y1: r.floor + d.y1, wide: 2.1, rate: 3 }); return; }
    const on = n.x > r.x, end = 62;
    host.frame({ x0: on ? r.x - 150 : n.x - end, x1: on ? n.x + end : r.x + 150, y0: Math.min(r.floor - 270, n.y - 26, this.state === 'flies' ? p.y - 110 : Infinity), y1: r.floor + 2 });
  }

  step(dt: number, host: PieceHost) {
    const p = host.player;
    this.t += dt;
    this.blown += dt * breathAt(host.t);
    // (the snore is the clock: heard as each half of the breath begins, loudest with the wind it makes, wherever he is once he has met it)
    if (this.at?.breath && this.state !== 'done') { const now = breathAt(host.t), was = breathAt(host.t - dt); if (now && !was) sound.playMountainSnore(now > 0 ? 0 : 1); }
    for (const s of this.sway.values()) s.t += dt;
    for (const l of this.leaf.values()) l.t += dt;
    if (this.puff) this.puff.t += dt;
    // (he looks down on it till he pulls; then it lies there, paler, while he is on this tree)
    const day = !!this.at?.day && this.state !== 'hops';
    if (day && this.state === 'on') this.gaze = this.pull ? Infinity : this.gaze + dt;
    this.far_ += ((day ? (this.gaze < GAZE.s ? 1 : 0.55) : 0) - this.far_) * Math.min(1, dt * GAZE.rate);
    if (this.state === 'done') return;
    if (this.state === 'off') {
      const r = p.grounded ? this.rows.find((q) => Math.abs(p.x - q.x) < NEAR && Math.abs(p.y - q.floor) < 6) : undefined;
      if (r) { this.open(r, host); sound.playLand(1); return; }
      const g = this.at?.goal;
      this.home = g && p.grounded && Math.abs(p.y - g.floor) < 6 && p.x > g.x0 && p.x < g.x1 ? this.home + dt : 0;
      if (this.home > 0.5) { if (g!.mouth === undefined) { this.state = 'done'; return; } this.state = 'gulp'; this.t = 0; this.hop = { x: p.x, y: p.y }; host.thumbs?.(this.thumb); sound.playWhoosh(); }
      return;
    }
    this.look(host);
    const r = this.at!;
    if (this.state === 'gulp') {
      // (in: he is drawn along, faster and faster, and in)
      const u = Math.min(1, this.t / 1.1), g = r.goal!;
      host.frame({ x0: Math.min(this.hop.x, g.x0) - 40, x1: g.mouth! + 120, y0: g.floor - 330, y1: g.floor + 60 });
      Object.assign(p, { x: this.hop.x + (g.mouth! - this.hop.x) * u ** 3, y: this.hop.y - 60 * u ** 3, vx: 0, vy: 0, grounded: false, facing: -1 });
      if (u >= 1) this.state = 'done';
      return;
    }
    if (this.state === 'hops') {
      const u = Math.min(1, this.t / HOP.s), to = tipAt(UPRIGHT);
      Object.assign(p, { x: this.hop.x + (r.x - this.hop.x) * u, y: this.hop.y + (r.floor + to.y - this.hop.y) * u - HOP.up * 4 * u * (1 - u), vx: 0, vy: 0, grounded: false });
      if (u >= 1) { this.open(r, host); sound.playStep(); }
      return;
    }
    if (this.state === 'on') {
      const T = this.thumb, b = this.breath(host, r);
      // (a tap is no pull: the tree only shivers. Off it he is thrown, to either side, never dropped)
      if (T.tapped) { T.tapped = false; this.sway.set(r, { t: 0, k: 0.12, side: 1 }); sound.playStep(); }
      const said = T.let ? pullOf(T.let.dx, T.let.dy, p.facing) : null;
      T.let = null;
      if (said) { this.gone = withBreath(said, b); this.state = 'whips'; this.t = 0; this.smoke = null; this.leaf.set(r, { x: r.x + tipAt(this.gone).x, t: 0 }); vibrate(12); sound.playWhoosh(); return; }
      const was = this.pull ? this.bend.k : 0;
      this.pull = pullOf(T.dx, T.dy, p.facing);
      this.sit(host, this.pull ? withBreath(this.pull, b) : { k: BREATH.sway * Math.abs(b), side: b > 0 ? -1 : 1 });
      if (this.pull) { p.facing = -this.pull.side as 1 | -1; if (Math.floor(this.bend.k * 6) !== Math.floor(was * 6)) { sound.playStep(); vibrate(5); } }
      this.dream(dt, host, b);
      return;
    }
    if (this.state === 'whips') {
      const u = Math.min(1, this.t / BENT.whip);
      this.sit(host, { k: this.gone.k * (1 - u), side: this.gone.side });
      if (u < 1) return;
      this.v = throwOf(r, this.gone);
      this.sway.set(r, { t: 0, ...this.gone });
      p.facing = this.v.vx < 0 ? -1 : 1;
      host.toss?.(this.v.up, this.v.vx);
      this.state = 'flies'; this.t = 0;
      return;
    }
    // (he fell: nothing goes dark. The place he went down in is looked at for a moment, and he is on the tree again)
    if (this.state === 'lost') { Object.assign(p, { vx: 0, vy: 0, y: r.floor + UNDER + 60 }); if (this.t >= LOOK) { this.misses++; this.open(r, host); } return; }
    // (he flies: the throw is the tree's to the end, nobody steers it and no breath moves it)
    if (this.t > 2 * dt && p.grounded) { this.down(host, false); return; }
    if (p.y > r.floor + UNDER) { this.down(host, true); return; }
    p.vx = this.v.vx + Math.sign(this.v.vx) * PHYS.airStop * dt;
  }
  private down(host: PieceHost, fell: boolean) {
    const p = host.player, r = this.at!, g = this.gone;
    this.shots.push({ ...g, tree: this.rows.indexOf(r), x: Math.round(p.x - r.x), y: Math.round(p.y - r.floor), fell, t: host.t });
    this.puff = { x: p.x, y: fell ? r.floor + UNDER - 90 : p.y, t: 0 };
    p.vx = 0;
    if (fell) { this.state = 'lost'; this.t = 0; sound.playSplash(1); return; }
    sound.playLand(1);
    const to = this.rows.find((q) => q.ledge && Math.abs(p.y - q.floor) < 6 && p.x > q.ledge.x0 - 20 && p.x < q.ledge.x1 + 20);
    if (to) { if (to === r) this.misses++; this.climb(to, host); } else this.shut(host);
  }
  /**
   * three misses: somebody made of smoke, his arms too long, does it first. His tree of smoke goes back with his pull, HOLDS there while the breath bends it on, and lets go as it is
   * bent far enough. The moment he pulls himself it is gone, unless it flies already
   */
  private dream(dt: number, host: PieceHost, b: number) {
    const r = this.at!, n = this.next(), s = this.smoke;
    this.waits += dt;
    if (s) {
      s.t += dt;
      if (s.flies) { if (s.t > s.for) { this.smoke = null; this.waits = 0; } return; }
      if (this.pull) { this.smoke = null; this.waits = 0; return; }
      // (what his thumb has to give, the breath giving the rest; all of it when the breath has to do more than a thumb can)
      const wind = -s.want.side * BREATH.adds * b, give = Math.max(0, Math.min(1, s.want.k + wind)), k = give * Math.min(1, s.t / SMOKE.pulls) ** 0.7;
      s.bend = withBreath({ k, side: s.want.side }, b);
      if (s.t < SMOKE.pulls + SMOKE.holds || s.bend.side !== s.want.side || s.bend.k < s.want.k - 0.03) return;
      const v = throwOf(r, s.want), dx = Math.abs(landsAt(v.vx, v.up, BENT.tall - (r.floor - n!.y)) ?? 0);
      Object.assign(s, { ...v, flies: true, t: 0, for: dx / Math.max(1, Math.abs(v.vx)) });
      return;
    }
    if (this.misses < SMOKE.after || !n || this.pull || this.waits < (this.misses === SMOKE.after ? 0.3 : SMOKE.every)) return;
    const mid = bendFor(r, n.x - r.x, r.floor - n.y);
    if (mid) this.smoke = { t: 0, vx: 0, up: 0, for: 0, flies: false, bend: UPRIGHT, want: { ...mid, k: r.breath ? Math.min(mid.k, 0.94 + BREATH.adds) : Math.min(mid.k, 1) } };
  }
  ends() { return this.state === 'done'; }
  respawn(host: PieceHost) { if (this.state !== 'off') this.shut(host); }

  /** the tree; `wind`: the breath on it: its leaves stream the way it goes, and past the thumb's own bend the trunk strains */
  private tree(ctx: CanvasRenderingContext2D, r: BentTreeRow, b: Bend, wind = 0, t = 0) {
    const q = tipAt(b), x = r.x, y = r.floor;
    if (b.k > 1) { q.x += Math.sin(t * 70) * 2.5 * (b.k - 1) * 3; q.y += Math.cos(t * 61) * 2 * (b.k - 1) * 3; }
    ctx.lineCap = 'round';
    for (const [w, c] of [[20, '#55555e'], [13, '#7d7d88']] as const) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x, y - BENT.tall * 0.7, x + q.x, y + q.y); ctx.stroke(); }
    // (its crown: three leaves that stand on past the tip)
    const a = Math.atan2(q.y + BENT.tall * 0.7, q.x);
    ctx.fillStyle = '#6a6a74';
    const w = Math.min(1, Math.abs(wind) * 1.3), to = wind > 0 ? -Math.PI : 0;
    for (const d of [-0.75, 0, 0.75]) {
      // (each leaf turns to where the breath goes, the short way round, and flutters in it)
      const own = a + d, turn = Math.atan2(Math.sin(to + d * 0.5 - own), Math.cos(to + d * 0.5 - own));
      ctx.save(); ctx.translate(x + q.x, y + q.y); ctx.rotate(own + turn * w + Math.sin(t * 23 + d * 5) * 0.16 * w); ctx.beginPath(); ctx.ellipse(24 + 6 * w, 0, 24 + 6 * w, 9 - 2 * w, 0, 0, 7); ctx.fill(); ctx.restore();
    }
  }
  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    ctx.save();
    if (layer === 'world' && this.far_ > 0.02) { const r = this.rows.find((q) => q.day)!; ctx.save(); ctx.translate(r.x, r.floor); drawDay(ctx, host.t, this.far_, host.view.h > host.view.w); ctx.restore(); this.floors(ctx, host); }
    if (layer === 'world') for (const { goal: g } of this.rows) if (g?.mouth !== undefined) { ctx.fillStyle = '#8a8a94'; ctx.fillRect(g.mouth - 70, g.floor - 400, 400, 440); ctx.fillStyle = '#26262b'; ctx.beginPath(); ctx.ellipse(g.mouth + 10, g.floor - 78, 62, 82, 0, 0, 7); ctx.fill(); }
    if (layer === 'world') for (const r of this.rows) {
      const on = this.at === r && (this.state === 'on' || this.state === 'whips'), s = this.sway.get(r), b = this.breath(host, r);
      let k = b ? -BREATH.sway * b : 0;
      if (on) k = this.bend.side * this.bend.k;
      if (s && s.t < 1.6 && !(on && this.pull)) k += s.side * -Math.sin(s.t * 15) * Math.exp(-s.t * 3) * s.k * 0.5;
      this.tree(ctx, r, { k: Math.abs(k), side: k < 0 ? -1 : 1 }, b, host.t);
      const l = this.leaf.get(r);
      if (l) { const u = Math.min(1, l.t / 0.5), y0 = r.floor - BENT.tall * 0.5; ctx.save(); ctx.translate(l.x + Math.sin(u * 9) * 8 * (1 - u), y0 + (r.floor - 5 - y0) * u); ctx.fillStyle = '#26262b'; ctx.beginPath(); ctx.ellipse(0, 0, 17, 6, 0.1, 0, 7); ctx.fill(); ctx.restore(); }
    } else {
      if (this.puff && this.puff.t < 0.6) { const u = this.puff.t / 0.6; ctx.globalAlpha = 1 - u; ctx.fillStyle = '#f4f4f6'; for (const d of [-1, -0.4, 0.4, 1]) { ctx.beginPath(); ctx.arc(this.puff.x + d * (14 + 46 * u), this.puff.y - 8 - 18 * u * (1 - Math.abs(d) * 0.5), 12 * (1 - u * 0.5), 0, 7); ctx.fill(); } ctx.globalAlpha = 1; }
      if (this.smoke) this.ghost(ctx);
      const b = this.breath(host, this.at);
      if (b) { this.ash(ctx, host); if (this.state === 'on') this.fur(ctx, host, b); }
    }
    ctx.restore();
  }
  /** (gray: the ledges stand before the day, drawn over it once more) */
  private floors(ctx: CanvasRenderingContext2D, host: PieceHost) { for (const q of host.platforms) { ctx.fillStyle = '#74747c'; ctx.fillRect(q.x, q.y, q.width, q.height); ctx.fillStyle = '#8e8e97'; ctx.fillRect(q.x, q.y, q.width, 8); } }
  private ghost(ctx: CanvasRenderingContext2D) {
    const s = this.smoke!, r = this.at!;
    ctx.save();
    ctx.globalAlpha = 0.62 * (s.flies ? 1 : Math.min(1, s.t * 4)); ctx.fillStyle = ctx.strokeStyle = '#ffffff'; ctx.lineCap = 'round';
    let x = r.x, y = r.floor - BENT.tall, vy = -s.up;
    if (s.flies) for (let q = 0; q < s.t; q += 1 / 60) { vy += (vy < 0 ? PHYS.gravUp : PHYS.gravDown) / 60; x += s.vx / 60; y += vy / 60; }
    else {
      const q = tipAt(s.bend); x += q.x; y = r.floor + q.y;
      ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(r.x, r.floor); ctx.quadraticCurveTo(r.x, r.floor - BENT.tall * 0.7, x, y); ctx.stroke();
    }
    ctx.lineWidth = 9; ctx.beginPath(); ctx.ellipse(x, y - 34, 20, 26, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(x, y - 68, 18, 0, 7); ctx.fill();
    const w = s.flies ? Math.sin(s.t * 14) * 14 : 26;
    for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + d * 14, y - 46); ctx.quadraticCurveTo(x + d * 44, y - 40 + w * d * (s.flies ? 1 : d), x + d * 62, y - 62 - w * d * (s.flies ? 1 : -d)); ctx.stroke(); }
    ctx.restore();
  }
  /** his fur blows with it */
  private fur(ctx: CanvasRenderingContext2D, host: PieceHost, b: number) {
    const p = host.player, d = b > 0 ? -1 : 1, w = Math.abs(b);
    if (w < 0.15) return;
    ctx.strokeStyle = '#b9713a'; ctx.lineCap = 'round'; ctx.lineWidth = 4;
    for (let i = 0; i < 5; i++) { const y = p.y - 22 - i * 13, x = p.x + d * (i < 3 ? 17 : 20), f = Math.sin(host.t * 26 + i * 1.7) * 5 * w; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + d * 12 * w, y - 2 + f, x + d * 24 * w, y + f * 1.6); ctx.stroke(); }
  }
  /** the breath is seen in what already flies: flakes of ash, everywhere in the picture, going with it */
  private ash(ctx: CanvasRenderingContext2D, host: PieceHost) {
    const v = host.view, m = Math.max(0.6, 1 / v.zoom);
    ctx.fillStyle = '#5c5c66';
    for (let i = 0; i < 26; i++) {
      const h = Math.sin(i * 127.1 + 3) * 43758.5453, g = Math.sin(i * 269.5 + 11) * 24634.6345, a = h - Math.floor(h), c = g - Math.floor(g), sp = 210 + 260 * c, x = v.x + ((((a * v.w - this.blown * sp - v.x * 0.3) % v.w) + v.w) % v.w), y = v.y + (((c * v.h + host.t * (8 + 14 * a) - v.y * 0.3) % v.h) + v.h) % v.h;
      ctx.beginPath(); ctx.ellipse(x, y, (2 + (i % 3)) * m * (1 + 1.6 * Math.abs(breathAt(host.t))), (1.6 + (i % 3) * 0.5) * m, 0, 0, 7); ctx.fill();
    }
  }
}
export const BENT_TREE_PIECE: PieceKind = { id: 'bentTree', start: (stage: GeneratedStage) => (stage.bentTrees?.length ? new BentTreePiece(stage.bentTrees) : null) };
