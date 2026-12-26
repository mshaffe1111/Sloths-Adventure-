/**
 * pieces/thornHedgePiece — THE HEDGE ROUND THORNBARK running (S-1, round one, a gray toy; thornHedge.ts has the rule; W8-PITCH-2). Near the hedge a tap is a bite, nowhere else. What is bitten lets
 * him in; the red of the eyes falls through his hole on just the place the arm will take. A life lost puts back nothing: the holes stay. The first arm costs no heart, on Easy none does.
 * NAMED STAND-INS, code-drawn: the hedge, Thornbark, his arm, the old roots. It names no stage.
 */
import { sound } from '../audio.ts';
import { drawHeroSprite } from '../heroSprite.ts';
import { HEDGE_ROW, hedgePlays, SITS, WALL } from '../direct/thornHedgeHarness.ts';
import type { PieceHost, PieceHurt, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import { HEDGE, ThornHedge, type Arm } from '../thornHedge.ts';
import { crunch } from '../thornHedgeSound.ts';
import type { Platform } from '../types.ts';

const C = { leaf: '#5f7d58', dark: '#3f5740', rim: '#2c3b30', thorn: '#2f3a31', wound: '#c9d6a8', bark: '#7b6652', bark2: '#5f4e40', ring: '#a48a6d', body: '#565a63', body2: '#6b7079', face: '#8b909a', ink: '#33363d', red: '#ff4a32', claw: '#e6e0d0' };
const HALF = 22, HIGH = 48;
/** leaves that are tired of him: from their green towards straw */
const mix = (a: string, b: string, k: number) => `#${[1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('')}`;
const some = (n: number) => { const q = Math.sin(n * 91.7) * 43758.5; return q - Math.floor(q); };
interface Bit { x: number; y: number; vx: number; vy: number; t: number; r: number; w: number }

export class ThornHedgePiece implements StagePiece {
  readonly kind = 'thornHedge';
  readonly layers: readonly PieceLayer[] = ['world', 'front'];
  readonly it: ThornHedge;
  /** what was done and what came of it, for whoever plays it by hand */
  readonly log: Array<{ t: number; what: string }> = [];
  private bits: Bit[] = [];
  /** since his last bite (s); since he was struck (s); the hedge shaking (0..1), and where */
  private bit = 9;
  /** since a bite the thorns did not let him take (s) */
  private no = 9;
  private hit = 9;
  private shook = 0;
  private at = { x: 0, y: 0 };
  private near = false;
  /** how deep each row is seen to be: bitten at once, closing in a moment */
  private readonly shown: number[];
  /** s since round two began */
  private second = 9;
  /** a bite was begun as the finger came down; it is not yet sure that it is no flick */
  private early = false;
  private struck = -1;
  private knock = 9;
  /** the tops of what still stands under a hole: [the platform, its row, how deep it lies] */
  private readonly tops: Array<readonly [Platform, number, number]>;
  constructor(host: PieceHost) {
    const R = HEDGE_ROW; const w = hedgePlays.way; this.it = new ThornHedge(R, host.easy, w === 'two' ? 2 : 1, w === 'both'); this.shown = this.it.depth.map(() => 0); if (w === 'two') this.second = 0;
    this.tops = host.platforms.filter((q) => q.art === 'kit' && q.x >= R.x - 1 && q.x < R.x + R.deep * R.bite[0] && q.y < R.floor - 1).map((q) => [q as Platform, Math.round((R.floor - q.y) / R.bite[1]), Math.round((q.x - R.x) / R.bite[0])] as const);
    this.floors();
  }
  /** a bite's top holds him only where the thing itself still stands and the one over it is gone */
  private floors() { const d = this.it.depth; for (const [q, r, c] of this.tops) q.broken = !(d[r] > c && d[r - 1] <= c); }
  private note(host: PieceHost, what: string) { this.log.push({ t: +host.t.toFixed(2), what }); }

  get takesTap(): ((want: 'punch' | 'kick' | 'mega') => void) | undefined { return this.near || this.bit < 0.2 ? this.tap : undefined; }
  private asked = 0;
  private readonly tap = () => { if (!this.early) this.asked = HEDGE.chews + 0.1; this.early = false; };
  tapBegins() { if (this.near) { this.asked = HEDGE.chews + 0.1; this.early = true; } }
  tapUndone() { if (!this.early) return; this.early = false; this.asked = 0; if (this.it.unbite()) { this.bits = []; this.bit = 9; this.log.pop(); this.floors(); } }
  /** his last heart: the holes stay (S-1 alone) */
  respawn() { this.it.life(); this.asked = 0; this.early = false; this.struck = -1; }

  step(dt: number, host: PieceHost) {
    const p = host.player, it = this.it, R = HEDGE_ROW;
    this.bit += dt; this.no += dt; this.hit += dt; this.knock += dt; this.shook = Math.max(0, this.shook - dt * 4); this.asked = Math.max(0, this.asked - dt);
    for (const b of this.bits) { b.t += dt; b.vy += 900 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.w += b.vx * dt * 0.05; } this.bits = this.bits.filter((b) => b.t < 0.8);
    // (what stands stops him, in the air as on the floor)
    // (and as it closes it puts him out, no quicker than he could run)
    const end = R.x + R.deep * R.bite[0], stop = Math.min(it.stop(p.y, HALF), it.goesOn && it.round === 1 ? end - HALF : Infinity); if (p.x > stop && p.x < end + HALF) { p.x = Math.max(stop, p.x - 330 * dt - Math.max(0, p.vx * dt)); if (p.vx > 0) p.vx = 0; }
    this.second += dt; for (let r = 0; r < this.shown.length; r++) this.shown[r] = it.depth[r] > this.shown[r] ? it.depth[r] : Math.max(it.depth[r], this.shown[r] - dt / 0.14);
    const there = it.near(p.x, p.y, p.facing); this.near = there || it.near(p.x, p.y, p.facing, HEDGE.steps);
    // (he has eaten himself a hole and it is a step off: his next bite takes him in, nobody has to walk him)
    if (this.asked > 0 && this.near && !there) { p.x = Math.min(it.stop(p.y, HALF), p.x + HEDGE.walks * dt); this.asked = Math.max(this.asked, dt * 2); }
    if (this.asked > 0 && this.near && it.rowsAt(p.y).every((r) => it.barred(r) || it.depth[r] >= R.deep)) { this.asked = 0; if (this.no > 0.2) { this.no = 0; this.shook = 0.5; this.at = { x: p.x + 40, y: p.y - 40 }; sound.playThorns(); this.note(host, 'thorns: no bite'); } }
    if (this.asked > 0) {
      const b = it.bite(p.x, p.y, p.facing);
      if (b) {
        this.asked = 0; this.bit = 0; this.shook = 1; this.at = { x: b.x, y: b.y }; crunch(it.bites); this.note(host, `bite ${it.bites}: row ${b.r}, ${b.d + 1} deep`);
        for (let i = 0; i < 9; i++) { const n = it.bites * 11 + i; this.bits.push({ x: b.x - 6, y: b.y + (some(n) - 0.5) * 34, vx: -60 - 190 * some(n + 0.3), vy: -190 * some(n + 0.6) - 30, t: 0, r: 4 + 5 * some(n + 0.8), w: some(n) * 6 }); }
        this.floors();
        if (it.through) { this.note(host, 'through'); sound.playThorns(); host.shake(0.25); }
      }
    }
    const was = it.round, now = it.step(dt);
    if (it.grew >= 0) { this.floors(); this.shook = 0.6; this.at = { x: it.face(it.grew), y: R.floor - (it.grew + 0.5) * R.bite[1] }; sound.playVineGrab(); this.note(host, `closes: ${it.depth.join('')}`); }
    if (now === 'grows') { sound.playThorns(); host.shake(0.3); this.note(host, 'grows shut'); }
    if (it.round !== was) { this.second = 0; this.struck = -1; this.note(host, 'round two'); }
    if (now === 'red') { sound.playBossTell(11); sound.playThorns(); this.note(host, 'red'); }
    if (now === 'out') { sound.playWhoosh(); this.note(host, `arm ${it.arms}: ${Math.round(R.x - it.sweep().x0)} px out`); }
    if (it.mood === 'out' && this.struck !== it.arms && it.t >= HEDGE.out && this.knock > 1) { this.knock = 0; host.shake(0.3); sound.playGiantFist(); }
    if (it.mood === 'out' && this.struck !== it.arms && it.strikes(p.x, p.y, HALF, HIGH)) {
      this.struck = it.arms; this.hit = 0; this.pays = it.arms > 1 && !host.easy; this.note(host, this.pays ? 'struck: a heart' : 'struck: for nothing');
      if (!this.pays) { host.toss?.(300, -260); sound.playBounce(); }
    }
    // (upright from the roots to his face; sideways the game's own view holds it all)
    const v = host.view, up = v.h > v.w; host.frame(up ? { x0: R.roots[0] + 36, x1: SITS - 20, y0: R.floor - 500, y1: R.floor + 24, foot: 0.77, wide: 1.3, rate: 4 } : { x0: R.roots[0], x1: SITS + 90, y0: R.floor - 500, y1: R.floor + 40, wide: 1.12, rate: 4 });
  }
  private pays = false;
  hurts(): PieceHurt | null { if (!this.pays) return null; this.pays = false; return { amount: 1, fromX: HEDGE_ROW.x + 60 }; }
  guideDangers(out: Array<{ x0: number; y0: number; x1: number; y1: number }>) { if (this.it.mood !== 'still') out.push(this.it.sweep()); }

  /** the bite in his own body: he goes at it with his whole head, and chews after */
  drawHero(ctx: CanvasRenderingContext2D, host: PieceHost): boolean {
    if (this.no < 0.22 && host.player.grounded) {
      // (thorns in his nose: a start back, and no leaf)
      const p = host.player, k = Math.sin((this.no / 0.22) * Math.PI), f = p.facing;
      ctx.save(); ctx.translate(p.x - f * 8 * k, p.y); ctx.rotate(-f * 0.16 * k); ctx.translate(-p.x, -p.y); const drew = drawHeroSprite(ctx, p, host.t); ctx.restore(); return drew;
    }
    if (this.bit > 0.62 || !host.player.grounded) return false;
    const p = host.player, k = this.bit < 0.05 ? this.bit / 0.05 : Math.max(0, 1 - (this.bit - 0.05) / 0.16), f = p.facing;
    ctx.save(); ctx.translate(p.x + f * 9 * k, p.y); ctx.rotate(f * 0.2 * k); ctx.scale(1 + 0.05 * k, 1 - 0.05 * k); ctx.translate(-p.x, -p.y);
    const drew = drawHeroSprite(ctx, p, host.t);
    if (drew) {
      // (a leaf still sticks out of his mouth, and his cheek works)
      const c = Math.sin(this.bit * 34), x = p.x + f * 17, y = p.y - 62;
      ctx.fillStyle = '#b98050'; ctx.beginPath(); ctx.ellipse(x - f * 7, y + 2, 7 + 1.6 * c, 6 - 1.2 * c, 0, 0, 7); ctx.fill();
      ctx.fillStyle = C.leaf; ctx.strokeStyle = C.rim; ctx.lineWidth = 1.5; const l = 15 * (1 - this.bit / 0.62); ctx.beginPath(); ctx.ellipse(x + f * (3 + l / 2), y + 3 + c, l / 2 + 1, 4, f * 0.35, 0, 7); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
    return drew;
  }

  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    const it = this.it, R = HEDGE_ROW, red = it.mood === 'red' ? Math.min(1, it.t / 0.25) : it.mood === 'out' ? 1 : it.mood === 'back' ? 1 - Math.min(1, it.t / HEDGE.back) : 0;
    if (layer === 'world') { this.roots(ctx); this.him(ctx, red, host.t); this.hedge(ctx, host.t, red); if (it.mood === 'red' || it.mood === 'out') this.light(ctx, it.sweep(), red, it.mood === 'red' ? it.t : 9); return; }
    const a = it.arm(); if (a) this.arm(ctx, a);
    if (this.second > 0.3 && this.second < 3.4) for (const [i, line] of ['It grows back.', 'So come back.'].entries()) this.says(ctx, line, SITS - 92, R.floor - 336 + i * 32, 26);
    for (const b of this.bits) { ctx.save(); ctx.globalAlpha = Math.min(1, (0.8 - b.t) * 4); ctx.translate(b.x, Math.min(b.y, R.floor - 3)); ctx.rotate(b.w); ctx.fillStyle = b.r > 7 ? C.leaf : C.dark; ctx.beginPath(); ctx.ellipse(0, 0, b.r, b.r * 0.45, 0, 0, 7); ctx.fill(); ctx.restore(); }
  }
  /** old brown wood, round and worn: nothing green on it, and a little light */
  private roots(ctx: CanvasRenderingContext2D) {
    const [x0, x1] = HEDGE_ROW.roots, y = HEDGE_ROW.floor, w = x1 - x0;
    ctx.fillStyle = 'rgba(255, 238, 190, 0.5)'; ctx.beginPath(); ctx.moveTo(x0, y - 250); ctx.lineTo(x0 + w * 0.7, y - 250); ctx.lineTo(x1, y); ctx.lineTo(x0, y); ctx.fill();
    ctx.lineCap = 'round';
    for (const [a, b, h, t] of [[0, 0.95, 74, 20], [0, 0.72, 128, 17], [0, 0.45, 190, 15]] as const) { for (const [c, d] of [[C.bark2, t + 5], [C.bark, t]] as const) { ctx.strokeStyle = c; ctx.lineWidth = d; ctx.beginPath(); ctx.moveTo(x0 - 10 + a, y - h); ctx.quadraticCurveTo(x0 + w * b, y - h * 0.9, x0 + w * b, y + 4); ctx.stroke(); } }
    ctx.fillStyle = C.bark2; ctx.fillRect(x0, y - 2, w, 12); ctx.fillStyle = C.bark; ctx.fillRect(x0, y - 2, w, 7);
    for (let i = 0; i < 4; i++) { ctx.fillStyle = C.ring; ctx.beginPath(); ctx.ellipse(x0 + 16 + i * 26, y + 1, 8, 2, 0, 0, 7); ctx.fill(); }
  }
  /** Thornbark: a great old sloth who sits, the thorns over his feet and shoulders */
  private him(ctx: CanvasRenderingContext2D, red: number, t: number) {
    const y = HEDGE_ROW.floor, x = SITS, b = Math.sin(t * 1.3) * 3;
    ctx.fillStyle = C.body; ctx.strokeStyle = C.ink; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.ellipse(x + 30, y - 108 + b, 116, 122, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = C.body2; ctx.beginPath(); ctx.ellipse(x + 16, y - 84 + b, 62, 74, 0, 0, 7); ctx.fill();
    ctx.fillStyle = C.body; for (const d of [-40, 70]) { ctx.beginPath(); ctx.ellipse(x + d, y - 14, 46, 20, 0, 0, 7); ctx.fill(); ctx.stroke(); }
    ctx.fillStyle = C.body2; ctx.beginPath(); ctx.ellipse(x - 8, y - 236 + b, 74, 62, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = C.face; ctx.beginPath(); ctx.ellipse(x - 24, y - 230 + b, 50, 42, 0, 0, 7); ctx.fill();
    ctx.fillStyle = C.ink; ctx.beginPath(); ctx.ellipse(x - 44, y - 222 + b, 11, 8, 0, 0, 7); ctx.fill();
    for (const d of [-52, -6]) {
      ctx.fillStyle = C.ink; ctx.beginPath(); ctx.ellipse(x + d, y - 244 + b, 19, 13, d < -20 ? 0.4 : -0.4, 0, 7); ctx.fill();
      if (red > 0) { ctx.save(); ctx.shadowColor = C.red; ctx.shadowBlur = 24 * red; ctx.fillStyle = C.red; ctx.globalAlpha = red; ctx.beginPath(); ctx.arc(x + d, y - 244 + b, 8 + 2 * red, 0, 7); ctx.fill(); ctx.restore(); }
      else { ctx.strokeStyle = '#d7d9de'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x + d, y - 248 + b, 8, 0.4, Math.PI - 0.4); ctx.stroke(); }
    }
    ctx.strokeStyle = C.dark; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(x - 70, y - 20); ctx.quadraticCurveTo(x + 20, y - 200, x + 130, y - 90); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x - 84, y - 150); ctx.quadraticCurveTo(x + 10, y - 60, x + 110, y - 180); ctx.stroke();
    if (red > 0.4 && this.it.mood === 'red') this.says(ctx, 'Run.', x - 30, y - 322, 30);
  }
  private says(ctx: CanvasRenderingContext2D, line: string, x: number, y: number, size: number) { ctx.fillStyle = '#fffbe8'; ctx.font = `800 ${size}px 'Outfit', sans-serif`; ctx.textAlign = 'center'; ctx.lineWidth = 6; ctx.lineJoin = 'round'; ctx.strokeStyle = C.ink; ctx.strokeText(line, x, y); ctx.fillText(line, x, y); ctx.textAlign = 'start'; }
  private hedge(ctx: CanvasRenderingContext2D, t: number, red: number) {
    const it = this.it, R = HEDGE_ROW, [w, h] = R.bite, sway = (y: number) => Math.sin(t * 1.7 + y * 0.03) * 1.5 + (this.shook > 0 ? Math.sin(t * 70) * 5 * this.shook * Math.max(0, 1 - Math.abs(y - this.at.y) / 110) : 0) + (red ? Math.sin(t * 46 + y) * 2.2 * red : 0), pale = 0.75 * it.pale, dark = mix(C.dark, '#8d8763', pale), leaf = mix(C.leaf, '#c3bb8b', pale), leaf2 = mix('#547050', '#b3aa78', pale);
    for (let r = R.high - 1; r >= 0; r--) {
      const x0 = R.x + this.shown[r] * w, x1 = R.x + R.deep * w, y = R.floor - (r + 1) * h, s = sway(y); if (x0 >= x1) continue;
      ctx.fillStyle = dark; ctx.fillRect(x0 + s, y, x1 - x0, h + 1);
      for (let i = 0; i < R.deep * 2; i++) { const n = r * 40 + i, x = R.x + (i + 0.5) * (w / 2); if (x < x0 + 5) continue; ctx.fillStyle = some(n) > 0.45 ? leaf : leaf2; ctx.beginPath(); ctx.ellipse(x + s, y + 6 + some(n + 0.2) * (h - 12), 13, 7, some(n + 0.5) * 3, 0, 7); ctx.fill(); }
      for (let i = 0; i < 4; i++) { const n = r * 9 + i + 300, x = R.x + some(n) * (x1 - R.x); if (x < x0 + 8) continue; const yy = y + some(n + 0.4) * h, d = some(n + 0.7) * 6; ctx.fillStyle = C.thorn; ctx.beginPath(); ctx.moveTo(x + s, yy); ctx.lineTo(x + s + Math.cos(d) * 17, yy + Math.sin(d) * 17); ctx.lineTo(x + s + Math.cos(d + 1.3) * 7, yy + Math.sin(d + 1.3) * 7); ctx.fill(); }
      // (its near side: thorns where it is whole, the marks of his teeth where it is not)
      if (it.depth[r] === 0) { ctx.fillStyle = C.thorn; for (let i = 0; i < 3; i++) { const yy = y + 8 + i * 14; ctx.beginPath(); ctx.moveTo(x0 + s + 2, yy - 6); ctx.lineTo(x0 + s - 15, yy - 2); ctx.lineTo(x0 + s + 2, yy + 5); ctx.fill(); } }
      else {
        ctx.fillStyle = C.wound; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(x0 + s + 1, y + 8 + i * 14, 8, -Math.PI / 2, Math.PI / 2); ctx.fill(); }
        // (red eyes: thorns stand up out of the bitten place, and nobody bites there now)
        const up = it.barred(r) ? 21 * Math.min(1, red * 1.6) : 0; if (up > 1) { ctx.fillStyle = C.thorn; for (let i = 0; i < 3; i++) { const yy = y + 8 + i * 14; ctx.beginPath(); ctx.moveTo(x0 + s + 7, yy - 7); ctx.lineTo(x0 + s - up, yy - 2 + (i % 2) * 4); ctx.lineTo(x0 + s + 7, yy + 7); ctx.fill(); } }
      }
    }
  }
  /** the red of his eyes, through the hole: just what the arm will take, no more and no less */
  private light(ctx: CanvasRenderingContext2D, s: Arm, red: number, t: number) {
    const g = ctx.createLinearGradient(s.x1, 0, s.x0, 0); g.addColorStop(0, 'rgba(255, 74, 50, 0.85)'); g.addColorStop(1, 'rgba(255, 74, 50, 0.4)');
    ctx.save(); ctx.globalAlpha = red * (t < 9 ? 0.72 + 0.28 * Math.sin(t * 16) : 0.5); ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(s.x0, s.y0, s.x1 - s.x0 + 30, s.y1 - s.y0, 14); ctx.fill(); ctx.restore();
  }
  private arm(ctx: CanvasRenderingContext2D, a: Arm) {
    const y = (a.y0 + a.y1) / 2, h = a.y1 - a.y0, end = HEDGE_ROW.x + HEDGE_ROW.deep * HEDGE_ROW.bite[0], tip = a.x0 + Math.min(34, h * 0.55);
    if (a.x1 - a.x0 < 4) return;
    ctx.lineCap = 'round';
    for (const [c, d] of [[C.ink, h], [C.body2, h - 8]] as const) { ctx.strokeStyle = c; ctx.lineWidth = d; ctx.beginPath(); ctx.moveTo(end + 20, y - 6); ctx.lineTo(tip + h / 2, y); ctx.stroke(); }
    ctx.fillStyle = C.claw; ctx.strokeStyle = C.ink; ctx.lineWidth = 2.5; const n = h > 40 ? 3 : 1;
    for (let i = 0; i < n; i++) { const yy = y + (i - (n - 1) / 2) * h * 0.3; ctx.beginPath(); ctx.moveTo(tip + 8, yy - h * 0.13); ctx.quadraticCurveTo(a.x0 + 4, yy - h * 0.1, a.x0, yy + h * 0.12); ctx.quadraticCurveTo(tip - 4, yy + h * 0.08, tip + 8, yy + h * 0.12); ctx.fill(); ctx.stroke(); }
    // (it is the thorns that throw it: they are wound round it)
    ctx.strokeStyle = C.dark; ctx.lineWidth = 6; for (let x = tip + 30; x < end; x += 34) { ctx.beginPath(); ctx.moveTo(x, y - h / 2); ctx.lineTo(x + 16, y + h / 2); ctx.stroke(); }
  }
}
export const THORN_HEDGE_PIECE: PieceKind = { id: 'thornHedge', start: (stage, host) => (stage.gray && host.platforms.some((q) => q.x === WALL) ? new ThornHedgePiece(host) : null) };
