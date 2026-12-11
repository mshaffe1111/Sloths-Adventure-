/**
 * glint — the FAINT GLINTS on a dark thread and a dark ledge (3-7's piece P1, ENG-37A; the lead's change 12-04: the threads and ledges
 * are ALWAYS THERE, dark; faint glints show them from afar, and Dot's light shows them plainly).
 *
 *   - A thread laid `glints` (thread.ts) or a floor laid `glints` (direct/lay.ts Floor) carries a line of tiny COOL pinpoints: along the
 *     strand, top to tail, and along the ledge's lip. They are drawn over the dark veil (pieces/glintPiece.ts, layer 'glow'), so they read
 *     from a screen away where nothing else shows. They light NOTHING (no hole in the veil, so the light query never counts them).
 *   - Steady: no blink, no twinkle (never 3-6's warm fern glint, which means "the right fern": this is cool and small).
 *   - In a light (the light query at the point, PieceHost.lightAt) they fade out by FERN.litAt, the same edge 3-6's ferns read: there the
 *     thing itself shows plainly through the veil's hole, and a glint on top of it would only be noise.
 * The glints change nothing he can do: the thread is a climb and the ledge solid whether or not a glint shows.
 * Pure: the piece and the tests read these.
 */
import { FERN } from './fernPiece.ts';

export const GLINT = {
  /** one pinpoint every this many px along a thread, and along a ledge's lip */
  threadGap: 34,
  ledgeGap: 44,
  /** a ledge's first and last pinpoint stand this far in from its ends; a lip's pinpoints this far under its top */
  ledgeIn: 12,
  ledgeDown: 3,
  /** each pinpoint drifts this far off its line at most (px), fixed per point: a line of worms, never a ruler */
  jitter: 3,
  /** drawn this big (world px, the soft dot's whole width) and this strong at full dark (0..1) */
  size: 7,
  alpha: 0.62,
  /** cool: a pale blue-green, never the fern glint's warm gold */
  core: 'rgba(214, 246, 255, 1)',
  halo: 'rgba(120, 210, 235, 0.45)',
  /** the light (0..1, the light query) at and under which a glint shows whole; at FERN.litAt and over it, none */
  dim: 0.25,
  litAt: FERN.litAt,
} as const;

export interface GlintPoint {
  x: number;
  y: number;
}

/** a fixed small drift per point (no random: the same stage draws the same glints) */
const drift = (i: number, salt: number): number => {
  const s = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return (s - Math.floor(s) - 0.5) * 2 * GLINT.jitter;
};

/** the pinpoints down a thread (its line x, from its top to its tail) */
export function threadGlints(t: { x: number; top: number; bottom: number }): GlintPoint[] {
  const out: GlintPoint[] = [];
  const n = Math.max(1, Math.floor((t.bottom - t.top) / GLINT.threadGap));
  for (let i = 0; i <= n; i++) out.push({ x: t.x + drift(i, t.x), y: t.top + ((t.bottom - t.top) * i) / n });
  return out;
}

/** the pinpoints along a ledge's lip (its ends, its top) */
export function ledgeGlints(l: { x0: number; x1: number; y: number }): GlintPoint[] {
  const out: GlintPoint[] = [];
  const a = l.x0 + GLINT.ledgeIn, b = l.x1 - GLINT.ledgeIn;
  if (b < a) return [{ x: (l.x0 + l.x1) / 2, y: l.y + GLINT.ledgeDown }];
  const n = Math.max(1, Math.round((b - a) / GLINT.ledgeGap));
  for (let i = 0; i <= n; i++) out.push({ x: a + ((b - a) * i) / n, y: l.y + GLINT.ledgeDown + drift(i, l.x0) * 0.4 });
  return out;
}

/** how much of a glint shows at this light (0..1): whole in the dark, gone by FERN.litAt, where the thing itself shows */
export function glintShow(light: number): number {
  if (light <= GLINT.dim) return 1;
  if (light >= GLINT.litAt) return 0;
  const k = (GLINT.litAt - light) / (GLINT.litAt - GLINT.dim);
  return k * k * (3 - 2 * k);
}
