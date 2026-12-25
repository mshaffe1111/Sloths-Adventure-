/**
 * pieces/gazePiece — THE WARM LOOK on the piece hook (gaze.ts has the rules; ENG-W9FIRE). The hot ground here is a gray stand-in for World 9's own heat (ENG-W7DIG builds it): drawn cracked and
 * shimmering, and the price is time. It names no stage.
 */
import { sound } from '../audio.ts';
import { Sparks } from '../emberArt.ts';
import { GAZE, newGaze, stepGaze, type Gaze, type GazeRow } from '../gaze.ts';
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';

export const GAZE_MOMENTS = { finds: 'gaze:finds', shy: 'gaze:shy', burns: 'gaze:burns' } as const;
export class GazePiece implements StagePiece {
  readonly kind = 'gaze';
  readonly layers: readonly PieceLayer[] = ['world', 'front'];
  readonly runs: Gaze[];
  readonly sparks = new Sparks();
  readonly log: Array<{ t: number; what: 'comes' | 'finds' | 'shy' | 'burns'; row: number }> = [];
  readonly heard: string[] = [];
  /** where the ground is still hot: x, how long yet */
  private hot: Array<{ x: number; y: number; t: number }> = [];
  constructor(readonly rows: readonly GazeRow[]) { this.runs = rows.map(newGaze); }
  private say(name: string, play: () => void) { this.heard.push(name); play(); }
  step(dt: number, host: PieceHost) {
    const p = host.player;
    this.sparks.step(dt);
    for (const h of this.hot) h.t -= dt;
    if (this.hot.length && this.hot[0].t <= 0) this.hot.shift();
    this.rows.forEach((r, i) => {
      const g = this.runs[i], ev = stepGaze(g, r, dt, p, host.easy);
      if (g.phase === 'on' && (!this.hot.length || Math.abs(this.hot[this.hot.length - 1].x - g.x) > 46)) this.hot.push({ x: g.x, y: r.floor, t: GAZE.hot });
      else if (g.phase === 'on') this.hot[this.hot.length - 1].t = GAZE.hot;
      if (!ev) return;
      this.log.push({ t: host.t, what: ev, row: i });
      if (ev === 'comes') return;
      if (ev === 'finds') this.say('finds', () => sound.playStoneSighs(0.6));
      else if (ev === 'burns') { p.vx = 0; this.sparks.burst(p.x, p.y - 4, 10, 120, true, 1.4); this.say('burns', () => sound.playPuzzle('land')); }
      else this.say('shy', () => sound.playWhoosh());
      host.moment?.(GAZE_MOMENTS[ev]);
    });
  }
  /** he sits and fans his feet: it costs time */
  stops(): boolean { return this.runs.some((g) => g.fans > 0); }
  ducksHim(): boolean { return this.runs.some((g) => g.fans > 0); }
  respawn() { this.rows.forEach((_, i) => { this.runs[i] = newGaze(); }); this.hot = []; }
  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    const v = host.view, p = host.player;
    if (layer === 'world') {
      this.rows.forEach((r, i) => {
        const g = this.runs[i];
        if (g.phase === 'none' || g.x < v.x - 200 || g.x > v.x + v.w + 200) return;
        // (a beam from high above: narrow at the top, a warm patch on the ground, its rim drawn: told by its shape)
        const k = g.phase === 'away' ? Math.max(0, 1 - g.t / 0.7) : g.phase === 'comes' ? Math.min(1, g.t * 4) : 1, top = v.y - 20, lean = 190;
        ctx.fillStyle = `rgba(255, 190, 90, ${(0.2 * k).toFixed(3)})`; ctx.beginPath(); ctx.moveTo(g.x + lean - 16, top); ctx.lineTo(g.x + lean + 16, top); ctx.lineTo(g.x + GAZE.half, r.floor); ctx.lineTo(g.x - GAZE.half, r.floor); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = `rgba(255, 224, 160, ${(0.75 * k).toFixed(3)})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(g.x, r.floor + 3, GAZE.half, 9, 0, 0, Math.PI * 2); ctx.stroke();
      });
      for (const h of this.hot) {
        const a = Math.min(1, h.t / 0.6); ctx.strokeStyle = `rgba(255, 140, 60, ${a.toFixed(2)})`; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(h.x - 28, h.y + 4); ctx.lineTo(h.x - 12, h.y + 11); ctx.lineTo(h.x, h.y + 4); ctx.lineTo(h.x + 14, h.y + 12); ctx.lineTo(h.x + 28, h.y + 5); ctx.stroke();
        ctx.beginPath(); for (const dx of [-16, 10]) { const w = Math.sin(host.t * 9 + h.x + dx) * 4; ctx.moveTo(h.x + dx, h.y - 6); ctx.quadraticCurveTo(h.x + dx + w, h.y - 16, h.x + dx - w, h.y - 27); } ctx.stroke();
      }
      return;
    }
    this.sparks.draw(ctx);
    const heat = Math.max(...this.runs.map((g) => g.heat)), fan = this.stops();
    // (his feet warm: little marks fly off them, faster and faster; and as he fans himself)
    if (heat > 0.2 || fan) { ctx.strokeStyle = '#ffb347'; ctx.lineWidth = 3; ctx.lineCap = 'round'; const n = fan ? 5 : 1 + Math.floor(heat * 4); ctx.beginPath(); for (let i = 0; i < n; i++) { const a = -Math.PI * (0.15 + (0.7 * (i + 0.5)) / n), q = 30 + 7 * Math.sin(host.t * 16 + i * 2), y = p.y - (fan ? 44 : 14); ctx.moveTo(p.x + Math.cos(a) * q, y + Math.sin(a) * q); ctx.lineTo(p.x + Math.cos(a) * (q + 11), y + Math.sin(a) * (q + 11)); } ctx.stroke(); }
  }
}
export const GAZE_PIECE: PieceKind = { id: 'gaze', start: (stage) => (stage.gazes?.length ? new GazePiece(stage.gazes) : null) };
