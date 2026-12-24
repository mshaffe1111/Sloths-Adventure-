/**
 * pieces/mothPiece — THE OFFENDED MOTH on the piece hook (moth.ts has the rule; ENG-W5F, 8-5's gray toy). While he hangs from her this piece places him, and the engine's own second hop is the kick off
 * her: it reads his flick as ever, and its hop becomes `MOTH.up`. No stage id, world number or x of its own. `log`: every take, kick and miss (game time), for the hands and the tests.
 */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import { sound } from '../audio.ts';
import { drawHeroSloth } from '../vectorArt.ts';
import { BUD, budUnder, kickMoth, MOTH, mothTaken, newMoth, restMoth, sendHome, stepMoth, takeMoth, type Moth, type MothRow } from '../moth.ts';

const SAYS = ['Sorry!', '...Sorry!', 'SORRY!', 'So sorry!'] as const;
const BOX = { x0: 0, y0: 0, x1: 0, y1: 0 };

export class MothPiece implements StagePiece {
  readonly kind = 'moth';
  readonly layers: readonly PieceLayer[] = ['world', 'front'];
  readonly moths: Moth[];
  /** the one he hangs from */
  on: Moth | null = null;
  misses = 0;
  /** how far his body still hangs from right under her (it swings in) */
  private ox = 0;
  private oy = 0;
  /** where his feet were a step ago, while he hangs */
  private feet = 0;
  readonly log: Array<{ t: number; what: 'take' | 'kick' | 'miss' | 'over'; x: number; y: number }> = [];
  /** s since each bud threw (its spring) */
  private readonly sprung: number[][] = [];
  private flew = false;
  private said: { text: string; t: number } | null = null;
  constructor(rows: readonly MothRow[]) { this.moths = rows.map(newMoth); this.sprung = rows.map((r) => (r.buds ?? []).map(() => 9)); }

  /** three misses, and she comes sooner and nearer; five, all the way */
  private get soon(): number { return Math.max(0, Math.min(1, (this.misses - 1.5) / 3)) * (this.misses > 2 ? 1 : 0); }
  carries(): boolean { return !!this.on; }
  step(dt: number, host: PieceHost) {
    const p = host.player, soon = this.soon;
    if (this.said && (this.said.t += dt) > 1) this.said = null;
    if (p.grounded) {
      // (down: past her far end he is over; anywhere else it was a miss, and she comes back to where she waits)
      if (this.flew) {
        const far = this.moths.some((m) => p.x > m.row.x1 + 20);
        this.log.push({ t: host.t, what: far ? 'over' : 'miss', x: p.x, y: p.y });
        if (far) this.misses = 0; else { this.misses++; for (const m of this.moths) sendHome(m); }
        this.flew = false;
      }
      this.on = null;
    }
    for (const m of this.moths) {
      const was = m.mode, spring = this.sprung[this.moths.indexOf(m)];
      stepMoth(m, dt, m === this.on ? host.steer ?? 0 : 0, soon, p.x);
      for (let k = 0; k < spring.length; k++) spring[k] += dt;
      if (was !== m.mode && m.mode === 'bud') { spring[m.bud] = 0; sound.playBounce(); }
      if (m !== this.on && m.mode !== 'wait' && Math.abs(m.x - p.x) < host.view.w) { BOX.x0 = Math.min(p.x - 40, m.x - 76); BOX.x1 = Math.max(p.x + 40, m.x + 76); BOX.y0 = Math.min(p.y - 90, m.y - 40); BOX.y1 = Math.max(p.y, m.y + 40); if (!p.grounded) { host.focus(BOX); host.frame(BOX); } }
    }
    if (this.on) { p.jumpsLeft = 1; p.isDoubleJumping = false; p.vx = this.on.vx; p.vy = -110; } // (not falling: his leaf stays shut, glide.ts)
  }
  /** after the engine's own step: he hangs where she is; or he has kicked; or his hands close */
  places(host: PieceHost): boolean {
    const p = host.player, m = this.on;
    if (m) {
      if (p.grounded) { this.on = null; sendHome(m); return false; }
      if (p.isDoubleJumping && p.jumpsLeft === 0) {
        const steer = host.steer ?? 0;
        this.on = null;
        kickMoth(m);
        host.toss?.(MOTH.up, steer ? steer * Math.max(200, Math.abs(m.vx)) : m.vx);
        this.said = { text: SAYS[Math.min(SAYS.length - 1, m.kicks - 1)], t: 0 };
        this.log.push({ t: host.t, what: 'kick', x: p.x, y: p.y });
        sound.playKnock();
        return false;
      }
      const k = Math.exp(-MOTH.swing / 30);
      this.ox *= k; this.oy *= k;
      const x = m.x + this.ox, y = m.y + MOTH.hang + this.oy, was = this.feet;
      for (const q of host.platforms) {
        if (q.broken || x < q.x - 18 || x > q.x + q.width + 18) continue;
        // (his feet come down on a floor: he lets go and stands)
        if (y >= q.y - 2 && was <= q.y + 14) { this.on = null; p.x = x; p.y = q.y - 3; p.vx = m.vx; p.vy = 60; m.kicks = 0; restMoth(m); return false; }
        // (a wall: she beats against it, and carries him no further that way)
        if (y > q.y && y - 60 < q.y + q.height) { const left = x < q.x + q.width / 2; m.x = (left ? q.x - 18 : q.x + q.width + 18) - this.ox; m.vx = 0; }
      }
      this.feet = y;
      p.x = m.x + this.ox; p.y = y; p.vx = m.vx; p.vy = 0;
      return true;
    }
    if (p.grounded || p.climbing || p.hanging || p.isVineSwinging) return false;
    for (const q of this.moths) if (mothTaken(q, p.x, p.y, this.soon)) {
      takeMoth(q, p.vx, p.vy);
      this.ox = p.x - q.x; this.oy = p.y - MOTH.hang - q.y; this.feet = p.y;
      this.on = q;
      this.flew = true;
      p.jumpsLeft = 1; p.isDoubleJumping = false; p.vy = 0;
      this.log.push({ t: host.t, what: 'take', x: p.x, y: p.y });
      sound.playVineGrab();
      return true;
    }
    return false;
  }
  respawn() { this.on = null; for (const m of this.moths) sendHome(m); }

