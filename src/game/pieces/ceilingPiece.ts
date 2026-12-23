/**
 * pieces/ceilingPiece — CEILINGS THAT STOP HIS HEAD (ceilingStone.ts has the rules; direct/lay.ts Beat.ceilings lays them; ENG-W6LIGHTS) on the piece hook. A face stone hears a knock or a tread
 * and opens a breath later; opened, it stays so for the whole stage, a lost life and a flag too: nothing he has opened is ever asked of him again. It never hurts him, and names no stage.
 */
import { sound } from '../audio.ts';
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import type { Platform } from '../types.ts';
import { breathNow } from '../faceStone.ts';
import { CEIL, holdHim, isShut, kindsOf, newStone, stepStone, stoneLeft, type CeilingEvent, type CeilingRow, type CeilingStone } from '../ceilingStone.ts';
import { drawCeiling, drawLid } from '../ceilingArt.ts';

/** a row as the stage holds it: each stone's middle and its two rims, as platforms */
export interface CeilingLaid { row: CeilingRow; ids: Array<{ mid: number; rims: [number, number] }> }
type Put = (p: { x: number; y: number; width: number; height: number }) => number;
export function layCeiling(r: CeilingRow, put: Put): CeilingLaid {
  const rim = (CEIL.w - CEIL.hole) / 2, one = (x: number, width: number) => put({ x, y: r.y, width, height: CEIL.thick });
  return { row: r, ids: kindsOf(r).map((_, i) => { const x = stoneLeft(r, i); return { mid: one(x + rim, CEIL.hole), rims: [one(x, rim), one(x + CEIL.w - rim, rim)] }; }) };
}
/** the moments a line may wait on */
export const CEILING_MOMENTS = { bump: 'ceiling:bump', knock: 'ceiling:knock', open: 'ceiling:open' } as const;

export class CeilingPiece implements StagePiece {
  readonly kind = 'ceiling';
  readonly layers: readonly PieceLayer[] = ['world'];
  readonly rows: Array<{ laid: CeilingLaid; stones: CeilingStone[]; mids: Platform[]; ids: Map<number, number> }>;
  readonly log: Array<{ t: number; row: number; stone: number; what: Exclude<CeilingEvent, null> }> = [];
  private was: { x: number; y: number } | null = null;
  /** the stone his head came up at since the last step */
  private knocked: { row: number; stone: number } | null = null;
  /** the stone he stands on, row and place, so a tread is once */
  private on = '';

  constructor(stage: GeneratedStage) {
    const by = (id: number) => stage.platforms.find((q) => q.id === id) as Platform;
    this.rows = (stage.ceilings ?? []).map((laid) => ({ laid, stones: kindsOf(laid.row).map(newStone), mids: laid.ids.map((q) => by(q.mid)), ids: new Map(laid.ids.flatMap((q, i) => [q.mid, ...q.rims].map((id) => [id, i] as const))) }));
    this.place();
  }
  private place() { for (const r of this.rows) r.mids.forEach((q, i) => { q.broken = !isShut(r.stones[i]); }); }

  step(dt: number, host: PieceHost) {
    const p = host.player, breath = breathNow(host.easy);
    let on = '';
    this.rows.forEach((r, k) => {
      const f = r.laid.row, knocked = this.knocked?.row === k ? this.knocked.stone : -1;
      let trod = -1;
      // (he treads on it: the one under his middle)
      if (p.grounded && r.ids.has(host.standingOnId)) { const i = Math.max(0, Math.min(r.stones.length - 1, Math.floor((p.x - f.x) / CEIL.w))); on = `${k}:${i}`; if (on !== this.on) trod = i; }
      r.stones.forEach((s, i) => {
        const ev = stepStone(s, dt, i === knocked ? 'knock' : i === trod ? 'tread' : null, breath);
        if (!ev) return;
        this.log.push({ t: host.t, row: k, stone: i, what: ev });
        if (ev === 'heard' || ev === 'blink') { sound.playStoneHears(); if (ev === 'heard') host.moment?.(CEILING_MOMENTS.knock); }
        else if (ev === 'bump') { sound.playRock(); host.moment?.(CEILING_MOMENTS.bump); }
        else { sound.playPuzzle('lift'); host.shake(0.12); host.moment?.(CEILING_MOMENTS.open); }
      });
    });
    this.on = on;
    this.knocked = null;
    // (where the last step left him, floors read and all: he moves after this)
    this.was = { x: p.x, y: p.y };
    this.place();
  }
  /** he has moved: out of the stone with him. (Set down somewhere else since the last step, he came from nowhere: he is where he is) */
  rock(host: PieceHost) {
    const p = host.player, far = !this.was || Math.hypot(p.x - this.was.x, p.y - this.was.y) > 80, was = far ? { x: p.x, y: p.y } : this.was!;
    if (!p.climbing && !p.hanging && !p.isVineSwinging) this.rows.forEach((r, k) => {
      const f = r.laid.row;
      if (p.x < f.x - 40 || p.x > f.x + r.stones.length * CEIL.w + 40) return;
      const q = holdHim(f, r.stones, p, was);
      if (!q) return;
      p.x = q.x; p.y = q.y; p.vx = q.vx; p.vy = q.vy;
      if (q.knocked >= 0) this.knocked = { row: k, stone: q.knocked };
    });
  }
  /** put back: what is open stays open; one that was drawing its breath opens all the same */
  respawn() { this.was = null; this.on = ''; this.place(); }

  draw(ctx: CanvasRenderingContext2D, _layer: PieceLayer, host: PieceHost) {
    const v = host.view, x0 = v.x - 60, x1 = v.x + v.w / v.zoom + 60, y0 = v.y - 160, y1 = v.y + v.h / v.zoom + 60, breath = breathNow(host.easy);
    for (const r of this.rows) {
      const f = r.laid.row;
      if (f.x > x1 || f.x + r.stones.length * CEIL.w < x0 || f.y < y0 || f.y > y1) continue;
      r.stones.forEach((s, i) => { if (s.kind === 'F' && !isShut(s)) drawLid(ctx, stoneLeft(f, i), f.y, s, host.player); });
      drawCeiling(ctx, f, r.stones, breath, host.player);
    }
  }
}
export const CEILING_PIECE: PieceKind = { id: 'ceiling', start: (stage) => (stage.ceilings?.length ? new CeilingPiece(stage) : null) };
