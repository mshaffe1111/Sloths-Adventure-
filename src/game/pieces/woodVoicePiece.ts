/**
 * pieces/woodVoicePiece — WHOEVER SPEAKS, EVERYBODY COMES, on the piece hook (woodVoice.ts has the rule; direct/lay.ts Beat.woodVoice lays it). His tap is his voice here: nobody punches with somebody
 * asleep on his head. Gray: circles and boxes only. Every word is a bubble and a ring as wide as it is heard, so it is seen with the sound off.
 */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import { sound } from '../audio.ts';
import { Wood, WOOD, type Kid, type Moth, type WoodEvent, type WoodRow } from '../woodVoice.ts';

const C = { ink: '#2c2c33', come: '#e8903a', wait: '#8fa3b8', skin: '#f6dfc3', moth: '#5b5470', wing: '#8d84a8', eye: '#ffe9a8', word: '#fffbe8', leaf: '#6f9a5e', door: '#ffd98a' };
export class WoodVoicePiece implements StagePiece {
  readonly kind = 'woodVoice';
  readonly layers: readonly PieceLayer[] = ['world', 'front', 'screen'];
  wood: Wood; /** they are all home: so long ago (s) */ private over = 0; private lids = 0; readonly log: Array<WoodEvent & { t: number }> = [];
  private taps = 0; private shoved = 0;
  constructor(readonly row: WoodRow, private readonly easy: boolean) { this.wood = new Wood(row, easy); }
  step(dt: number, host: PieceHost) {
    const p = host.player, out: WoodEvent[] = [];
    for (; this.taps > 0; this.taps--) out.push(...this.wood.tap(p));
    this.shoved = Math.max(0, this.shoved - dt);
    out.push(...this.wood.step(dt, { x: p.x, y: p.y, vy: p.vy, grounded: p.grounded, held: !!host.steer }, host.platforms));
    const H = this.wood.hang; this.lids = H ? Math.min(0.8, this.lids + dt * 0.24) : Math.max(0, this.lids - dt * 2); if (this.wood.kids.every((k) => k.mode === 'home')) this.over += dt;
    for (const e of out) {
      if (e.what === 'shoved') { const side = p.x < e.x ? -1 : 1; p.x = e.x + side * 72; if (p.vx * side < 0) p.vx = 0; if (this.shoved > 0) continue; this.shoved = 0.8; host.toss?.(300, (p.x < e.x ? -1 : 1) * 420); sound.playWhoosh(); this.log.push({ ...e, t: host.t }); continue; }
      this.log.push({ ...e, t: host.t });
      if (e.what === 'call') sound.playPuzzle('press');
      else if (e.what === 'hangs') { sound.playPuzzle('press'); p.facing = 1; }
      else if (e.what === 'slips') { const B = this.row.bloom!; if (this.wood.kids.every((k) => k.mode === 'home' || k.x > B.hole[1] - 4)) host.toss?.(430, 330); sound.playWhoosh(); } // (they are all over: he swings himself across after them)
      else if (e.what === 'dropped') sound.playCrumble();
      else if (e.what === 'word') { sound.playStoneSigh(); host.shake(0.1); }
      else if (e.what === 'lands' || e.what === 'feelers') sound.playWhoosh();
      else if (e.what === 'caught') sound.playCrumble();
      else if (e.what === 'home') sound.playFlowerPickup(3);
    }
    // (he sees them come: the picture holds him and whoever runs, a little wider for it, and goes back when they sit)
    let far = p.x; for (const k of this.wood.kids) if (k.mode === 'comes' && Math.abs(k.x - p.x) < 560 && Math.abs(k.x - p.x) > Math.abs(far - p.x)) far = k.x;
    if (far !== p.x) host.frame({ x0: Math.min(p.x, far) - 40, x1: Math.max(p.x, far) + 40, y0: p.y - 130, y1: Math.max(p.y + 60, ...this.wood.kids.filter((k) => k.mode === 'comes').map((k) => k.y)) });
  }
  /** he hangs from the bloom */
  places(host: PieceHost) { const B = this.row.bloom; if (!this.wood.hang || !B) return false; const p = host.player; const f = B.y + WOOD.bloom.feet; p.x += (B.x - p.x) * 0.3; p.y += (f - p.y) * 0.3; p.vx = p.vy = 0; p.grounded = false; return true; }
  /** a tap is his voice */
  takesTap(want: 'punch' | 'kick' | 'mega') { if (want === 'punch') this.taps++; }
  respawn() { this.taps = 0; }

  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    const W = this.wood, p = host.player, v = host.view; ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    if (layer === 'world') {
      for (const h of this.row.hollows ?? []) { const y = this.row.door.floor; ctx.fillStyle = '#4c4c55'; ctx.beginPath(); ctx.ellipse(h - 14, y + 4, 62, 13, 0, 0, Math.PI); ctx.fill(); ctx.strokeStyle = '#6f9a5e'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(h - 78, y); ctx.quadraticCurveTo(h - 70, y - 13, h - 62, y); ctx.moveTo(h + 34, y); ctx.quadraticCurveTo(h + 42, y - 13, h + 50, y); ctx.stroke(); }
      for (const l of this.row.leaves) { ctx.fillStyle = C.leaf; ctx.beginPath(); ctx.ellipse(l.x, l.floor + 2, 46, 11, 0, 0, 7); ctx.fill(); }
      const D = this.row.door; ctx.fillStyle = C.door; ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(D.x - 28, D.floor); ctx.lineTo(D.x - 28, D.floor - 46); ctx.arc(D.x, D.floor - 46, 28, Math.PI, 0); ctx.lineTo(D.x + 28, D.floor); ctx.closePath(); ctx.fill(); ctx.stroke();
      const B = this.row.bloom; if (B) {
        ctx.strokeStyle = '#4f8a45'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(B.x, B.y - 1200); ctx.lineTo(B.x, B.y); ctx.stroke(); ctx.lineWidth = 3; ctx.strokeStyle = C.ink; const open = W.hang ? 1 : 0.72;
        for (let i = -2; i <= 2; i++) { ctx.save(); ctx.translate(B.x, B.y); ctx.rotate(i * 0.5 * open); ctx.fillStyle = i % 2 ? '#f3dcf0' : '#fdf3fb'; ctx.beginPath(); ctx.ellipse(0, 24, 13, 32, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); }
        // (he is their bridge: his arms go up to the bloom, and he is as long as the hole is wide)
        if (W.hang) { ctx.strokeStyle = '#9a5f38'; ctx.lineWidth = 15; ctx.beginPath(); ctx.moveTo(p.x - 7, B.y + 40); ctx.lineTo(p.x - 9, p.y - 52); ctx.moveTo(p.x + 7, B.y + 40); ctx.lineTo(p.x + 9, p.y - 52); ctx.stroke(); ctx.lineWidth = 19; ctx.beginPath(); ctx.moveTo(B.hole[0] - 6, B.floor + 11); ctx.quadraticCurveTo(B.x - 40, B.floor + 16, B.x, B.floor - 22); ctx.quadraticCurveTo(B.x + 40, B.floor + 16, B.hole[1] + 6, B.floor + 11); ctx.stroke(); }
      }
      for (const m of W.moths) this.moth(ctx, m, host.t); for (const k of W.kids) if (k.mode !== 'home') this.kid(ctx, k, host.t, W.calls === 0);
      // (at the little door it waves till nobody looks)
      for (const k of W.kids) if (k.mode === 'home') { ctx.fillStyle = C.come; ctx.beginPath(); ctx.arc(D.x, D.floor - 20, 13, 0, 7); ctx.fill(); }
    } else if (layer === 'front') {
      // (Dot, asleep on his head: her mouth opens when she says it)
      const s = W.words.at(-1), stir = W.stirs, says = (!!s?.dot && s.t < 0.7) || stir >= 1, x = p.x - p.facing * 4, y = p.y - 78 + Math.sin(host.t * 1.7) * 1.5; ctx.fillStyle = '#57b9c9'; ctx.strokeStyle = C.ink; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(x, y, 17, 12, 0, 0, 7); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + p.facing * 5 - 4, y - 3); ctx.lineTo(x + p.facing * 5 + 4, y - 3); ctx.stroke(); ctx.fillStyle = C.ink; ctx.beginPath(); ctx.ellipse(x + p.facing * 11, y + 4, 3.5, says ? 5 : 1.2, 0, 0, 7); ctx.fill();
      // (one feather goes up as he falls: the faster, the higher; and it is quite up when she is about to say something)
      ctx.strokeStyle = says ? '#d8452f' : '#57b9c9'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x - p.facing * 6, y - 10); ctx.quadraticCurveTo(x - p.facing * (14 - 8 * stir), y - 16 - 12 * stir, x - p.facing * (22 - 20 * stir), y - 10 - 30 * stir); ctx.stroke(); if (says && stir >= 1) this.bubble(ctx, '...n...', x + p.facing * 34, y - 26, 15, '#57b9c9');
      for (const w of W.words) {
        const far = w.far, u = w.t / WOOD.word.stands; ctx.strokeStyle = w.dot ? '#57b9c9' : C.word; for (const lag of [0, 0.1, 0.2]) { const r = (w.t - lag) * (w.dot ? 1500 : 900); if (r > 0 && r < far) { ctx.globalAlpha = 0.95 * (1 - (r / far) ** 2); ctx.lineWidth = w.dot ? 7 : 4; ctx.beginPath(); ctx.arc(w.x, w.y - 40, r, 0, 7); ctx.stroke(); } }
        // (the word comes down on the place where it was said, and lies there: that is where they all go)
        ctx.globalAlpha = Math.min(1, (1 - u) * 4); this.bubble(ctx, w.text, w.x, w.y - (w.y > W.row.door.floor ? 26 : 122) /* (over his head; hanging, that is where the flower is) */ - 60 * Math.max(0, 1 - w.t * 2.2) ** 2, w.dot ? 20 : 17, w.dot ? '#57b9c9' : C.word);
      } ctx.globalAlpha = 1;
    } else {
      // (who is out of the picture: a small mark at that edge)
      for (const k of W.kids) { if (k.mode === 'home') continue; const x = k.x - v.x, side = x < -10 ? -1 : x > v.w + 10 ? 1 : 0; if (!side) continue; const px = side < 0 ? 26 : v.w - 26, y = Math.max(150, Math.min(v.h - 220, k.y - v.y - 24)); ctx.fillStyle = k.mode === 'comes' ? C.come : C.wait; ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(px, y, 17, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(px + side * 21, y - 7); ctx.lineTo(px + side * 30, y); ctx.lineTo(px + side * 21, y + 7); ctx.stroke(); if (k.hm > 0) this.bubble(ctx, '...hm?', px - side * 22, y - 34, 16, C.word); }
    }
    if (layer === 'screen') {
      // (his eyes are closing, and he must not let go)
      if (this.lids > 0) { const h = v.h * 0.5 * this.lids; ctx.fillStyle = 'rgba(20,18,30,0.93)'; const w = v.w; for (const top of [true, false]) { const y = top ? 0 : v.h; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.lineTo(w, top ? h * 0.7 : v.h - h * 0.7); ctx.quadraticCurveTo(w / 2, top ? h * 1.3 : v.h - h * 1.3, 0, top ? h * 0.7 : v.h - h * 0.7); ctx.closePath(); ctx.fill(); } }
      // (they are home; and something enormous lands above, without a sound)
      if (this.over > 1.6) { const u = Math.min(1, (this.over - 1.6) / 1.8), y = -260 + 330 * u * u * (3 - 2 * u), x = v.w * 0.5, wing = v.w * 0.62; ctx.fillStyle = `rgba(24,20,38,${0.9 * u})`; ctx.beginPath(); ctx.moveTo(x, y + 30); for (const s of [1, -1]) { ctx.quadraticCurveTo(x + s * wing * 0.5, y - 190, x + s * wing, y - 60); ctx.quadraticCurveTo(x + s * wing * 0.9, y + 90, x + s * wing * 0.35, y + 70); ctx.quadraticCurveTo(x + s * 30, y + 60, x, y + 100); if (s > 0) ctx.moveTo(x, y + 30); } ctx.fill(); ctx.beginPath(); ctx.ellipse(x, y + 40, 26, 84, 0, 0, 7); ctx.fill(); for (const s of [-1, 1]) { ctx.fillStyle = `rgba(255,233,168,${this.over > 4.2 ? 0.95 : 0})`; ctx.beginPath(); ctx.ellipse(x + s * 13, y + 96, 7, 7, 0, 0, 7); ctx.fill(); } }
    }
    ctx.restore();
  }
  private bubble(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, fill: string) {
    ctx.font = `700 ${size}px 'Outfit', sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const w = ctx.measureText(text).width / 2 + 12; ctx.fillStyle = fill; ctx.strokeStyle = C.ink; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.roundRect(x - w, y - size * 0.8, 2 * w, size * 1.6, 10); ctx.fill(); ctx.stroke(); ctx.fillStyle = C.ink; ctx.fillText(text, x, y + 1);
  }
  private kid(ctx: CanvasRenderingContext2D, k: Kid, t: number, first: boolean) {
    const runs = k.mode === 'comes', up = k.mode === 'carried', step = Math.sin(k.gone * 0.16), h = runs || up ? 25 : 17; ctx.save(); ctx.translate(k.x, k.y - (runs ? Math.abs(step) * 4 : 0) - (this.wood.hang && this.row.bloom ? 92 * Math.max(0, 1 - ((k.x - this.row.bloom.x) / 62) ** 2) : 0) /* (up his arm, over his head and Dot's, and down the other) */); if (k.light) ctx.scale(0.76, 0.76); ctx.strokeStyle = C.ink; ctx.lineWidth = 3;
    if (runs || up) { ctx.beginPath(); ctx.moveTo(-6, -12); ctx.lineTo(-6 + step * 7, 0); ctx.moveTo(6, -12); ctx.lineTo(6 - step * 7, 0); ctx.moveTo(-12, -h); ctx.lineTo(-19, -h - 15); ctx.moveTo(12, -h); ctx.lineTo(19, -h - 15); ctx.stroke(); }
    // (it has heard something, and not what: it turns its head and cups an ear)
    const hm = k.hm > 0 && !runs && !up; if (hm) { ctx.rotate(-0.16 * k.face); ctx.beginPath(); ctx.ellipse(-k.face * 19, -h - 12, 5, 10, 0, 0, 7); ctx.fillStyle = C.skin; ctx.fill(); ctx.stroke(); this.bubble(ctx, '...hm?', 0, -h - 44, 16, C.word); }
    ctx.fillStyle = runs || up ? C.come : C.wait; ctx.beginPath(); ctx.arc(-11, -h - 11, 6, 0, 7); ctx.arc(11, -h - 11, 6, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(0, -h, 15, runs || up ? 16 : 17, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(k.face * 3 - 5, -h - 3, 2.6, 0, 7); ctx.arc(k.face * 3 + 5, -h - 3, 2.6, 0, 7); ctx.fill();
    if (!(runs || up)) { ctx.fillStyle = C.skin; ctx.beginPath(); ctx.arc(-4, -h + 6, 5, 0, 7); ctx.arc(4, -h + 6, 5, 0, 7); ctx.fill(); ctx.stroke(); } // (both hands over its mouth)
    if (k.light && !up) { ctx.globalAlpha = 0.5; ctx.strokeStyle = C.eye; ctx.setLineDash([4, 5]); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, -h - 34, 9, 0, 7); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1; } // (she has no light: he carries it)
    if (first) { const u = (t * 0.9) % 1; ctx.globalAlpha = 1 - u; ctx.strokeStyle = C.word; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, -h - 48, 6 + u * 20, 0, 7); ctx.stroke(); ctx.globalAlpha = 1; this.bubble(ctx, 'tap', 0, -h - 48, 15, C.word); }
    ctx.restore();
  }
  private moth(ctx: CanvasRenderingContext2D, m: Moth, t: number) {
    const air = m.at === 'flies' || m.at === 'back' || m.at === 'carries', awake = m.at !== 'home', flap = air ? Math.sin(t * 17) : m.at === 'looks' ? 0.75 + 0.1 * Math.sin(t * 3) : 0.35 + 0.04 * Math.sin(t * 1.4), W = 92; ctx.save(); ctx.translate(m.x, m.y - (air ? 30 : 0)); ctx.strokeStyle = C.ink; ctx.lineWidth = 3;
    for (const s of [-1, 1]) { ctx.fillStyle = C.wing; ctx.beginPath(); ctx.moveTo(0, -38); ctx.quadraticCurveTo(s * W * 0.7, -70 - 52 * flap, s * W, -44 - 60 * flap); ctx.quadraticCurveTo(s * W * 0.9, -6, s * 10, -8); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = C.moth; ctx.beginPath(); ctx.arc(s * W * 0.58, -40 - 32 * flap, 11, 0, 7); ctx.fill(); }
    ctx.fillStyle = C.moth; ctx.beginPath(); ctx.ellipse(0, -36, 17, 36, 0, 0, 7); ctx.fill(); ctx.stroke();
    // (its feelers: down while it sleeps, up as soon as it has heard; and its eyes)
    const lift = m.at === 'feelers' ? Math.min(1, m.t / 0.15) : awake ? 1 : 0; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 5, -68); ctx.quadraticCurveTo(s * 20, -82 - 20 * lift, s * (34 - 12 * lift), -64 - 48 * lift); ctx.lineWidth = 4; ctx.stroke(); }
    // (nobody here: it looks left, it looks right)
    const seek = m.at === 'looks' ? Math.sign(Math.sin(m.t * 5)) * 3 : 0; if (m.at === 'looks' && m.t > 0.5) this.bubble(ctx, '?', 0, -128, 19, C.word); ctx.lineWidth = 3;
    ctx.fillStyle = awake ? C.eye : C.moth; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * 8, -58, 6, awake ? 6 : 1.2, 0, 0, 7); ctx.fill(); ctx.lineWidth = 2; ctx.stroke(); if (awake) { ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(s * 8 + seek, -58, 2.4, 0, 7); ctx.fill(); ctx.fillStyle = C.eye; } }
    ctx.restore();
  }
}
export const WOOD_VOICE_PIECE: PieceKind = { id: 'woodVoice', start: (stage, host) => (stage.woodVoice ? new WoodVoicePiece(stage.woodVoice, host.easy) : null) };