  drawHero(ctx: CanvasRenderingContext2D, host: PieceHost): boolean {
    if (!this.on) return false;
    drawHeroSloth(ctx, { ...host.player, hanging: true, grounded: false }, host.t);
    return true;
  }
  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    if (layer === 'world') { for (let i = 0; i < this.moths.length; i++) { const m = this.moths[i], over = m === this.on ? budUnder(m) : -1; (m.row.buds ?? []).forEach((b, k) => drawBud(ctx, b.x, b.y, m.spent[k], over === k ? 2 : m.mode === 'drop' && m.bud === k ? 1 : 0, this.sprung[i][k], host.t)); drawMoth(ctx, m, host.t, m === this.on, host.player.x); } return; }
    const s = this.said;
    if (!s) return;
    ctx.save();
    ctx.globalAlpha = Math.min(1, (1 - s.t) * 3);
    ctx.font = "700 20px 'Outfit', sans-serif";
    ctx.textAlign = 'center';
    ctx.lineWidth = 5; ctx.strokeStyle = '#fffbe8'; ctx.fillStyle = '#26262b';
    // (over his head, and never past the edge of the picture)
    const v = host.view, half = ctx.measureText(s.text).width / 2 + 8, x = Math.max(v.x + half, Math.min(v.x + v.w - half, host.player.x)), y = host.player.y - 104 - 16 * s.t;
    ctx.strokeText(s.text, x, y);
    ctx.fillText(s.text, x, y);
    ctx.restore();
  }
}

