/**
 * pieces/homeFlowersPiece — HOME BY THE FLOWERS HE DID NOT PICK running on a stage (homeFlowers.ts; direct/lay.ts Beat.homeFlowers; DIRECT-68). Gray: a stalk and a round head, a jar, dots of
 * light, and its own dark over it all. Every landing on the way keeps a rim of light in that dark, always: no leap is ever blind.
 */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import { sound } from '../audio.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import { backTo, breathOf, dirOf, headOf, HOME, type HomeEvent, type HomeRow, type HomeRun, lose, newHome, nextLight, stepHome } from '../homeFlowers.ts';

type G = CanvasRenderingContext2D;
const TAU = Math.PI * 2;
export class HomeFlowersPiece implements StagePiece {
  readonly kind = 'homeFlowers';
  readonly layers: readonly PieceLayer[] = ['world', 'front'];
  readonly rows: readonly HomeRow[];
  readonly runs: HomeRun[];
  /** what happened and when: the hands' and the page's log */
  readonly log: Array<{ t: number; what: HomeEvent | 'fell'; i: number; x: number }> = [];
  private at = 0;
  private flash = 0;
  private after = 0;
  private readonly easy: boolean;
  private cover: HTMLCanvasElement | null = null;
  /** the light that comes down out of its bed to a flower he took: where to, and since when (s) */
  private down: { x: number; y: number; t: number } | null = null;
  constructor(private readonly stage: GeneratedStage, host: PieceHost) { this.rows = stage.homeFlowers!; this.runs = this.rows.map((r) => newHome(r)); this.easy = host.easy; }
  get row(): HomeRow { return this.rows[this.at]; }
  get run(): HomeRun { return this.runs[this.at]; }

  step(dt: number, host: PieceHost) {
    const p = host.player, r = this.row, s = this.run;
    this.flash = Math.max(0, this.flash - dt * 2.5);
if (this.down && (this.down.t += dt) > 1) this.down = null;
    // (a fall costs a try and no more: back beside the last light)
    if (s.phase !== 'done' && p.y > Math.max(...r.flowers.map((q) => q.floor), r.door.floor, r.bed.floor) + 300) { this.note('fell', s.last, p.x); lose(r, s, this.easy, false, () => {}); s.shutT = NaN; this.putBack(host); return; }
    stepHome(r, s, dt, p, this.easy, (e, i) => {
      this.note(e, i, p.x);
      if (e === 'wakes') { this.flash = 1; sound.playFlowerPickup(3); } else if (e === 'nods') sound.playPot(s.awake); else if (e === 'last') sound.playWhoosh();
      else if (e === 'bed') sound.playWindChime(); else if (e === 'lit' && i >= 0 && s.phase === 'home') sound.playPot(5); else if (e === 'dark') sound.playWhoosh(); else if (e === 'home') sound.playExitChime();
      else if (e === 'spark') sound.playFlowerPickup(1); else if (e === 'bumps') { sound.playLogKnock(this.easy); host.shake(0.12); }
      if (e === 'heals') this.down = { ...{ x: r.flowers[i].x, y: headOf(r.flowers[i]).floor }, t: 0 };
      if (e === 'shut') this.putBack(host);
    });
    // (he ran into somebody: held where he is, a hand's breadth back)
    if (s.held > 0) { p.vx = 0; if (s.over >= 0) { const q = r.asleep![s.over], side = Math.sign(p.x - q.x) || 1; p.x = q.x + side * (HOME.back_.w / 2 + 17); } if (s.held <= dt) s.held = 0; }
    if (s.phase === 'done') {
      if (this.at + 1 < this.rows.length) this.at++;
      else { if (!this.after) { const far = r.flowers.at(-1)!; host.travel?.({ path: [[far.x, far.floor - 60]], go: 2.6, hold: 0.3, back: 0.9, runs: true }); } this.after += dt; }
    }
  }
  private note(what: HomeEvent | 'fell', i: number, x: number) { this.log.push({ t: this.run.t, what, i, x }); }
  private putBack(host: PieceHost) { const b = backTo(this.row, this.run); host.setBack(b.x, b.floor); }
  respawn() { this.runs[this.at] = newHome(this.row); }
  /** home, and a breath to look back at who is still awake */
  ends(): boolean { return this.runs.at(-1)!.phase === 'done' && this.after > 1.2; }

