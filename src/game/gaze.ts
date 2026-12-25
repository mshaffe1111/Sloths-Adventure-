/**
 * gaze — THE WARM LOOK (ENG-W9FIRE; World 9): somebody high above looks down, and where he looks the ground gets hot. The look slides to Pokey over a stretch of road. Whoever goes on under it takes it
 * along, and the ground burns his feet: he sits down and fans himself, which costs time, never a heart. Whoever stands still (ducking is standing still) sees it turn away: he is shy. It rests on one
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
  /** going on under it for so long, his feet burn (s); he fans himself so long (s) */
  burns: { normal: 1, easy: 1.4 }, fans: 1.1,
  /** the ground stays hot after it (s) */
  hot: 1.4,
} as const;
export type GazePhase = 'none' | 'comes' | 'on' | 'away';
export interface Gaze { phase: GazePhase; t: number; x: number; still: number; heat: number; /** he has just been let go, or burnt */ fans: number }
export const newGaze = (): Gaze => ({ phase: 'none', t: 9, x: 0, still: 0, heat: 0, fans: 0 });
export function stepGaze(g: Gaze, r: GazeRow, dt: number, him: { x: number; vx: number; grounded: boolean; y: number }, easy: boolean): 'comes' | 'finds' | 'shy' | 'burns' | null {
  g.t += dt; g.fans = Math.max(0, g.fans - dt);
  const here = him.x > r.x0 && him.x < r.x1 && him.y > r.floor - 260 && him.y < r.floor + 20, moves = Math.abs(him.vx) > GAZE.still || !him.grounded;
  if (g.phase !== 'on') g.heat = Math.max(0, g.heat - dt);
  if (g.phase === 'none') { if (!here || g.fans > 0 || g.t < (easy ? GAZE.again.easy : GAZE.again.normal)) return null; g.phase = 'comes'; g.t = 0; g.x = him.x + 380; return 'comes'; }
  if (g.phase === 'away') { g.x += GAZE.away * dt; if (g.t > 0.9) { g.phase = 'none'; g.t = 0; } return null; }
  if (!here) { g.phase = 'away'; g.t = 0; return null; }
  const d = him.x - g.x;
  if (g.phase === 'comes') { g.x += Math.sign(d) * Math.min(Math.abs(d), GAZE.slide * dt); if (Math.abs(d) < GAZE.half * 0.6) { g.phase = 'on'; g.t = 0; g.still = 0; return 'finds'; } return null; }
  g.x += Math.sign(d) * Math.min(Math.abs(d), GAZE.with * dt);
  g.still = moves ? 0 : g.still + dt;
  if (moves && Math.abs(d) < GAZE.half) g.heat += dt;
  if (g.heat >= (easy ? GAZE.burns.easy : GAZE.burns.normal) && him.grounded) { g.heat = 0; g.fans = GAZE.fans; g.phase = 'away'; g.t = 0; return 'burns'; }
  if (g.still >= GAZE.shy || g.t >= GAZE.most) { g.phase = 'away'; g.t = 0; return 'shy'; }
  return null;
}
export function gazeFaults(r: GazeRow, floors: ReadonlyArray<{ x0: number; x1: number; y: number }>): string[] {
  return r.x1 - r.x0 < 260 ? [`the warm look, x ${r.x0}: ${r.x1 - r.x0} px are gone before it finds him`] : floors.some((q) => q.y === r.floor && q.x0 < r.x1 && q.x1 > r.x0) ? [] : [`the warm look, x ${r.x0}: no floor under it`];
}
