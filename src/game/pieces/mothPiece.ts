/**
 * pieces/mothPiece — THE OFFENDED MOTH on the piece hook (moth.ts has the rule; ENG-W5F, 8-5's gray toy). While he hangs from her this piece places him, and the engine's own second hop is the kick off
 * her: it reads his flick as ever, and its hop becomes `MOTH.up`. No stage id, world number or x of its own. `log`: every take, kick and miss (game time), for the hands and the tests.
 */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import { sound } from '../audio.ts';
import { drawHeroSloth } from '../vectorArt.ts';
import { kickMoth, MOTH, mothTaken, newMoth, sendHome, stepMoth, takeMoth, type Moth, type MothRow } from '../moth.ts';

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
  readonly log: Array<{ t: number; what: 'take' | 'kick' | 'miss' | 'over'; x: number; y: number }> = [];
  private flew = false;
  private said: { text: string; t: number } | null = null;
  constructor(rows: readonly MothRow[]) { this.moths = rows.map(newMoth); }

  /** three misses, and she comes sooner and nearer; five, all the way */
  private get soon(): number { return Math.max(0, Math.min(1, (this.misses - 1.5) / 3)) * (this.misses > 2 ? 1 : 0); }
  carries(): boolean { return !!this.on; }
  step(dt: number, host: PieceHost) {
    const p = host.player, soon = this.soon;
    if (this.said && (this.said.t += dt) > 1) this.said = null;
    if (p.grounded) {
      // (down: past her far end he is over; anywhere else it was a miss, and she comes back to where she waits)
      if (this.flew) {
        const far = this.moths.some((m) => p.x > m.row.x1 - 60);
        this.log.push({ t: host.t, what: far ? 'over' : 'miss', x: p.x, y: p.y });
        if (far) this.misses = 0; else { this.misses++; for (const m of this.moths) sendHome(m); }
        this.flew = false;
      }
      this.on = null;
    }
    for (const m of this.moths) {
      stepMoth(m, dt, m === this.on ? host.steer ?? 0 : 0, soon, p.x);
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
      p.x = m.x + this.ox; p.y = m.y + MOTH.hang + this.oy; p.vx = m.vx; p.vy = 0;
      return true;
    }
    if (p.grounded || p.climbing || p.hanging || p.isVineSwinging) return false;
    for (const q of this.moths) if (mothTaken(q, p.x, p.y, this.soon)) {
      takeMoth(q, p.vx, p.vy);
      this.ox = p.x - q.x; this.oy = p.y - MOTH.hang - q.y;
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
    if (layer === 'world') { for (const m of this.moths) drawMoth(ctx, m, host.t, m === this.on, host.player.x); return; }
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

/** gray: a fat body, two pairs of wings, a face that minds more each time */
function drawMoth(ctx: CanvasRenderingContext2D, m: Moth, t: number, held: boolean, hisX: number): void {
  const cross = Math.min(1, m.kicks / 3), busy = held ? (m.t > MOTH.carry.holds ? 34 : 22) : m.mode === 'back' ? 26 : 11, flap = Math.sin(t * busy), look = Math.sign(hisX - m.x) || 1;
  ctx.save();
  ctx.translate(m.x, m.y + (m.mode === 'wait' ? 5 * Math.sin(t * 2.4) : 0));
  ctx.rotate(m.mode === 'down' ? 0.35 * Math.sin(m.t * 26) * (1 - m.t) : Math.max(-0.2, Math.min(0.2, m.vx / 1200)));
  if (m.mode === 'down') ctx.scale(1.14, 0.82);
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
