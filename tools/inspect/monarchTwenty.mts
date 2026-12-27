/**
 * HOW HARD IS SHE? (8-10; DIRECT-65) npx tsx tools/inspect/monarchTwenty.mts [plays=20] [normal|easy]: whole plays, the three rounds one after the other on the real engine, by an ordinary hand that does not know the fight.
 * What is ASSUMED of it, for nobody has measured one: 0.3 s late, give or take 0.1; it begins up to 25 px off; her first visit it only looks. The next it still gets wrong every second time (its thumb stays on), and from then
 * on every tenth. It lets go at the second feather, the third, or waits for white (four times in ten, once it has a page). By her in round two it stands about up to 2 s. In round three it goes for the stop after her next.
 */
import '../../src/game/headlessDom.ts';
import { monarchPlay, monarchThree, monarchTwo } from '../../src/game/monarchPlays.ts';
const N = +(process.argv[2] ?? 20), set = (process.argv[3] ?? 'normal') as 'normal' | 'easy', rows: Array<{ hearts: number[]; tries: number[]; t: number[]; won: boolean }> = [];
for (let k = 1; k <= N; k++) {
  let seed = k * 7919; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const visit = (first: boolean, second: boolean, page: boolean, none: number, white: number) => { const late = 0.2 + 0.2 * rnd(); if (first || rnd() < (second ? 0.5 : 0.1)) return { at: none, late }; const r = rnd(); return page && r < 0.4 ? { at: 3, late: late + white } : { at: r < 0.65 ? 2 : 3, late }; };
  const h1 = { at: 0, late: 0.3, wobble: 0.05, seed, shut: 2.2, climbs: true }; let c1 = -1; const a = monarchPlay(h1, set, 200, (_t, m) => { if (m.count.comes !== c1) { c1 = m.count.comes; Object.assign(h1, visit(c1 <= 1, c1 === 2, m.pages > 0, 0, 0.8)); } });
  const h2 = { at: 9, late: 0.3, slop: 25, seed, dawdles: 0, far: false }; let c2 = -1; const b = monarchTwo(h2, set, 200, (_t, m) => { if (m.count.comes !== c2) { c2 = m.count.comes; Object.assign(h2, visit(false, c2 === 1, m.pages > 0, 9, 0.8), { dawdles: 2 * rnd() }); } });
  const h3 = { at: 9, late: 0.3, on: 1 }; let c3 = -1, nth = 0; const c = monarchThree(h3, set, 200, (_t, m) => { const n = m.pages * 10 + m.count.taken + +m.spared; if (n !== c3) { const f = c3 < 0; c3 = n; const v = visit(f, ++nth === 2, m.pages > 0, 9, 0); Object.assign(h3, v.at === 3 && m.pages > 0 && rnd() < 0.4 ? { ...v, at: 4 } : v); } });
  rows.push({ hearts: [a.hurts, b.hurts, c.hurts], tries: [a.comes, b.comes, c.log.filter((e) => e.what === 'beside' || e.what === 'taken' || e.what === 'stands').length], t: [a.t, b.t, c.t], won: a.won && b.won && c.won });
}
const sum = (q: number[]) => q.reduce((x, y) => x + y, 0), mean = (q: number[]) => (sum(q) / q.length).toFixed(1), all = rows.map((r) => sum(r.hearts)).sort((x, y) => x - y);
console.log(set, 'won', rows.filter((r) => r.won).length, 'of', N, '| hearts a play', mean(all), 'in the middle', all[N >> 1], 'least', all[0], 'most', all.at(-1), '| whole lives lost (5 in one round)', rows.filter((r) => r.hearts.some((q) => q >= 5)).length);
for (const i of [0, 1, 2]) console.log('  round', i + 1, 'hearts', mean(rows.map((r) => r.hearts[i])), 'most', Math.max(...rows.map((r) => r.hearts[i])), 'visits', mean(rows.map((r) => r.tries[i])), 'time', mean(rows.map((r) => r.t[i])), 's');
