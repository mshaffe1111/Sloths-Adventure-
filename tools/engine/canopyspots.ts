/** where the draw check stands in 9-3 (canopyboot.ts): each stretch of branch, and on each insect the steps where most is drawn at once: `npx tsx tools/engine/canopyspots.ts` prints PERF_SPOT_AT */
import { level93Layout, S93 as T } from '../../src/game/direct/level93.ts';
import { STICK } from '../../src/game/stickInsect.ts';
const rows = level93Layout('normal').beats.flatMap((b) => b.sticks ?? []), B = rows[1];
const on = (x: number, steps: readonly string[], want: string) => { const k = steps.indexOf(want); return `${x + k * STICK.stride + 150}:${T.y}`; };
export const canopySpots = (): string[] => [`420:${T.y}`, `1100:${T.y}`, `3000:${T.high}`, `4060:${T.y}`, `5300:${T.y}`, on(T.sA[0], rows[0].steps, 'over'), on(T.sB[0], B.steps, 'hat'), on(T.sB[0], B.steps, 'both'), `11300:${T.y}`, on(B.next!.x, B.next!.steps, 'both'), on(B.next!.x, B.next!.steps, 'tail'), `${T.flame - 40}:${T.y}`];
if (process.argv[1]?.endsWith('canopyspots.ts')) console.log(canopySpots().join(','));
