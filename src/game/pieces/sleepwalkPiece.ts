/** SLEEPWALKERS AND THE SLOTH WHO IS THEIR BRIDGE, in gray (8-7; ENG-W6HERD): sleepwalk.ts is the rule, this runs it on a stage and draws it. A stage with no such row gets none */
import { sound } from '../audio.ts';
import { PHYS } from '../physics.ts';
import { belly, BRIDGE, Sleepwalk, WALK, type Gap, type Walker } from '../sleepwalk.ts';
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';

const FUR = '#a8794f', DARK = '#7b5537', PALE = '#e3c9a3', INK = '#2b2b30', TINT = ['#7fa0d8', '#e08a72', '#7dbb68', '#e0b94c', '#a986d0', '#5cb8bd', '#dd7fae'], NOTE = [0, 2, 4, 5, 7, 9, 11, 12];
type G = CanvasRenderingContext2D;
/** his spring from one bridge to the one over it: times a jump's speed, for 140 px and a little */
const SPRING = 1.32;
const dot = (c: G, x: number, y: number, r: number, f: string, ry = r) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, r, ry, 0, 0, 7); c.fill(); };

export class SleepwalkPiece implements StagePiece {
  readonly kind = 'sleepwalk'; readonly layers: readonly PieceLayer[] = ['back', 'front'];
  run: Sleepwalk;
  constructor(readonly row: Sleepwalk['row'], easy: boolean) { this.run = new Sleepwalk(row, easy); }
  /** he hangs across: no thumb but a flick moves him */
  places(host: PieceHost): boolean {
    const r = this.run, p = host.player;
    if (r.hangs) {
      const g = r.row.gaps[r.hangs.gap], mid = (g.x0 + g.x1) / 2, under = () => this.row.boxes.concat(r.row.gaps.map((q) => ({ ...q, bottom: q.y }))).some((q) => q.y - g.y > 40 && q.y - g.y < 320 && mid > q.x0 && mid < q.x1);
      // (straight up he springs out of his own stretched arms, a whole floor: into the gap over him, or through on to the floor. To a side he hops off, as from any floor)
      if (!p.grounded && p.vy < -60 && r.hangs.t > 0.1) { r.leave(); sound.playRoadStep(12); if (!host.steer) host.toss?.(PHYS.jumpV * SPRING, 0); return false; }
      if (p.ducking && r.hangs.t > 0.12 && under()) { r.drop(); sound.playRoadStep(3); p.vy = 120; p.grounded = false; return false; }
    }
    if (!r.hangs) { const k = r.into(p); if (k < 0) return false; r.take(k, p); sound.playRoadStep(-5); }
    const h = r.hangs!, g = r.row.gaps[h.gap], u = Math.min(1, h.t / BRIDGE.take), mid = (g.x0 + g.x1) / 2;
    p.x = h.from.x + (mid - h.from.x) * u; p.y = h.from.y + (g.y + 6 - h.from.y) * u; p.vx = 0; p.vy = 0; p.grounded = true;
    return true;
  }
  step(dt: number, host: PieceHost) {
    const p = host.player;
    // (while they cross him he already sees where they go next)
    // (the whole width of the tree, and what is over him: that is where they go next)
    const t = this.row.tree; if (t) host.frame({ x0: t.x0, x1: t.x1, y0: p.y - 330, y1: p.y + 100 });
    const h = this.run.hangs; if (h && !t) { const g = this.row.gaps[h.gap], on = this.row.gaps.filter((q) => q !== g && Math.abs(q.y - g.y) < 20 && q.x0 > g.x0).sort((a, b) => a.x0 - b.x0)[0]; if (on) host.frame({ x0: g.x0 - 70, x1: on.x1 + 30, y0: g.y - 220, y1: g.y + 90 }); }
    for (const e of this.run.step(dt, p)) {
      if (e.what === 'on') sound.playRoadStep(NOTE[Math.min(7, e.n!)]);
      else if (e.what === 'bump') sound.playRoadStep(-7);
      else if (e.what === 'home') sound.playStar(e.n! - 1);
      else if (e.what === 'falls') sound.playRoadStep(-12);
    }
  }
  respawn(host: PieceHost) { this.run = new Sleepwalk(this.row, host.easy); }
  ends(): boolean { return this.run.done && this.run.walkers.every((w) => w.how !== 'home' || w.t > 0.6); }

