/**
 * pieces/afarPiece — WHAT STANDS FAR OFF (7-1; laid by DIRECT-64, painted by SCOUT-W6 and ART-W6, reference/art/w7-covers/sleeper.py): 7-7's great hand asleep in the roots of an old broken tree (it was a calm face in a tree, too near a famous holy one: the lead, 12-24), and a window with a ring of stone chairs far below, which
 * is 7-3's. Both out of paint the game owns (far71.webp; how it is made: reference/art/w7-asks/far.py). Behind the ground and every floor; nothing to touch, nothing that moves but the sleeper's slow breath.
 */
import AT from '../../assets/w7/far71.json' with { type: 'json' };
import { drawLineBack, type LineBack } from '../courtWall.ts';
import { PartSheet, type Part } from '../partSheet.ts';
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';

/** `x`, `y`: its middle and its foot, as they stand when the picture's middle is at `x`; `par`: how much of the camera's way it goes along with (0: it stands in the world) */
export interface Afar { what: 'sleeper' | 'chairs'; x: number; y: number; par: number; from: number; to: number; /** only with his feet as high as this (a y): what he must not see from below */ over?: number }
export const AFAR_URL = new URL('../../assets/w7/far71.webp', import.meta.url).href;
export const AFAR_PARTS = AT as unknown as Record<string, Part>;
/** (s) it comes and goes softly where he comes into its stretch and leaves it, never at a cut */
const FADE = 0.7;

export function afarFaults(q: Afar): string[] {
  const at = `the far ${q.what} at x ${q.x}`;
  return [...(q.par >= 0 && q.par < 1 ? [] : [`${at}: par ${q.par} is not 0 to 1`]), ...(q.from < q.to && q.x >= q.from - 400 && q.x <= q.to + 400 ? [] : [`${at}: seen from ${q.from} to ${q.to}, not where it stands`])];
}
/** does he see it from where he stands (his feet at y) */
export const seesAfar = (q: Afar, x: number, y: number): boolean => x >= q.from && x <= q.to && (q.over === undefined || y <= q.over + 4);

export class AfarPiece implements StagePiece {
  readonly kind = 'afar';
  readonly layers: readonly PieceLayer[] = ['under'];
  private readonly sheet = new PartSheet(AFAR_URL, AFAR_PARTS, 'afar');
  /** how much of each is to be seen, 0..1 */
  readonly shown: number[];
  /** a window hangs in no air: the old wall it is in */
  private readonly walls: Array<LineBack | null>;
  constructor(private readonly rows: readonly Afar[]) {
    this.sheet.load(); this.shown = rows.map(() => 0);
    this.walls = rows.map((q) => (q.what === 'chairs' ? { x: q.x - 176, y: q.y - 196, w: 352, h: 236, seed: Math.round(q.x), worn: 0.12, gone: true } : null));
  }
  step(dt: number, host: PieceHost) { const p = host.player; this.rows.forEach((q, i) => { this.shown[i] = Math.max(0, Math.min(1, this.shown[i] + (seesAfar(q, p.x, p.y) ? dt : -dt) / FADE)); }); }
  draw(c: CanvasRenderingContext2D, _layer: PieceLayer, host: PieceHost) {
    if (!this.sheet.load()) return;
    const v = host.view, mid = v.x + v.w / 2, was = c.globalAlpha;
    this.rows.forEach((q, i) => {
      const u = this.shown[i], x = q.x + (mid - q.x) * q.par; if (u <= 0 || x + 240 < v.x || x - 240 > v.x + v.w) return;
      c.globalAlpha = was * u * u * (3 - 2 * u); const w = this.walls[i]; if (w) drawLineBack(c, w);
      const b = q.what === 'sleeper' ? 0.006 * Math.sin(host.t * 0.9) : 0; this.sheet.put(c, q.what, x, q.y, 1 + b * 0.5, 1 + b); c.globalAlpha = was;
    });
  }
}
export const AFAR_PIECE: PieceKind = { id: 'afar', start: (stage) => (stage.afar?.length ? new AfarPiece(stage.afar) : null) };