  draw(ctx: G, layer: PieceLayer, host: PieceHost) {
    if (layer === 'world') { this.drawRoad(ctx, host); return; }
    this.drawDark(ctx, host);
  }
  private drawRoad(ctx: G, host: PieceHost) {
    this.rows.forEach((r, k) => {
      const s = this.runs[k];
      const bye = s.phase === 'done' && k === this.rows.length - 1 ? this.lookAt(host) : NaN;
      for (const q of r.asleep ?? []) this.sleeper(ctx, q, host.t, s.over >= 0 && r.asleep![s.over] === q);
      r.flowers.forEach((p, i) => this.flower(ctx, p, s.taken[i], Number.isNaN(bye) ? s.bows[i] : Math.max(0, 1 - Math.abs(bye - p.x) / 200), host.t + i, s.phase === 'home' ? Math.sign(host.player.x - p.x) || 1 : 1));
      this.tree(ctx, r, s, host.t);
      ctx.fillStyle = '#3a3a42'; ctx.fillRect(r.door.x - 40, r.door.floor - 126, 80, 126);
      ctx.fillStyle = '#ffe9a8'; ctx.fillRect(r.door.x - 28, r.door.floor - 112, 56, 112);
    });
  }
  /** the look back over the road: the middle of the picture */
  private lookAt(host: PieceHost): number { return host.view.x + host.view.w / 2; }
  /** somebody asleep on the road: a round back that breathes */
  private sleeper(ctx: G, p: { x: number; floor: number }, t: number, bumped: boolean) {
    const { w, h } = HOME.back_, b = Math.sin(t * 1.6 + p.x) * 2 + (bumped ? 6 : 0);
    ctx.fillStyle = '#6b6472'; ctx.beginPath(); ctx.ellipse(p.x, p.floor, w / 2, h + b, 0, Math.PI, TAU); ctx.fill();
    ctx.fillStyle = '#857d8e'; ctx.beginPath(); ctx.ellipse(p.x - w * 0.34, p.floor - 8, 11, 9, 0, 0, TAU); ctx.fill();
  }
  private flower(ctx: G, p: { x: number; floor: number }, taken: boolean, bow: number, t: number, side: number) {
    // (it grows beside the road and hangs its head over it)
    const h = headOf(p), sway = Math.sin(t * 1.3) * 3, hx = h.x + sway + side * bow * 26, hy = h.floor + (taken ? 26 : 0) + bow * 40;
    ctx.strokeStyle = taken ? '#4b4b55' : '#8fa07a'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(p.x + 30, p.floor); ctx.bezierCurveTo(p.x + 44, p.floor - 110, p.x + 40, h.floor - 62, hx, hy - 16); ctx.stroke();
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(taken ? 0.5 : side * bow * 0.5);
    ctx.fillStyle = taken ? '#44444e' : '#ffd873';
    if (taken) { ctx.beginPath(); ctx.ellipse(0, 0, 9, 17, 0, 0, TAU); ctx.fill(); } else for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU; ctx.beginPath(); ctx.ellipse(Math.cos(a) * 13, Math.sin(a) * 13, 11, 8, a, 0, TAU); ctx.fill(); }
    if (!taken) { ctx.fillStyle = '#fffbe8'; ctx.beginPath(); ctx.arc(0, 0, 9, 0, TAU); ctx.fill(); }
    ctx.restore();
  }
  private tree(ctx: G, r: HomeRow, s: HomeRun, t: number) {
    const { x, floor } = r.bed;
    ctx.fillStyle = '#4d4d57'; ctx.fillRect(x + 60, floor - 330, 40, 330);
    ctx.beginPath(); ctx.arc(x + 80, floor - 350, 120, 0, TAU); ctx.fill();
    const up = s.phase === 'home' || s.phase === 'done' ? 1 : s.phase === 'bed' ? s.bedT / HOME.bed : 0;
    if (up > 0) for (let k = 0; k < HOME.lights - s.healed.length; k++) {
      const u = Math.max(0, Math.min(1, up * 1.7 - k * 0.1)), e = u * u * (3 - 2 * u), a = (k / HOME.lights) * TAU, tx = x + 80 + Math.cos(a) * 66, ty = floor - 350 + Math.sin(a) * 60;
      this.dot(ctx, x + (tx - x) * e + Math.sin(u * 9 + k) * 18 * (1 - e), floor - 50 + (ty - floor + 50) * e, 5 + Math.sin(t * 2 + k), 1);
    }
  }
  private dot(ctx: G, x: number, y: number, r: number, a: number) {
    ctx.globalAlpha = a * 0.3; ctx.fillStyle = '#ffd873'; ctx.beginPath(); ctx.arc(x, y, r * 2.4, 0, TAU); ctx.fill();
    ctx.globalAlpha = a; ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
  }
  /** how far his own light reaches now (px) */
  ring(): number {
    const s = this.run, shut = Number.isNaN(s.shutT) ? 0 : s.shutT / HOME.shuts;
    if (s.phase === 'before' || s.phase === 'done') return 330;
    if (s.phase === 'bed') return 330 - 150 * (s.bedT / HOME.bed);
    if (s.phase === 'out') return (s.awake > 0 ? 100 + 32 * (s.awake - Math.min(1, s.nod / 0.7) * 0.4) + this.flash * 40 : 44 + 56 * s.breath) * (1 - shut * 0.7);
    return (40 + (s.spark ? 135 : 110) * s.breath) * (1 - shut * 0.8);
  }
  private drawDark(ctx: G, host: PieceHost) {
    const v = host.view, p = host.player, r = this.row, s = this.run, W = Math.ceil(v.w) + 4, H = Math.ceil(v.h) + 4, x0 = v.x - 2, y0 = v.y - 2;
    if (typeof document === 'undefined') return;
    const c = (this.cover ??= document.createElement('canvas'));
    if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
    const g = c.getContext('2d');
    if (!g) return;
    const night = s.phase === 'before' ? 0.55 : s.phase === 'done' ? 0.5 : 0.9 + (Number.isNaN(s.shutT) ? 0 : 0.1 * (s.shutT / HOME.shuts));
    g.globalCompositeOperation = 'copy'; g.fillStyle = `rgba(10, 12, 30, ${night})`; g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = 'destination-out';
    const hole = (x: number, y: number, rad: number, a: number) => {
      if (x + rad < x0 || x - rad > x0 + W || y + rad < y0 || y - rad > y0 + H || rad <= 0) return;
      const q = g.createRadialGradient(x - x0, y - y0, rad * 0.35, x - x0, y - y0, rad);
      q.addColorStop(0, `rgba(0,0,0,${a})`); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(x - x0 - rad, y - y0 - rad, rad * 2, rad * 2);
    };
    hole(p.x, p.y - 36, this.ring(), 1);
    this.rows.forEach((row, k) => {
      const q = this.runs[k];
      row.flowers.forEach((f, i) => { if (!q.taken[i]) { hole(f.x, f.floor - 60, HOME.pool + 40, 0.92); } });
      hole(row.door.x, row.door.floor - 60, HOME.pool + 40, 0.95);
      if (q.phase === 'home' || q.phase === 'bed' || q.phase === 'done') hole(row.bed.x + 40, row.bed.floor - 160, 330, 0.95); else hole(row.bed.x + 80, row.bed.floor - 340, 150, 0.45);
    });
    ctx.drawImage(c, x0, y0);
    // EVERY LANDING KEEPS A RIM OF LIGHT: the top edge of the ground, and its ends brighter, whatever the dark does
    for (const q of host.platforms) {
      if (q.broken || q.type !== 'solid' || q.x > x0 + W || q.x + q.width < x0) continue;
      ctx.fillStyle = 'rgba(150, 165, 220, 0.30)'; ctx.fillRect(q.x, q.y, q.width, 3);
      ctx.fillStyle = 'rgba(190, 205, 255, 0.75)'; ctx.fillRect(q.x, q.y, 26, 4); ctx.fillRect(q.x + q.width - 26, q.y, 26, 4);
    }
    // the jar on his arm, its lights counted: awake they float, asleep they lie on its floor
    const jx = p.x + (p.facing || 1) * 24, jy = p.y - 34;
    if (s.phase !== 'before' || this.at > 0) {
      ctx.strokeStyle = 'rgba(220, 230, 255, 0.85)'; ctx.lineWidth = 2; ctx.strokeRect(jx - 13, jy - 17, 26, 32); ctx.fillStyle = 'rgba(200, 215, 255, 0.16)'; ctx.fillRect(jx - 13, jy - 17, 26, 32);
      if (s.phase === 'out') for (let k = 0; k < HOME.lights; k++) { if (k < s.awake) this.dot(ctx, jx + Math.sin(host.t * 2.3 + k * 1.9) * 9, jy - 5 + Math.cos(host.t * 1.9 + k * 2.6) * 8, 2.4, 1); else { ctx.fillStyle = '#6d6a5a'; ctx.beginPath(); ctx.arc(jx - 9 + (k % 7) * 3, jy + 12, 2, 0, TAU); ctx.fill(); } }
    }
    if (s.spark) this.dot(ctx, p.x + Math.cos(host.t * 2.2) * 34, p.y - 64 + Math.sin(host.t * 3.1) * 14, 3.6, 1);
    if (this.down) { const u = this.down.t, e = u * u * (3 - 2 * u), fx = r.bed.x + 80, fy = r.bed.floor - 350; this.dot(ctx, fx + (this.down.x - fx) * e, fy + (this.down.y - fy) * e - Math.sin(u * Math.PI) * 60, 5, 1); }
    // (and who sleeps there keeps his own thin line)
    ctx.strokeStyle = 'rgba(170, 180, 230, 0.6)'; ctx.lineWidth = 2;
    for (const q of r.asleep ?? []) if (q.x > x0 - 40 && q.x < x0 + W + 40) { ctx.beginPath(); ctx.ellipse(q.x, q.floor, HOME.back_.w / 2, HOME.back_.h, 0, Math.PI, TAU); ctx.stroke(); }
    // the next light, out of the picture: a warm breath on that edge, stronger as it comes nearer
    const n = nextLight(r, s, p.x);
    if (n && s.phase !== 'before' && s.phase !== 'bed' && s.phase !== 'done') {
      const right = n.x > x0 + W, left = n.x < x0;
      if (right || left) {
        const far = right ? n.x - (x0 + W) : x0 - n.x, k = Math.max(0, 1 - far / HOME.gleam), ex = right ? x0 + W : x0, ey = Math.max(y0 + 120, Math.min(y0 + H - 120, n.floor - 90)), q = ctx.createRadialGradient(ex, ey, 4, ex, ey, 90);
        q.addColorStop(0, `rgba(255, 216, 115, ${0.75 * k})`); q.addColorStop(1, 'rgba(255, 216, 115, 0)'); ctx.fillStyle = q; ctx.fillRect(ex - 90, ey - 90, 180, 180);
      }
    }
  }
}
export const HOME_FLOWERS_PIECE: PieceKind = { id: 'homeFlowers', start: (stage, host) => (stage.homeFlowers?.length ? new HomeFlowersPiece(stage, host) : null) };
