/**
 * 7-2: OFF EVERY STONE, ON PURPOSE, TO EITHER SIDE (DIRECT-52, 12-24; the level check's walk-under rule, levelCheck.ts thinSteps, saw a trap where two climbing stones lie side by side): on the real
 * engine with its real camera, a fresh level for every step. Where he comes down, what it costs him, and how long until a hold is out again within ONE hop over him (95 px).
 *   npx tsx tools/difficulty/off72.ts [first|second] [--easy]        exit 1: from somewhere nothing came
 */
import '../../src/game/headlessDom.ts';
import { chairToy } from '../../src/game/direct/chairsToy.ts';
import { layout72, places72, WALL_TOY_72 } from '../../src/game/direct/level72.ts';
import type { ClimbStonesPiece } from '../../src/game/pieces/climbStonesPiece.ts';

export interface Off { /** it could not be done: a wall stands there */ held: boolean; /** how far down (px) */ down: number; hearts: number; /** seconds till a hold is within a hop; NaN: none came */ hold: number }
export interface Place { x: number; y: number; stone: number; at: number }
export const stonePlaces = (set: 'normal' | 'easy', row: 0 | 1): Place[] => {
  const e = chairToy(WALL_TOY_72, (s) => layout72(s), set).e as unknown as { pieces: Array<{ kind: string }> }, piece = e.pieces.find((q) => q.kind === 'climbStones') as unknown as ClimbStonesPiece;
  return piece.rows[row].stones.flatMap((s, stone) => s.places.map((q, at) => ({ ...q, stone, at })));
};
export function off72(set: 'normal' | 'easy', row: 0 | 1, q: Place, dir: 1 | -1, wait = 8): Off {
  const sim = chairToy(WALL_TOY_72, (s) => layout72(s), set), e = sim.e as unknown as Record<string, unknown> & { pieces: Array<{ kind: string }>; currentStage: { noses?: Array<{ x: number; y: number }>; platforms: Array<{ x: number; y: number; width: number; height: number }> } };
  // (the real camera: a stone sets off only once its next place is on his screen)
  delete e.updateCamera; e.viewCssW = 390; e.viewCssH = 844;
  const piece = e.pieces.find((r) => r.kind === 'climbStones') as unknown as ClimbStonesPiece, price = e.pieces.find((r) => r.kind === 'missFall') as unknown as { log: unknown[] };
  const P = places72(set), W = row ? P.B : P.A, stones = piece.rows[row].stones, runs = piece.runs[row], p = sim.p;
  sim.stand(W.x0 + 40, W.ys.filter((y) => y > q.y).at(-1)!); sim.wait(0.1);
  // (this one where he is to stand; the others wait for him there, each at the lowest of its places over him)
  runs.forEach((r, i) => {
    let at = r.at;
    if (i === q.stone) at = q.at; else stones[i].places.forEach((z, k, l) => { if (z.y < q.y - 8 && (l[at].y >= q.y - 8 || z.y > l[at].y)) at = k; });
    Object.assign(r, { phase: 'rest', t: 0, trod: false, on: false, stir: 0, at, to: at });
  });
  sim.fly(q.x, q.y - 14);
  for (let t = 0; t < 0.6 && !runs[q.stone].on; t += 1 / 30) sim.frame({});
  if (!runs[q.stone].on) throw new Error(`he does not stand on the stone at ${q.x}, ${q.y}`);
  const paid = price.log.length;
  for (let t = 0; t < 3 && !(p.grounded && p.y > q.y + 8); t += 1 / 30) sim.frame(dir < 0 ? { left: true } : { right: true });
  for (let t = 0; t < 2 && !p.grounded; t += 1 / 30) sim.frame({});
  sim.frame({}); sim.frame({});
  const down = Math.round(p.y - q.y), near = (y: number) => y < p.y - 8 && p.y - y <= 95;
  const holds = () => stones.some((s, i) => !s.home && runs[i].phase === 'rest' && near(s.places[runs[i].at].y)) || W.ys.some(near) || (e.currentStage.noses ?? []).some((z) => z.x > W.x0 && z.x < W.x1 && near(z.y))
    || e.currentStage.platforms.some((z) => z.height === 20 && z.x >= W.x0 && z.x + z.width <= W.x1 + 1 && near(z.y));
  let t = 0;
  while (t < wait && !holds()) { sim.frame({}); t += 1 / 30; }
  return { held: down <= 8, down, hearts: price.log.length - paid, hold: holds() ? t : NaN };
}

if (process.argv[1]?.endsWith('off72.ts')) {
  const set = process.argv.includes('--easy') ? 'easy' : 'normal', rows = process.argv.includes('first') ? [0] as const : process.argv.includes('second') ? [1] as const : [0, 1] as const; let bad = 0;
  for (const row of rows) {
    const all = stonePlaces(set, row).flatMap((q) => ([-1, 1] as const).map((d) => ({ q, d, o: off72(set, row, q, d) }))), none = all.filter(({ o }) => Number.isNaN(o.hold));
    bad += none.length;
    console.log(`${set}, ${row ? 'second' : 'first'} wall: ${all.length} times off a stone on purpose, ${all.filter(({ o }) => o.held).length} of them held by a wall; down ${Math.max(...all.map(({ o }) => o.down))} px at the most; a heart ${all.filter(({ o }) => o.hearts).length} times; a hold within one hop ${all.length - none.length} times, after ${Math.max(...all.map(({ o }) => o.hold || 0)).toFixed(1)} s at the latest`);
    for (const { q, d, o } of none) console.log(`  NOTHING CAME: off the stone at ${q.x}, ${q.y} to the ${d < 0 ? 'left' : 'right'}, ${o.down} px down`);
  }
  process.exit(bad ? 1 : 0);
}
