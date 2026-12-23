import { CROSS_WATER, CROSS_FIRST, easier, type CrossSpec } from '../../src/game/pictures/cross.ts';
import { cross } from './crossHand.ts';
const N = 300, W = CROSS_WATER;
const mk = (turtle: number, three: number, four: number, giants = 1, rush = true): CrossSpec => ({ ...W, rush: rush ? W.rush : { from: 9, by: 1 }, lanes: W.lanes.map((l) => ({ ...l, beat: l.y === 1 ? turtle : l.y === 2 ? three : l.y === 3 ? four : l.beat * giants })) });
const rg = (s: CrossSpec, y: number, ring: string): CrossSpec => ({ ...s, lanes: s.lanes.map((l) => (l.y === y ? { ...l, ring } : l)) });
const F4 = 'ssss..ssss..', T3 = 'ttt.ttt.ttt.';
const T: Array<[string, CrossSpec]> = [...[1.8, 2.1, 2.3, 2.4, 2.5, 2.7].map((t) => [`slabs of 4 twice, turtles ${t}`, rg(mk(t, 1.4, 1.5), 2, F4)] as [string, CrossSpec]), ...[1.4, 1.55, 1.7].map((t) => [`slabs of 4 twice, t2.4, slabs ${t} ${(t + .1).toFixed(2)}`, rg(mk(2.4, t, t + .1), 2, F4)] as [string, CrossSpec]), ...[1.8, 2.1, 2.4, 2.7].map((t) => [`both: 4 twice, threes, ${t}`, rg(rg(mk(t, 1.4, 1.5), 2, F4), 1, T3)] as [string, CrossSpec]), ['Easy: slabs of 4 twice, t2.4', easier(rg(mk(2.4, 1.4, 1.5), 2, F4))]];
const q = (v: number[], p: number) => [...v].sort((a, b) => a - b)[Math.floor(p * (v.length - 1))];
for (const [n, s] of T) { let o = n.padEnd(30); for (const who of ['sure', 'ordinary', 'child'] as const) { const P = Array.from({ length: N }, (_, k) => cross(s, who, k + 1)); const t = P.map((p) => p.seconds), m = (f: (p: (typeof P)[0]) => number) => (P.reduce((a, p) => a + f(p), 0) / N).toFixed(1); o += ` | ${who} half ${q(t, .5).toFixed(0)}, 9 of 10 ${q(t, .9).toFixed(0)} s, chips ${m((p) => p.chips)}, out ${m((p) => p.outs)}`; } console.log(o); }
