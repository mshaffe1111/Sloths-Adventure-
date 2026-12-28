/** 9-1: WHERE A CHILD'S THUMB STANDS LONGEST (ENG-BOTS2): the seconds in which he gets no further than he has been, by place.  npx tsx tools/inspect/stand91.ts [--runs 24] [--late 0.4] */
import '../../src/game/headlessDom.ts';
import { RealPlay, type Pad } from '../../src/game/realPlay.ts';
import { PEPPER as T } from '../../src/game/direct/stickHarness.ts';
import { childPepper } from '../difficulty/pepperHand.ts';
const arg = (k: string, d: string) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; }, N = Number(arg('runs', '24')), late = Math.round(Number(arg('late', '0')) * 30);
const at: Array<[string, number]> = [['bare feet, the start', 0], ['the high step', T.hot1[0]], ['three on their backs', T.hot2[0]], ['two who breathe', T.rest[0]], ['the first pair against each other', T.restB[0]], ['the wide field', T.restS[0]], ['the rock in the field', 6690], ['who lies before the wall, and the wall', T.block[1]], ['the low roof', T.top[0]], ['the first gap', T.restR[0]], ['two under the rock', T.restQ[0]], ['the gap at 10090', T.gapU[0]], ['the third sleeper', T.gapU[1]], ['one: who is fetched to the wall', T.restU[0]], ['two: the gorge', T.two.rest[0]], ['the pillar', T.pillar.bed[0]], ['the hot pillar, its sleeper', T.bed2.top[0]], ['three: the pair on the stairs', T.three.rest[0]], ['four', T.four.rest[0]], ['down, belly to belly', T.peak[0]], ['the step on the last rock', T.rock[0]], ['the last ride', T.crest[1]]];
const total = new Map<string, number[]>(), stood = new Map<string, number[]>(), times: number[] = [], ends: string[] = []; const proto = RealPlay.prototype as unknown as { frame(p: Pad): void }, frame = proto.frame;
for (let seed = 1; seed <= N; seed++) {
  let far = 0, t = 0, since = 0; const all = new Map<string, number>(), still = new Map<string, number>(), line: Pad[] = [];
  proto.frame = function (this: RealPlay, pad: Pad) { let out = pad; if (late) { line.push(pad); out = line.length > late ? line.shift()! : {}; } frame.call(this, out); t += 1 / 30; const x = this.p.x; if (x > far + 30) { far = x; since = t; } const name = at.filter(([, a]) => far >= a).at(-1)![0]; all.set(name, (all.get(name) ?? 0) + 1 / 30); if (t - since > 1) still.set(name, (still.get(name) ?? 0) + 1 / 30); };
  let q; try { q = childPepper('normal', seed, 'child', 500); } finally { proto.frame = frame; }
  times.push(q.t); if (!q.won) ends.push(String(q.x)); for (const [n] of at) { (total.get(n) ?? total.set(n, []).get(n)!).push(all.get(n) ?? 0); (stood.get(n) ?? stood.set(n, []).get(n)!).push(still.get(n) ?? 0); }
}
const mid = (a: number[]) => [...a].sort((x, y) => x - y)[a.length >> 1], avg = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length;
console.log(`9-1 normal, child${late ? `, ${late / 30} s late` : ''}: through ${N - ends.length}/${N}, ${mid(times).toFixed(0)} s (${Math.min(...times).toFixed(0)} to ${Math.max(...times).toFixed(0)})${ends.length ? `, stopped at ${ends}` : ''}`);
for (const [n, x] of [...at].sort((a, b) => avg(stood.get(b[0])!) - avg(stood.get(a[0])!)).slice(0, 9)) console.log(`   ${n.padEnd(38)} from x ${x}: gets no further ${avg(stood.get(n)!).toFixed(1)} s on average (middle ${mid(stood.get(n)!).toFixed(1)}, most ${Math.max(...stood.get(n)!).toFixed(0)}); there in all ${avg(total.get(n)!).toFixed(1)} s`);
