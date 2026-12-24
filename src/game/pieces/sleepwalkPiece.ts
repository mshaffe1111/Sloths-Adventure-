/** SLEEPWALKERS AND THE SLOTH WHO IS THEIR BRIDGE, in gray (8-7; ENG-W6HERD): sleepwalk.ts is the rule, this runs it on a stage and draws it. A stage with no such row gets none */
import { sound } from '../audio.ts';
import { PHYS } from '../physics.ts';
import { belly, BRIDGE, Sleepwalk, WALK, type Gap, type Walker } from '../sleepwalk.ts';
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';

const FUR = '#a8794f', DARK = '#7b5537', PALE = '#e3c9a3', INK = '#2b2b30', TINT = ['#7fa0d8', '#e08a72', '#7dbb68', '#e0b94c', '#a986d0', '#5cb8bd', '#dd7fae'], /** a lullaby everybody knows: three little ones over him are its first line, the four its second; and with all of them in bed it plays to its end */ SONG = [4, 4, 7, 4, 7, 12, 11], END = [4, 4, 7, 4, 4, 7, 4, 7, 12, 11, 9, 9, 7], /** they walk into him, and into one another: up a chord */ BUMP = [-8, -5, 0, 4], BEAT = [0, 0.3, 0.6, 1.3, 1.6, 1.9, 2.6, 2.9, 3.2, 3.8, 4.4, 4.7, 5];
type G = CanvasRenderingContext2D;
/** his spring from one bridge to the one over it: times a jump's speed, for 140 px and a little */
const SPRING = 1.32, /** the little ones are drawn so much larger than they are to walk among: upright they were 20 px on a phone */ BIG = 1.25, /** to the other gap on the same floor */ HOP = 1.05;
const dot = (c: G, x: number, y: number, r: number, f: string, ry = r) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, r, ry, 0, 0, 7); c.fill(); };