/** gray: a round bud on a stalk. Ready it is pale and a little open; under her, wide open and lit: kick now; it has thrown: shut, dark */
function drawBud(ctx: CanvasRenderingContext2D, x: number, y: number, spent: boolean, over: 0 | 1 | 2, since: number, t: number): void {
  const give = since < 0.5 ? Math.sin(Math.min(1, since / BUD.holds) * Math.PI * 0.5) * Math.max(0, 1 - Math.max(0, since - BUD.holds) * 5) : 0, open = since < 0.45 ? 1 : spent ? 0 : over ? 0.85 : 0.35 + 0.06 * Math.sin(t * 2 + x);
  ctx.save();
  ctx.translate(x, y + 16 * give);
  ctx.strokeStyle = '#6f7a6a'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, 34); ctx.quadraticCurveTo(-26, 200, 6, 620); ctx.stroke();
  if (over === 2) { ctx.fillStyle = 'rgba(255,246,214,0.16)'; ctx.beginPath(); ctx.moveTo(-30, 4); ctx.lineTo(30, 4); ctx.lineTo(BUD.near, -330); ctx.lineTo(-BUD.near, -330); ctx.closePath(); ctx.fill(); }
  for (const s of [-1, 1]) for (const far of [1, 0]) {
    ctx.save();
    ctx.translate(0, 34);
    ctx.rotate(s * (0.16 + (far ? 1.0 : 0.55) * open));
    ctx.fillStyle = spent && open < 0.5 ? '#6d6d78' : far ? '#cfc9dd' : over || open > 0.8 ? '#fff6dc' : '#e6e1ee';
    ctx.strokeStyle = '#55555c'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(0, -24, 14, 30, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

/** gray: a fat body, two pairs of wings, a face that minds more each time */
function drawMoth(ctx: CanvasRenderingContext2D, m: Moth, t: number, held: boolean, hisX: number): void {
  const cross = Math.min(1, m.kicks / 3), busy = held ? (m.t > MOTH.carry.holds ? 34 : 22) : m.mode === 'back' ? 26 : 11, flap = Math.sin(t * busy), look = Math.sign(hisX - m.x) || 1;
  ctx.save();
  ctx.translate(m.x, m.y + (m.mode === 'wait' ? 5 * Math.sin(t * 2.4) : 0));
  ctx.rotate(m.mode === 'down' || m.mode === 'drop' ? 0.35 * Math.sin(m.t * 26) * Math.max(0, 1 - m.t) : Math.max(-0.2, Math.min(0.2, m.vx / 1200)));
  if (m.mode === 'down' || m.mode === 'bud') ctx.scale(1.16, 0.78); else if (m.mode === 'thrown') ctx.scale(0.9, 1.12);
  for (const s of [-1, 1]) {
    ctx.fillStyle = '#a9a9b4';
    ctx.beginPath(); ctx.ellipse(s * 40, -12 - 10 * flap, 34, 20 + 8 * flap, s * (-0.5 - 0.35 * flap), 0, 7); ctx.fill();
    ctx.fillStyle = '#bcbcc6';
    ctx.beginPath(); ctx.ellipse(s * 32, 8 - 5 * flap, 20, 13, s * 0.4, 0, 7); ctx.fill();
  }
  ctx.fillStyle = '#f4efe2'; ctx.strokeStyle = '#55555c'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(0, 0, 34, 28, 0, 0, 7); ctx.fill(); ctx.stroke();
  // (her feet: what he holds)
  ctx.beginPath(); for (const s of [-1, 1]) { ctx.moveTo(s * 9, 26); ctx.lineTo(s * 9, held ? 40 : 35); } ctx.stroke();
  const down = held ? 6 : 0;
  for (const s of [-1, 1]) {
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(s * 12, -5, 9, 10, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#26262b'; ctx.beginPath(); ctx.arc(s * 12 + (held ? 0 : 3 * look), -5 + down * 0.6, 4, 0, 7); ctx.fill();
    // (her brows come down)
    ctx.beginPath(); ctx.moveTo(s * 23, -19 - 3 * (1 - cross)); ctx.lineTo(s * 4, -19 + 9 * cross); ctx.lineWidth = 4; ctx.stroke(); ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(s * 7, -26); ctx.quadraticCurveTo(s * 12, -44, s * 22, -46 + 3 * flap); ctx.stroke();
  }
  ctx.beginPath(); ctx.arc(0, 15 + 4 * cross, 7, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
  ctx.restore();
}

export const MOTH_PIECE: PieceKind = { id: 'moth', start: (stage) => (stage.moths?.length ? new MothPiece(stage.moths) : null) };
