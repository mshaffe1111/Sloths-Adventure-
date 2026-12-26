/**
 * pieces/ferryPiece — THE FERRY (ferry.ts has the rule; direct/lay.ts Beat.ferry lays it; 2-10 in gray, round one; DIRECT-64): the back he runs on is ONE floor, put at every step where the back is
 * under him; his feet slip on it as the rule says; the bite and the tail's push throw him. Drawn in gray: a crocodile of plain shapes, whole and turned about his middle, his tail up the bank.
 */
import type { PieceHost, PieceHurt, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { Platform } from '../types.ts';
import { Ferry, FERRY, type FerryEvent, type FerryRow } from '../ferry.ts';
import { sound } from '../audio.ts';

export interface FerryLaid { row: FerryRow; /** the floor's id */ id: number }
type C = CanvasRenderingContext2D;
export class FerryPiece implements StagePiece {
  readonly kind = 'ferry'; readonly layers: readonly PieceLayer[] = ['world', 'front']; readonly neverOnEasy = true as const; readonly helps = true as const;
  readonly f: Ferry; readonly log: Array<{ t: number; what: FerryEvent | 'splash'; s: number; a: number }> = [];
  private hurt: PieceHurt | null = null; private toss: { in: number; up: number; vx: number } | null = null; /** thrown, he flies where he was thrown: a thumb held towards the teeth flew him straight back into them */ private flies: { vx: number; t: number } | null = null; private push = 0; private was = NaN; /** how far the tail stands up, 0 to 1 */ private stood = 0; private inside = false; private over = false; private shown = false; private shake = 0;
  constructor(readonly laid: FerryLaid, easy: boolean) { this.f = new Ferry(laid.row, easy); }
  private floor(host: PieceHost): Platform { return host.platforms.find((q) => q.id === this.laid.id)!; }
  step(dt: number, host: PieceHost): void {
    const f = this.f, R = f.row, p = host.player, fl = this.floor(host), on = host.standingOnId === fl.id && p.grounded, before = f.surface(p.x), lands = on && Number.isFinite(this.was) ? this.was : 0; this.was = on ? NaN : Math.max(0, p.vy);
    for (const e of f.step(dt, { x: p.x, on, lands })) this.does(e, host);
    if (on && f.slip) p.x += f.slip * dt;
    // (his tail stands up: who is on the back stays on it)
    this.stood += ((f.stands ? 1 : 0) - this.stood) * Math.min(1, dt * 9); const edge = R.x + FERRY.rest; if (!f.stands) this.inside = false; else if (p.x >= edge) this.inside = true; else if (this.inside) { p.x = edge; if (p.vx < 0) p.vx = 0; }
    // (one floor, as high as the back is where he will be; whoever was over it and is now under it stands on it: the back came up to him)
    const y = f.surface(p.x + p.vx * dt); fl.y = y; if (on && !this.toss) p.y = y; else if (!p.grounded && p.y <= before + 3 && p.y > y - 1 && p.vy >= 0) p.y = y - 1;
    if (this.toss && (this.toss.in -= dt) <= 0) { host.toss?.(this.toss.up, this.toss.vx); p.facing = this.toss.vx < 0 ? -1 : 1; this.flies = { vx: this.toss.vx, t: 0 }; this.toss = null; }
    else if (this.flies) { if ((this.flies.t += dt) > 1.2 || (this.flies.t > 0.1 && p.grounded)) this.flies = null; else p.vx = this.flies.vx; }
    this.push = Math.max(0, this.push - dt * 1.6); this.shake = Math.max(0, this.shake - dt * 3);
    // (past the jaws there is only water: back on the bank)
    if (!on && p.y > Math.max(R.water, y) + 46 && p.x > R.x + FERRY.bank) { sound.playSplash(); this.say('splash', host); if (!f.easy) this.hurt = { amount: 1, fromX: p.x, hold: true }; host.setBack(R.x + FERRY.bank - 60, R.bank, 'loss'); }
    // THE TEETH ARE ALWAYS IN THE PICTURE: from him to the jaws' tip
    if (p.x > R.x + FERRY.bank - 330) host.frame({ x0: Math.min(p.x - 40, R.x + FERRY.root - 20), x1: R.x + FERRY.tip, y0: R.y - 190, y1: R.water + 50, wide: 1.55, rate: 2.6 });
    // (upright his teeth are out of the picture from the bank: once, the picture goes over to them and comes back; any press ends it)
    const v = host.view; if (!this.shown && f.mode === 'bank' && f.time > 0.9) { this.shown = true; if (v.x + v.w < R.x + FERRY.tip - 40) host.travel?.({ path: [[R.x + FERRY.neck - 40, v.y + v.h / 2]], go: 0.8, hold: 1, back: 0.6, runs: true }); }
  }
  private say(what: FerryEvent | 'splash', host: PieceHost) { this.log.push({ t: +host.t.toFixed(2), what, s: Math.round(this.f.s(host.player.x)), a: Math.round((this.f.angle * 180) / Math.PI) }); }
  private does(e: FerryEvent, host: PieceHost) {
    const f = this.f, s = f.s(host.player.x); this.say(e, host);
    /** a throw that lands him at `to` */ const fling = (to: number, up: number, wait = 0) => { const air = up / 1900 + Math.sqrt((up * up) / 1900 / 2500); this.toss = { in: wait, up, vx: (to - s) / air }; };
    if (e === 'snaps' || e === 'clack') { sound.playLogKnock(false); this.shake = 1; } if (e === 'tell') sound.playBossTell(2); if (e === 'tip') sound.playWhoosh();
    if (e === 'bite') { sound.playLogKnock(false); if (!f.easy) this.hurt = { amount: 1, fromX: f.row.x + FERRY.tip, hold: true }; fling(-190, 700, 0.2); host.shake(0.25); }
    if (e === 'nod') { sound.playBounce(); fling(-70, 480); } if (e === 'shove') { sound.playWhoosh(); this.push = 1; fling(30, 420); } if (e === 'won') host.shake(0.2); if (e === 'done') this.over = true;
  }
  hurts(): PieceHurt | null { const h = this.hurt; this.hurt = null; return h; }
  respawn(): void { this.hurt = null; this.toss = this.flies = null; }
  ends(): boolean { return this.over; }
  guideDangers(out: Array<{ x0: number; y0: number; x1: number; y1: number }>): void { const R = this.f.row; if (this.f.mode === 'tell' || this.f.mode === 'tip') out.push({ x0: R.x + 180, y0: R.y - 160, x1: R.x + FERRY.tip, y1: R.y + 160 }); }
  draw(c: C, layer: PieceLayer, host: PieceHost): void {
    const f = this.f, R = f.row, F = FERRY, t = host.t;
    if (layer === 'front') { // the water before him
      const v = host.view, x0 = Math.max(v.x, R.x + F.bank); c.save(); c.globalAlpha = 0.72; c.fillStyle = '#7d8790'; c.beginPath(); c.moveTo(x0, v.y + v.h); for (let x = x0; x <= v.x + v.w + 12; x += 12) c.lineTo(x, R.water + 4 * Math.sin(x * 0.03 + t * 1.6) + 10 * f.turn * Math.sin(x * 0.05 - t * 5) * Math.max(0, 1 - Math.abs(x - R.x) / 600)); c.lineTo(v.x + v.w, v.y + v.h); c.closePath(); c.fill();
      c.globalAlpha = 0.5; c.strokeStyle = '#e8ecef'; c.lineWidth = 3; c.beginPath(); for (let x = x0; x <= v.x + v.w + 12; x += 12) { const y = R.water + 4 * Math.sin(x * 0.03 + t * 1.6); if (x === x0) c.moveTo(x, y); else c.lineTo(x, y); } c.stroke(); c.restore(); return;
    }
    const body = '#8b9186', dark = '#5d6359', belly = '#b9bdb1', a = f.angle, up = f.mode === 'tell' ? 1 : f.mode === 'tip' ? 0.7 : 0;
    // the tail: it lies on the bank, and curls up behind whoever waits on it
    c.save(); c.fillStyle = body; c.strokeStyle = dark; c.lineWidth = 3; c.lineJoin = 'round'; c.beginPath(); const T0 = R.x + F.bank - 70, T1 = R.x + F.root + 20, lift = (x: number) => { const k = Math.max(0, Math.min(1, (R.x + F.root + 6 - x) / 95)), end = Math.max(0, Math.min(1, (x - R.x - F.bank + 40) / 60)); return (74 * this.stood + 30 * Math.sin(Math.PI * Math.min(1, this.push))) * Math.sin(Math.PI * Math.pow(k, 0.55)) * end; };
    for (let x = T0; x <= T1; x += 14) c.lineTo(x, f.surface(x) - lift(x)); for (let x = T1; x >= T0; x -= 14) { const k = (x - T0) / (T1 - T0); c.lineTo(x, f.surface(x) - lift(x) + 4 + 62 * k * k); } c.closePath(); c.fill(); c.stroke(); c.restore();
    c.save(); c.translate(R.x, R.y); c.rotate(a); c.lineJoin = 'round'; c.lineWidth = 3; c.strokeStyle = dark;
    // legs, the body, its plates (their tops are where he stands)
    for (const [x, k] of [[-170, 0], [130, 2]] as const) { c.fillStyle = dark; c.beginPath(); c.ellipse(x, 84, 34, 22, 0.35 * Math.sin(t * 2 + k), 0, 7); c.fill(); }
    c.fillStyle = body; c.beginPath(); c.moveTo(F.root - 6, 0); c.lineTo(F.neck + 14, 0); c.quadraticCurveTo(F.neck + 40, 50, F.neck - 10, 86); c.quadraticCurveTo(0, 124, F.root + 20, 74); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = belly; c.beginPath(); c.moveTo(F.root + 40, 76); c.quadraticCurveTo(0, 122, F.neck - 16, 84); c.quadraticCurveTo(0, 92, F.root + 40, 76); c.fill();
    c.fillStyle = dark; for (let x = F.root + 14; x < F.neck - 10; x += 34) { c.beginPath(); c.moveTo(x, 1); c.lineTo(x + 13, 13); c.lineTo(x + 26, 1); c.closePath(); c.fill(); }
    // the head: it rears a little and looks back, the jaws open UP to him
    c.translate(F.neck + 4, 26); c.rotate(-0.16 * up - (f.mode === 'air' ? 0.12 + 0.05 * Math.sin(t * 30) * this.shake : 0) + (f.mode === 'done' ? 0.1 : 0)); const j = f.jaws, L = F.tip - F.neck - 6;
    const tooth = (x: number, y: number, d: number) => { c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(x - 7, y); c.lineTo(x, y + d); c.lineTo(x + 7, y); c.closePath(); c.fill(); c.lineWidth = 1.5; c.stroke(); c.lineWidth = 3; };
    if (j > 0.03) { c.fillStyle = '#3a2f33'; c.beginPath(); c.moveTo(0, 18); c.lineTo(L, 18); c.lineTo(L * Math.cos(j * 1.05), -L * Math.sin(j * 1.05)); c.closePath(); c.fill(); }
    c.fillStyle = body; c.beginPath(); c.moveTo(-16, 10); c.lineTo(L - 8, 14); c.quadraticCurveTo(L + 8, 26, L - 14, 38); c.quadraticCurveTo(L * 0.4, 58, -20, 52); c.closePath(); c.fill(); c.stroke(); for (let x = 22; x < L - 14; x += 19) tooth(x, 13, -15);
    c.save(); c.rotate(-j * 1.05); c.fillStyle = body; c.beginPath(); c.moveTo(-22, 14); c.quadraticCurveTo(-24, -30, 14, -34); c.quadraticCurveTo(L * 0.5, -14, L - 12, -16); c.quadraticCurveTo(L + 10, -8, L - 2, 10); c.lineTo(0, 14); c.closePath(); c.fill(); c.stroke(); for (let x = 32; x < L - 6; x += 19) tooth(x, 10, 15);
    // the eye: it rolls back to him before a tip; wide when the teeth met nothing; shut at the end
    const back = f.mode === 'tell' || f.mode === 'tip' ? -1 : f.mode === 'air' ? 0 : Math.sign(host.player.x - (R.x + F.neck)) * 0.6, big = f.mode === 'air' ? 1.35 : 1; c.fillStyle = '#ffffff'; c.beginPath(); c.arc(8, -34, 15 * big, 0, 7); c.fill(); c.stroke();
    if (f.mode === 'done' && f.t > 0.5) { c.fillStyle = body; c.beginPath(); c.arc(8, -34, 15, 0, 7); c.fill(); c.beginPath(); c.arc(8, -36, 11, 0.4, 2.7); c.stroke(); } else { c.fillStyle = '#26262b'; c.beginPath(); c.arc(8 + 8 * back, -34 - (back < 0 ? 3 : 0), f.mode === 'air' ? 4.5 : 6.5, 0, 7); c.fill(); }
    // his crown, always crooked
    c.translate(-14, -44); c.rotate(-0.28 + 0.5 * f.turn); c.fillStyle = '#d9d2b0'; c.beginPath(); c.moveTo(-20, 0); c.lineTo(-24, -24); c.lineTo(-10, -12); c.lineTo(0, -28); c.lineTo(10, -12); c.lineTo(24, -24); c.lineTo(20, 0); c.closePath(); c.fill(); c.stroke(); c.restore();
    c.restore();
  }
}
export const FERRY_PIECE: PieceKind = { id: 'ferry', start: (stage, host) => (stage.ferry ? new FerryPiece(stage.ferry, host.easy) : null) };