export class SleepwalkPiece implements StagePiece {
  readonly kind = 'sleepwalk'; readonly layers: readonly PieceLayer[] = ['world', 'front'];
  run: Sleepwalk; /** the way his thumb already pushed when he came into the gap (0: let go since); how fast he flies to the gap he is off to (px/s) */ private came = 0; private fly = 0; /** s into the lullaby, from when the last of them is in bed (-1: not yet) */ private sung = -1; /** how many stand against him, one behind the other */ private bumps = 0;
  constructor(readonly row: Sleepwalk['row'], easy: boolean) { this.run = new Sleepwalk(row, easy); }
  /** he hangs across: no thumb but a flick moves him */
  places(host: PieceHost): boolean {
    const r = this.run, p = host.player;
    if (r.hangs) {
      const g = r.row.gaps[r.hangs.gap], mid = (g.x0 + g.x1) / 2, under = () => this.row.boxes.concat(r.row.gaps.map((q) => ({ ...q, bottom: q.y }))).some((q) => q.y - g.y > 40 && q.y - g.y < 320 && mid > q.x0 && mid < q.x1), dir = host.steer ?? 0;
      if (!dir || dir !== this.came) this.came = 0;
      // (a flick up springs him out of his own stretched arms, a whole floor: into the gap over him, or over the other one where it leans)
      if (!p.grounded && p.vy < -60 && r.hangs.t > 0.1) { r.leave(); sound.playSleepNote(12, true); if (!dir || this.row.tree) this.fling(host, r.row.gaps.indexOf(g), dir, PHYS.jumpV * SPRING, true); return false; }
      // (a push to one side, begun since he hangs there: a hop to the other gap on this floor)
      if (dir && !this.came && r.hangs.t > 0.12) { r.leave(); sound.playSleepNote(9, true); this.fling(host, r.row.gaps.indexOf(g), dir, PHYS.jumpV * HOP, false); return false; }
      if (p.ducking && r.hangs.t > 0.12 && under()) { r.drop(); sound.playSleepNote(0, true); p.vy = 120; p.grounded = false; return false; }
    }
    if (this.fly) { if (p.grounded || host.steer === -Math.sign(this.fly)) this.fly = 0; else p.vx = this.fly; }
    // (his claws hold at a bough's end: he does not run off it. A leap takes him over)
    if (!r.hangs && p.grounded) for (const e of this.row.ends ?? []) if (Math.abs(p.y - e.y) < 8 && (p.x - e.x) * e.dir > -16 && (p.x - e.x) * e.dir < 12) { p.x = e.x - 16 * e.dir; if (p.vx * e.dir > 0) p.vx = 0; }
    if (!r.hangs) { const k = r.into(p); if (k < 0) return false; r.take(k, p); this.fly = 0; this.came = host.steer ?? 0; sound.playSleepNote(-5, true); }
    const h = r.hangs!, g = r.row.gaps[h.gap], u = Math.min(1, h.t / BRIDGE.take), mid = (g.x0 + g.x1) / 2;
    p.x = h.from.x + (mid - h.from.x) * u; p.y = h.from.y + (g.y + 6 - h.from.y) * u; p.vx = 0; p.vy = 0; p.grounded = true;
    return true;
  }
  /** off he goes: straight into the next gap that way, on this floor or the one above, if there is one there; else as far as it carries him */
  private fling(host: PieceHost, from: number, dir: number, v: number, up: boolean) {
    const G = this.row.gaps, g = G[from], x = (q: Gap) => (q.x0 + q.x1) / 2, to = dir ? G.filter((q) => (x(q) - x(g)) * dir > 40 && (x(q) - x(g)) * dir < 360 && (up ? g.y - q.y > 60 && g.y - q.y < 200 : q.y === g.y)).sort((a, b) => Math.abs(x(a) - x(g)) - Math.abs(x(b) - x(g)))[0] : undefined;
    const high = (v * v) / (2 * PHYS.gravUp), t = to ? v / PHYS.gravUp + Math.sqrt((2 * Math.max(1, high - (g.y - to.y) + 10)) / PHYS.gravDown) : 0; this.fly = to ? (x(to) - x(g)) / t : 0; host.toss?.(v, to ? this.fly : dir * PHYS.maxRun);
  }
  step(dt: number, host: PieceHost) {
    const p = host.player;
    // (while they cross him he already sees where they go next)
    // (the whole width of the tree, and what is over him: that is where they go next)
    const t = this.row.tree, near = (this.row.ends ?? []).filter((e) => p.y - e.y < 190 && e.y - p.y < 60 && Math.abs(e.x - (t ? (t.x0 + t.x1) / 2 : 0)) < 420).map((e) => e.x + e.dir * 14); if (t) host.frame({ x0: Math.min(t.x0, p.x - 40, ...near), x1: Math.max(t.x1, p.x + 40, ...near), y0: p.y - 330, y1: p.y + 100 });
    const h = this.run.hangs; if (h && !t) { const g = this.row.gaps[h.gap], on = this.row.gaps.filter((q) => q !== g && Math.abs(q.y - g.y) < 20 && q.x0 > g.x0).sort((a, b) => a.x0 - b.x0)[0]; if (on) host.frame({ x0: g.x0 - 70, x1: on.x1 + 30, y0: g.y - 220, y1: g.y + 90 }); }
    if (this.sung >= 0) { const was = this.sung; this.sung += dt; BEAT.forEach((b, i) => { if (b >= was && b < this.sung) sound.playSleepNote(END[i]); }); }
    for (const e of this.run.step(dt, p)) {
      if (e.what === 'on') sound.playSleepNote(this.note(this.run.walkers[e.who!]));
      else if (e.what === 'bump') { this.bumps = e.n ? this.bumps + 1 : 0; sound.playSleepNote(BUMP[Math.min(3, this.bumps)]); }
      else if (e.what === 'home') { if (this.run.walkers[e.who!].den >= 0) sound.playSleepNote(SONG[(e.n! - 1) % SONG.length]); }
      else if (e.what === 'eighth') this.sung = 0;
      else if (e.what === 'falls') sound.playSleepNote(-12, true);
    }
  }
  /** its note over him: by its place in its bunch as they come, not by who it is, so that the line is right in any order. Three are the first line, four the second */
  private note(w: Walker): number {
    if (w.den < 0) return 0; const own = this.run.walkers.filter((m) => m.den === w.den && m !== w), before = own.filter((m) => m.how !== 'home' && m.rung === w.rung && (m.across >= w.rung || (m.how === 'walks' && this.run.over().includes(m) && ((m.x - w.x) * w.dir > 0 || (m.x === w.x && this.run.walkers.indexOf(m) < this.run.walkers.indexOf(w)))))).length;
    return own.length === 2 ? SONG[Math.min(2, before)] : SONG[3 + Math.min(3, before)];
  }
  respawn(host: PieceHost) { this.fly = 0; this.sung = -1; this.run = new Sleepwalk(this.row, host.easy); }
  ends(): boolean { return this.run.done && this.run.walkers.every((w) => w.how !== 'home' || w.t > (this.row.last ? 2.6 : 0.6)) && (this.sung < 0 || this.sung > BEAT[BEAT.length - 1] + 0.8); }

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
    if (layer === 'world') {
      for (const d of dens) { dot(c, d.x, d.y - 24, 30, '#3a3a42', 34); }
      // (their way up: pegs in the bark, as small as they are. No vine: he caught hold of it whenever he leapt by)
      for (const l of r.row.ladders ?? []) for (let y = l.y0 - 14; y > l.y1 + 4; y -= 16) dot(c, l.x + (Math.round((l.y0 - y) / 16) % 2 ? 6 : -6), y, 7, '#8a7358', 2.6);
      c.strokeStyle = '#6b5a48'; c.lineWidth = 9; c.beginPath(); c.arc(nest.x, nest.y - 26, 46, 0.15, Math.PI - 0.15); c.stroke();
      r.walkers.forEach((w, i) => { if (w.how === 'home' && w.den >= 0) this.head(c, nest.x - 30 + (i % 4) * 20, nest.y - 20 - Math.floor(i / 4) * 15, i, 0); });
      // (the last to bed is Dot: she lies on top of them all, and says it in her sleep)
      if (r.eighth?.how === 'home') { this.bird(c, nest.x, nest.y - 56, 1, 0, false); if (r.eighth.t > 0.5) { c.font = 'bold 21px sans-serif'; c.textAlign = 'center'; const say = 'I was counting them.', wide = c.measureText(say).width; c.fillStyle = '#fffdf4'; c.fillRect(nest.x - wide / 2 - 12, nest.y - 128, wide + 24, 34); c.fillStyle = INK; c.fillText(say, nest.x, nest.y - 104); } }
      return;
    }
    r.walkers.forEach((w, i) => { if (w.den < 0) { if (w.how !== 'home') this.bird(c, w.x, w.y, w.dir, w.way, true); } else if (w.how !== 'home' && (w.how !== 'in' || (r.row.dens[w.den].waits && w.t >= 0))) this.little(c, w, i, host.t); });
    // (asleep on their pegs: a z, which grows; and the moment it is their turn, none)
    r.walkers.forEach((w) => { if (!w.nap || w.next || r.walkers.some((m) => m.den === w.den && m.how === 'climbs' && m.y < w.y)) return; const u = (host.t * 0.7) % 1; c.fillStyle = INK; c.globalAlpha = 1 - u; c.font = `bold ${Math.round(13 + u * 9)}px sans-serif`; c.textAlign = 'center'; c.fillText('z', w.x + 16 + u * 10, w.y - 40 - u * 22); c.globalAlpha = 1; });
  }
  private head(c: G, x: number, y: number, i: number, dir: number) {
    dot(c, x, y, 10.5, TINT[i % TINT.length]); c.strokeStyle = INK; c.lineWidth = 1.6;
    for (const k of [-4, 4]) { c.beginPath(); c.arc(x + k + dir * 2, y, 2.6, 0.2, Math.PI - 0.2); c.stroke(); }
  }
  /** Dot, on foot, her eyes shut */
  private bird(c: G, x: number, y: number, dir: number, way: number, legs: boolean) {
    const s = Math.sin(way / 5); c.save(); c.lineCap = 'round'; if (legs) { c.strokeStyle = '#5c5c66'; c.lineWidth = 2.6; for (const k of [1, -1]) { c.beginPath(); c.moveTo(x + k * 3, y - 9); c.lineTo(x + k * 3 + s * k * 5, y); c.stroke(); } }
    const b = y - Math.abs(s) * 2; dot(c, x - dir * 3, b - 15, 11, '#2f9e6b', 9); dot(c, x + dir * 6, b - 25, 8.5, '#38b87c'); dot(c, x + dir * 1, b - 13, 6, '#f4efe0', 5);
    c.strokeStyle = INK; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x + dir * 14, b - 25); c.lineTo(x + dir * 28, b - 23); c.stroke(); c.lineWidth = 1.7; c.beginPath(); c.arc(x + dir * 8, b - 27, 2.8, 0.2, Math.PI - 0.2); c.stroke();
    c.strokeStyle = '#1f7a50'; c.lineWidth = 5; c.beginPath(); c.moveTo(x - dir * 12, b - 15); c.lineTo(x - dir * 22, b - 10); c.stroke(); c.restore();
  }
  private little(c: G, w: Walker, i: number, t: number) {
    const s = w.teeters ? 1 : Math.sin(w.way / 5.5 + i), up = Math.abs(s) * 2.5, x = w.x, y = w.y - up;
    c.save(); c.translate(x, w.y); c.scale(BIG, BIG); c.translate(-x, -w.y); if (w.how === 'floats' && w.t < WALK.rest) { const q = Math.exp(-w.t * 7) * Math.cos(w.t * 22) * 0.3; c.translate(x, w.y); c.scale(1 + q, 1 - q); c.translate(-x, -w.y); } if (w.turn > 0) { const u = w.turn / WALK.turn, q = 1 - 0.42 * Math.sin(Math.PI * u); c.translate(x + w.dir * 8, w.y); c.scale(q, 2 - q > 1.25 ? 1.25 : 2 - q); c.translate(-x - w.dir * 8, -w.y); } if (w.teeters) { c.translate(x, w.y); c.rotate(Math.sin(t * 15) * 0.14 + w.dir * 0.12); c.translate(-x, -w.y); } c.lineCap = 'round';
    c.strokeStyle = '#5c5c66'; c.lineWidth = 4; for (const k of [1, -1]) { c.beginPath(); c.moveTo(x + k * 4, y - 8); c.lineTo(x + k * 4 + s * k * 5, w.y - (s * k > 0 ? 3 : 0)); c.stroke(); }
    dot(c, x, y - 12, 9.5, TINT[i % TINT.length], 9); c.strokeStyle = TINT[i % TINT.length]; c.lineWidth = 5; c.beginPath(); c.moveTo(x + w.dir * 4, y - 15); c.lineTo(x + w.dir * 16, y - 16 + s); c.stroke();
    this.head(c, x + w.dir * 2, y - 25, i, w.dir);
    if (w.how === 'floats' || w.how === 'joins') { c.fillStyle = '#6fae54'; c.beginPath(); c.ellipse(x, w.y + 3, 24, 7, 0, 0, 7); c.fill(); c.strokeStyle = '#4c8239'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 21, w.y + 3); c.lineTo(x + 24, w.y + 2); c.stroke(); }
    if (w.how === 'floats' || w.how === 'joins') for (let k = 0; k < 6; k++) { const a = t * 3 + k * 1.05; dot(c, x + Math.cos(a) * 21, y - 16 + Math.sin(a * 1.3) * 18, 2.6, '#f6d860'); }
    c.restore();
  }
}
export const SLEEPWALK_PIECE: PieceKind = { id: 'sleepwalk', start: (stage, host) => (stage.sleepwalk ? new SleepwalkPiece(stage.sleepwalk, host.easy) : null) };
