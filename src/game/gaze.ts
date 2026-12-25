/**
 * gaze — THE WARM LOOK (ENG-W9FIRE; World 9): somebody high above looks down, and where he looks the ground gets hot. The look slides to Pokey over a stretch of road. Whoever goes on under it takes it
 * along, and the ground under him is hot (heatGround.ts: he hops, he is slower, and if he will not stop he sits down and fans himself): it costs time, never a heart. Whoever stands still (ducking is standing still) sees it turn away: he is shy. It rests on one
 * place no longer than two seconds, whatever he does. Pure rules: run by pieces/gazePiece.ts, laid by direct/lay.ts Beat.gazes.
 */
export interface GazeRow { /** the stretch it looks at */ x0: number; x1: number; floor: number }
export const GAZE = {
  /** half as wide as this (px); it slides so fast, and with him so fast (px/s); away faster */
  half: 74, slide: 330, with: 250, away: 520,
  /** he moves faster than this (px/s), or he is still */
  still: 40,
  /** still for so long, it turns away (s); and it never rests longer than this */
  shy: 0.5, most: 2,
  /** it comes again after this (s) */
  again: { normal: 2.4, easy: 3.2 },
  /** who goes on under it gets hotter by this much a second on top of what the ground does: two seconds of it are the top, and he sits */
  warms: { normal: 0.1, easy: 0.02 },
} as const;
export type GazePhase = 'none' | 'comes' | 'on' | 'away';
export interface Gaze { phase: GazePhase; t: number; x: number; still: number; /** he goes on under it now */ goes: boolean }
export const newGaze = (): Gaze => ({ phase: 'none', t: 9, x: 0, still: 0, goes: false });
export function stepGaze(g: Gaze, r: GazeRow, dt: number, him: { x: number; vx: number; grounded: boolean; y: number; /** he sits and fans himself: it has seen enough */ sits?: boolean }, easy: boolean): 'comes' | 'finds' | 'shy' | 'burns' | null {
  g.t += dt; g.goes = false;
  const here = him.x > r.x0 && him.x < r.x1 && him.y > r.floor - 260 && him.y < r.floor + 20, moves = Math.abs(him.vx) > GAZE.still || !him.grounded;
  if (g.phase === 'none') { if (!here || him.sits || g.t < (easy ? GAZE.again.easy : GAZE.again.normal)) return null; g.phase = 'comes'; g.t = 0; g.x = him.x + 380; return 'comes'; }
  if (g.phase === 'away') { g.x += GAZE.away * dt; if (g.t > 0.9 && !him.sits) { g.phase = 'none'; g.t = 0; } return null; }
  if (!here) { g.phase = 'away'; g.t = 0; return null; }
  const d = him.x - g.x;
  if (g.phase === 'comes') { g.x += Math.sign(d) * Math.min(Math.abs(d), GAZE.slide * dt); if (Math.abs(d) < GAZE.half * 0.6) { g.phase = 'on'; g.t = 0; g.still = 0; return 'finds'; } return null; }
  g.x += Math.sign(d) * Math.min(Math.abs(d), GAZE.with * dt);
  g.still = moves ? 0 : g.still + dt;
  g.goes = moves && Math.abs(d) < GAZE.half;
  if (him.sits) { g.phase = 'away'; g.t = 0; return 'burns'; }
  if (g.still >= GAZE.shy || g.t >= GAZE.most) { g.phase = 'away'; g.t = 0; return 'shy'; }
  return null;
}
export function gazeFaults(r: GazeRow, floors: ReadonlyArray<{ x0: number; x1: number; y: number }>): string[] {
  return r.x1 - r.x0 < 260 ? [`the warm look, x ${r.x0}: ${r.x1 - r.x0} px are gone before it finds him`] : floors.some((q) => q.y === r.floor && q.x0 < r.x1 && q.x1 > r.x0) ? [] : [`the warm look, x ${r.x0}: no floor under it`];
}