  drawHero(c: G): boolean {
    const h = this.run.hangs; if (!h) return false;
    const g = this.run.row.gaps[h.gap], on = this.run.over(), u = Math.min(1, h.t / BRIDGE.take);
    /** his belly's line, and a foot's dent in it under each who stands on him */
    const y = (x: number) => belly(g, h.s, x) + on.reduce((s, w) => s + BRIDGE.dent * Math.max(0, 1 - Math.abs(w.x - x) / 16), 0);
    const mid = (g.x0 + g.x1) / 2, a = mid + (g.x0 + 22 - mid) * u, b = mid + (g.x1 - 22 - mid) * u;
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    // his arms and legs, to the two edges
    c.strokeStyle = DARK; c.lineWidth = 11; for (const [x, to] of [[a + 4, g.x0 - 5], [b - 4, g.x1 + 5]] as const) { c.beginPath(); c.moveTo(x, y(x) + 14); c.quadraticCurveTo((x + to) / 2, g.y + 8, mid + (to - mid) * u, g.y + 1); c.stroke(); }
    for (const x of [g.x0 - 6, g.x1 + 6]) for (const k of [-4, 0, 4]) { c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x + k, g.y - 3); c.lineTo(x + k * 1.3, g.y + 5); c.stroke(); }
    const line = (dy: number, w: number, col: string, x0: number, x1: number) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (let x = x0; x <= x1; x += 4) if (x === x0) c.moveTo(x, y(x) + dy); else c.lineTo(x, y(x) + dy); c.stroke(); };
    line(16, 32, FUR, a, b); line(8, 15, PALE, a + 8, b - 8);
    // his head, back over the edge he looks along, eyes wide: they go with whoever is on him; three or more, and he holds his breath
    const x = b - 2, hy = y(x) + 20, look = on.length ? on[on.length - 1].x - x : 30, ex = Math.max(-3, Math.min(3, look / 12)), full = on.length >= 3;
    dot(c, x, hy, 19, FUR); dot(c, x - 1, hy + 1, 15, PALE, 13); for (const k of [-7, 6]) { dot(c, x + k, hy, 6.5, DARK, 7.5); dot(c, x + k, hy - 1, 4.6, '#fff'); dot(c, x + k + ex, hy - 2, 2.3, INK); }
    if (full) { dot(c, x - 13, hy + 7, 5, '#e79a8a'); dot(c, x + 12, hy + 7, 5, '#e79a8a'); } dot(c, x, hy + 9, full ? 2 : 3.2, INK, full ? 2 : 2.4);
    c.restore(); return true;
  }
  draw(c: G, layer: PieceLayer, host: PieceHost) {
    const r = this.run, { nest, dens } = r.row;
    if (layer === 'back') {
      for (const d of dens) { dot(c, d.x, d.y - 24, 30, '#3a3a42', 34); }
      // (their way up: pegs in the bark, as small as they are. No vine: he caught hold of it whenever he leapt by)
      for (const l of r.row.ladders ?? []) for (let y = l.y0 - 14; y > l.y1 + 4; y -= 16) dot(c, l.x + (Math.round((l.y0 - y) / 16) % 2 ? 6 : -6), y, 7, '#8a7358', 2.6);
      c.strokeStyle = '#6b5a48'; c.lineWidth = 9; c.beginPath(); c.arc(nest.x, nest.y - 26, 46, 0.15, Math.PI - 0.15); c.stroke();
      r.walkers.filter((w) => w.how === 'home').forEach((_, i) => this.head(c, nest.x - 30 + (i % 4) * 20, nest.y - 20 - Math.floor(i / 4) * 15, i, 0));
      return;
    }
    r.walkers.forEach((w, i) => { if (w.how !== 'in' && w.how !== 'home') this.little(c, w, i, host.t); });
  }
  private head(c: G, x: number, y: number, i: number, dir: number) {
    dot(c, x, y, 10.5, TINT[i % TINT.length]); c.strokeStyle = INK; c.lineWidth = 1.6;
    for (const k of [-4, 4]) { c.beginPath(); c.arc(x + k + dir * 2, y, 2.6, 0.2, Math.PI - 0.2); c.stroke(); }
  }
  private little(c: G, w: Walker, i: number, t: number) {
    const s = Math.sin(w.way / 5.5 + i), up = Math.abs(s) * 2.5, x = w.x, y = w.y - up;
    c.save(); c.lineCap = 'round';
    c.strokeStyle = '#5c5c66'; c.lineWidth = 4; for (const k of [1, -1]) { c.beginPath(); c.moveTo(x + k * 4, y - 8); c.lineTo(x + k * 4 + s * k * 5, w.y - (s * k > 0 ? 3 : 0)); c.stroke(); }
    dot(c, x, y - 12, 9.5, TINT[i % TINT.length], 9); c.strokeStyle = TINT[i % TINT.length]; c.lineWidth = 5; c.beginPath(); c.moveTo(x + w.dir * 4, y - 15); c.lineTo(x + w.dir * 16, y - 16 + s); c.stroke();
    this.head(c, x + w.dir * 2, y - 25, i, w.dir);
    if (w.how === 'floats') for (let k = 0; k < 6; k++) { const a = t * 3 + k * 1.05; dot(c, x + Math.cos(a) * 21, y - 16 + Math.sin(a * 1.3) * 18, 2.6, '#f6d860'); }
    c.restore();
  }
}
export const SLEEPWALK_PIECE: PieceKind = { id: 'sleepwalk', start: (stage, host) => (stage.sleepwalk ? new SleepwalkPiece(stage.sleepwalk, host.easy) : null) };
