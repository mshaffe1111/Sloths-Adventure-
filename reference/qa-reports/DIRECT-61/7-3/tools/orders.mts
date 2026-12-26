/**
 * EVERY ORDER OF THE CHAIRS, both carvings of 7-3, both settings (DIRECT-61; the lead, 12-23: "does each one get through in fair tries since the landing stands there?"). Hands: tools/difficulty/crossHand.ts.
 * The second carving's right corner chair keeps its back to him till the other four are filled, so 24 of the 120 orders can be filled as wished. In the other 96 he wants the corner too soon:
 *   sees    he sees its back and takes the next one he wants
 *   once    he rides all the way over to it, finds it closed, and knows it from then on
 *   rides   he does that again with every one he carries
 *   npx tsx reference/qa-reports/DIRECT-61/7-3/tools/orders.mts [runs an order, 20]
 */
import { CROSS_FIRST, CROSS_WATER, CrossGame, easier, type CrossSpec } from '../../../../../src/game/pictures/cross.ts';
import { crossHand } from '../../../../../tools/difficulty/crossHand.ts';
const N = Number(process.argv[2] ?? 20), DT = 1 / 30, CAP = 400;
const perms = (v: number[]): number[][] => (v.length < 2 ? [v] : v.flatMap((x) => perms(v.filter((y) => y !== x)).map((p) => [x, ...p])));
function play(spec: CrossSpec, who: 'sure' | 'ordinary' | 'child', seed: number, wish: number[], how: 'sees' | 'once' | 'rides') {
  const g = new CrossGame(spec, seed), now: number[] = [], left = [...wish], hand = crossHand(g, who, seed, now); let t = 0, outs = 0, most = 0, rode = 0, off = -1;
  for (; t < CAP && !g.done; t += DT) {
    const n = g.squares.length, open = left.filter((c) => !g.filled(c));
    // (what he is after now: the first he wishes, but for one he knows is closed)
    now[n] = open.find((c) => !(g.turned(c) && (how === 'sees' || off === n || (how === 'once' && off >= 0)))) ?? open[0];
    if (how !== 'sees' && off !== n && !(how === 'once' && off >= 0) && g.turned(now[n]) && g.him.y === 1 && g.him.x === now[n] && g.him.hop >= 1) { off = n; rode++; now[n] = open.find((c) => !g.turned(c))!; }
    for (const e of g.step(DT, hand(DT))) if (e === 'put-out') outs++;
    most = Math.max(most, g.chips);
  }
  return { done: g.done, t, chips: g.hurt, outs, rode, got: g.squares.map((q) => q.x) };
}
const mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length, all = perms([0, 2, 4, 6, 8]);
for (const [name, spec] of [['first', CROSS_FIRST], ['second', CROSS_WATER]] as const) for (const [set, s] of [['normal', spec], ['easy', easier(spec)]] as const) for (const who of ['sure', 'ordinary', 'child'] as const)
  for (const how of (name === 'first' ? ['sees'] : ['sees', 'once', 'rides']) as Array<'sees' | 'once' | 'rides'>) for (const [part, orders] of (name === 'first' ? [['all 120', all]] : how === 'sees' ? [['24 as wished', all.filter((o) => o[4] === 8)]] : [['96 too soon', all.filter((o) => o[4] !== 8)]]) as Array<[string, number[][]]>) {
    const rows = orders.map((o) => { const q = Array.from({ length: N }, (_, k) => play(s, who, k + 1, o, how)); return { o: o.join(''), undone: q.filter((p) => !p.done).length, t: q.map((p) => p.t).sort((a, b) => a - b)[N >> 1], long: Math.max(...q.map((p) => p.t)), chips: mean(q.map((p) => p.chips)), outs: mean(q.map((p) => p.outs)), rode: mean(q.map((p) => p.rode)) }; });
    const w = rows.reduce((a, b) => (b.outs > a.outs ? b : a)), slow = rows.reduce((a, b) => (b.t > a.t ? b : a));
    console.log(`${name.padEnd(6)} ${set.padEnd(6)} ${who.padEnd(8)} ${how.padEnd(5)} ${part.padEnd(12)}: not done ${rows.reduce((a, r) => a + r.undone, 0)} of ${rows.length * N}; middle ${mean(rows.map((r) => r.t)).toFixed(0)} s, slowest order ${slow.o} ${slow.t.toFixed(0)} s, longest run ${Math.max(...rows.map((r) => r.long)).toFixed(0)}; chips ${mean(rows.map((r) => r.chips)).toFixed(1)}; put out ${mean(rows.map((r) => r.outs)).toFixed(2)} a run, worst order ${w.o} ${w.outs.toFixed(2)}${how !== 'sees' ? `; rode to the closed chair ${mean(rows.map((r) => r.rode)).toFixed(1)}` : ''}`);
  }
