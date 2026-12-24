/**
 * pieces/woodVoicePiece — "COME... WAIT!" on the piece hook (woodVoice.ts has the rule; direct/lay.ts Beat.woodVoice lays it). His tap is his voice here: nobody punches with somebody asleep on his
 * head. Gray: circles and boxes only; what is on shows on the little ones themselves (they run with their arms up, or sit with their hands over their mouths).
 */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import { sound } from '../audio.ts';
import { Wood, WOOD, type Kid, type Moth, type WoodEvent, type WoodRow } from '../woodVoice.ts';

const C = { ink: '#2c2c33', come: '#e8903a', wait: '#8fa3b8', skin: '#f6dfc3', moth: '#5b5470', wing: '#8d84a8', eye: '#ffe9a8', word: '#fffbe8', leaf: '#6f9a5e', door: '#ffd98a' };
export class WoodVoicePiece implements StagePiece {
  readonly kind = 'woodVoice';
  readonly layers: readonly PieceLayer[] = ['world', 'front', 'screen'];
  wood: Wood; readonly log: Array<WoodEvent & { t: number }> = [];
  private taps = 0; private call: { text: string; t: number } | null = null; private shoved = 0;
  constructor(readonly row: WoodRow, private readonly easy: boolean) { this.wood = new Wood(row, easy); }
  step(dt: number, host: PieceHost) {
    const p = host.player, out: WoodEvent[] = [];
    for (; this.taps > 0; this.taps--) out.push(...this.wood.tap(p));
    this.shoved = Math.max(0, this.shoved - dt); if (this.call && (this.call.t += dt) > 0.9) this.call = null;
    out.push(...this.wood.step(dt, p, host.platforms));
    for (const e of out) {
      if (e.what === 'shoved') { const side = p.x < e.x ? -1 : 1; p.x = e.x + side * 72; if (p.vx * side < 0) p.vx = 0; if (this.shoved > 0) continue; this.shoved = 0.8; host.toss?.(300, (p.x < e.x ? -1 : 1) * 420); sound.playWhoosh(); this.log.push({ ...e, t: host.t }); continue; }
      this.log.push({ ...e, t: host.t });
      if (e.what === 'come') { this.call = { text: 'Come!', t: 0 }; sound.playPuzzle('press'); }
      else if (e.what === 'wait') { this.call = { text: 'Shh... wait.', t: 0 }; sound.playLand(0.15); }
      else if (e.what === 'word') { sound.playStoneSigh(); host.shake(0.1); }
      else if (e.what === 'lands' || e.what === 'feelers') sound.playWhoosh();
      else if (e.what === 'caught') sound.playCrumble();
      else if (e.what === 'home') sound.playFlowerPickup(3);
    }
    // (he sees the little ones he has parked as long as the picture holds them both)
    let far = p.x; for (const k of this.wood.kids) if (k.mode !== 'home' && Math.abs(k.x - p.x) < host.view.w - 130 && Math.abs(k.x - p.x) > Math.abs(far - p.x)) far = k.x;
    if (far !== p.x) host.frame({ x0: Math.min(p.x, far) - 50, x1: Math.max(p.x, far) + 50, y0: p.y - 130, y1: p.y + 60 });
  }
  /** a tap is his voice */
  takesTap(want: 'punch' | 'kick' | 'mega') { if (want === 'punch') this.taps++; }
  respawn() { this.taps = 0; }

  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    const W = this.wood, p = host.player, v = host.view; ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    if (layer === 'world') {
      for (const l of this.row.leaves) { ctx.fillStyle = C.leaf; ctx.beginPath(); ctx.ellipse(l.x, l.floor + 2, 46, 11, 0, 0, 7); ctx.fill(); }
      const D = this.row.door; ctx.fillStyle = C.door; ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(D.x - 28, D.floor); ctx.lineTo(D.x - 28, D.floor - 46); ctx.arc(D.x, D.floor - 46, 28, Math.PI, 0); ctx.lineTo(D.x + 28, D.floor); ctx.closePath(); ctx.fill(); ctx.stroke();
      for (const m of W.moths) this.moth(ctx, m, host.t); for (const k of W.kids) if (k.mode !== 'home') this.kid(ctx, k, host.t, W.told === null);
      // (at the little door it waves till nobody looks)
      for (const k of W.kids) if (k.mode === 'home') { ctx.fillStyle = C.come; ctx.beginPath(); ctx.arc(D.x, D.floor - 20, 13, 0, 7); ctx.fill(); }
    } else if (layer === 'front') {
      // (Dot, asleep on his head: her mouth opens when she says it)
      const s = W.words.at(-1), says = !!s && s.t < 0.7, x = p.x - p.facing * 4, y = p.y - 78 + Math.sin(host.t * 1.7) * 1.5; ctx.fillStyle = '#57b9c9'; ctx.strokeStyle = C.ink; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(x, y, 17, 12, 0, 0, 7); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + p.facing * 5 - 4, y - 3); ctx.lineTo(x + p.facing * 5 + 4, y - 3); ctx.stroke(); ctx.fillStyle = C.ink; ctx.beginPath(); ctx.ellipse(x + p.facing * 11, y + 4, 3.5, says ? 5 : 1.2, 0, 0, 7); ctx.fill();
      for (const w of W.words) {
        const u = w.t / WOOD.word.stands; ctx.strokeStyle = C.word; for (const lag of [0, 0.12, 0.24]) { const r = (w.t - lag) * 520; if (r > 0 && r < 620) { ctx.globalAlpha = 0.9 * (1 - r / 620); ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(w.x, w.y - 60, r, 0, 7); ctx.stroke(); } }
        ctx.globalAlpha = Math.min(1, (1 - u) * 4); this.bubble(ctx, w.text, w.x, w.y - 130 - 24 * u, 21, '#57b9c9');
      } ctx.globalAlpha = 1;
      if (this.call) this.bubble(ctx, this.call.text, p.x + p.facing * 46, p.y - 112, 17, C.word);
    } else {
      // (who is out of the picture: a small mark at that edge)
      for (const k of W.kids) { if (k.mode === 'home') continue; const x = k.x - v.x, side = x < -10 ? -1 : x > v.w + 10 ? 1 : 0; if (!side) continue; const px = side < 0 ? 26 : v.w - 26, y = Math.max(150, Math.min(v.h - 220, k.y - v.y - 24)); ctx.fillStyle = k.mode === 'comes' ? C.come : C.wait; ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(px, y, 17, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(px + side * 21, y - 7); ctx.lineTo(px + side * 30, y); ctx.lineTo(px + side * 21, y + 7); ctx.stroke(); }
    }
    ctx.restore();
  }
  private bubble(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, fill: string) {
    ctx.font = `700 ${size}px 'Outfit', sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const w = ctx.measureText(text).width / 2 + 12; ctx.fillStyle = fill; ctx.strokeStyle = C.ink; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.roundRect(x - w, y - size * 0.8, 2 * w, size * 1.6, 10); ctx.fill(); ctx.stroke(); ctx.fillStyle = C.ink; ctx.fillText(text, x, y + 1);
  }
  private kid(ctx: CanvasRenderingContext2D, k: Kid, t: number, first: boolean) {
    const runs = k.mode === 'comes', up = k.mode === 'carried', step = Math.sin(k.gone * 0.16), h = runs || up ? 25 : 17; ctx.save(); ctx.translate(k.x, k.y - (runs ? Math.abs(step) * 4 : 0)); ctx.strokeStyle = C.ink; ctx.lineWidth = 3;
    if (runs || up) { ctx.beginPath(); ctx.moveTo(-6, -12); ctx.lineTo(-6 + step * 7, 0); ctx.moveTo(6, -12); ctx.lineTo(6 - step * 7, 0); ctx.moveTo(-12, -h); ctx.lineTo(-19, -h - 15); ctx.moveTo(12, -h); ctx.lineTo(19, -h - 15); ctx.stroke(); }
    ctx.fillStyle = runs || up ? C.come : C.wait; ctx.beginPath(); ctx.arc(-11, -h - 11, 6, 0, 7); ctx.arc(11, -h - 11, 6, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(0, -h, 15, runs || up ? 16 : 17, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(k.face * 3 - 5, -h - 3, 2.6, 0, 7); ctx.arc(k.face * 3 + 5, -h - 3, 2.6, 0, 7); ctx.fill();
    if (!(runs || up)) { ctx.fillStyle = C.skin; ctx.beginPath(); ctx.arc(-4, -h + 6, 5, 0, 7); ctx.arc(4, -h + 6, 5, 0, 7); ctx.fill(); ctx.stroke(); } // (both hands over its mouth)
    if (first) { const u = (t * 0.9) % 1; ctx.globalAlpha = 1 - u; ctx.strokeStyle = C.word; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, -h - 48, 6 + u * 20, 0, 7); ctx.stroke(); ctx.globalAlpha = 1; this.bubble(ctx, 'tap', 0, -h - 48, 15, C.word); }
    ctx.restore();
  }
  private moth(ctx: CanvasRenderingContext2D, m: Moth, t: number) {
    const air = m.at === 'flies' || m.at === 'back' || m.at === 'carries', awake = m.at !== 'home', flap = air ? Math.sin(t * 17) : m.at === 'listens' ? 0.75 + 0.1 * Math.sin(t * 3) : 0.35 + 0.04 * Math.sin(t * 1.4), W = 92; ctx.save(); ctx.translate(m.x, m.y - (air ? 30 : 0)); ctx.strokeStyle = C.ink; ctx.lineWidth = 3;
    for (const s of [-1, 1]) { ctx.fillStyle = C.wing; ctx.beginPath(); ctx.moveTo(0, -38); ctx.quadraticCurveTo(s * W * 0.7, -70 - 52 * flap, s * W, -44 - 60 * flap); ctx.quadraticCurveTo(s * W * 0.9, -6, s * 10, -8); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = C.moth; ctx.beginPath(); ctx.arc(s * W * 0.58, -40 - 32 * flap, 11, 0, 7); ctx.fill(); }
    ctx.fillStyle = C.moth; ctx.beginPath(); ctx.ellipse(0, -36, 17, 36, 0, 0, 7); ctx.fill(); ctx.stroke();
    // (its feelers: down while it sleeps, up as soon as it has heard; and its eyes)
    const lift = m.at === 'feelers' ? Math.min(1, m.t / 0.15) : awake ? 1 : 0; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 5, -68); ctx.quadraticCurveTo(s * 20, -82 - 20 * lift, s * (34 - 12 * lift), -64 - 48 * lift); ctx.lineWidth = 4; ctx.stroke(); }
    ctx.fillStyle = awake ? C.eye : C.moth; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * 8, -58, 6, awake ? 6 : 1.2, 0, 0, 7); ctx.fill(); ctx.lineWidth = 2; ctx.stroke(); }
    ctx.restore();
  }
}
export const WOOD_VOICE_PIECE: PieceKind = { id: 'woodVoice', start: (stage, host) => (stage.woodVoice ? new WoodVoicePiece(stage.woodVoice, host.easy) : null) };
