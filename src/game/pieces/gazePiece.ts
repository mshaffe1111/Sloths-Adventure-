/**
 * pieces/gazePiece — THE WARM LOOK on the piece hook (gaze.ts has the rules; ENG-W9FIRE). The ground it rests on is hot by World 9's own heat
 * (PieceHost.heat: ENG-W9HEAT's piece draws it, slows him and sits him down; a level that has a look lays `hot: []`): the price is time. It names no stage.
 */
import { inEmber, paintLook } from '../emberPaint.ts';
import { sound } from '../audio.ts';
import { GAZE, newGaze, stepGaze, type Gaze, type GazeRow } from '../gaze.ts';
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';

export const GAZE_MOMENTS = { finds: 'gaze:finds', shy: 'gaze:shy', burns: 'gaze:burns' } as const;
export class GazePiece implements StagePiece {
  readonly kind = 'gaze';
  readonly layers: readonly PieceLayer[] = ['world'];
  readonly runs: Gaze[];
  readonly log: Array<{ t: number; what: 'comes' | 'finds' | 'shy' | 'burns'; row: number }> = [];
  readonly heard: string[] = [];
  constructor(readonly rows: readonly GazeRow[]) { this.runs = rows.map(newGaze); }
  private say(name: string, play: () => void) { this.heard.push(name); play(); }
  step(dt: number, host: PieceHost) {
    const p = host.player;
    this.rows.forEach((r, i) => {
      const g = this.runs[i], heat = host.heat?.() ?? null, ev = stepGaze(g, r, dt, { x: p.x, y: p.y, vx: p.vx, grounded: p.grounded, sits: heat?.sits }, host.easy);
      if (g.phase === 'on') { heat?.hotNow(g.x - GAZE.half, g.x + GAZE.half, r.floor); if (g.goes) heat?.warmHim(dt * (host.easy ? GAZE.warms.easy : GAZE.warms.normal)); }
      // (where he sat down the ground stays hot till he is up again: the look has gone, his feet have not cooled)
      else if (heat?.sits && g.phase === 'away') heat.hotNow(p.x - 40, p.x + 40, r.floor);
      if (!ev) return;
      this.log.push({ t: host.t, what: ev, row: i });
      if (ev === 'comes') return;
      if (ev === 'finds') this.say('finds', () => sound.playStoneSighs(0.6));
      else if (ev === 'shy') this.say('shy', () => sound.playWhoosh());
      host.moment?.(GAZE_MOMENTS[ev]);
    });
  }
  respawn() { this.rows.forEach((_, i) => { this.runs[i] = newGaze(); }); }
  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    const v = host.view;
    if (layer !== 'world') return;
    {
      this.rows.forEach((r, i) => {
        const g = this.runs[i];
        if (g.phase === 'none' || g.x < v.x - 200 || g.x > v.x + v.w + 200) return;
        // (a beam from high above: narrow at the top, a warm patch on the ground, its rim drawn: told by its shape)
        const k = g.phase === 'away' ? Math.max(0, 1 - g.t / 0.7) : g.phase === 'comes' ? Math.min(1, g.t * 4) : 1, top = v.y - 20, lean = 190;
        if (inEmber()) { paintLook(ctx, g.x, r.floor, top, lean, GAZE.half, k); return; }
        ctx.fillStyle = `rgba(255, 190, 90, ${(0.2 * k).toFixed(3)})`; ctx.beginPath(); ctx.moveTo(g.x + lean - 16, top); ctx.lineTo(g.x + lean + 16, top); ctx.lineTo(g.x + GAZE.half, r.floor); ctx.lineTo(g.x - GAZE.half, r.floor); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = `rgba(255, 224, 160, ${(0.75 * k).toFixed(3)})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(g.x, r.floor + 3, GAZE.half, 9, 0, 0, Math.PI * 2); ctx.stroke();
      });
    }
  }
}
export const GAZE_PIECE: PieceKind = { id: 'gaze', start: (stage) => (stage.gazes?.length ? new GazePiece(stage.gazes) : null) };
