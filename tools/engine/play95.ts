// 9-5 WHOLE, PLAYED WITH NO SCREEN by the hands of hand95.ts: how long it takes, what is lost and where.
//   npx tsx tools/engine/play95.ts [plays] [hands, by commas: sure,child,late,finger,finger17,impatient,rests,blind,right; or all] [easy] [--help 3: as after so many misses from the first step] [--each] [--tell]
import { HANDS95 } from './hand95.ts';
import { play95, type Any95 } from './whole95.ts';
const has = (k: string) => process.argv.includes(k), N = Number(process.argv[2] ?? 20), s = has('easy') ? 'easy' : 'normal', help = has('--help') ? Number(process.argv[process.argv.indexOf('--help') + 1]) : 0;
const who = process.argv[3] === 'all' || !process.argv[3] ? ([...Object.keys(HANDS95), 'blind', 'right'] as Any95[]) : (process.argv[3].split(',') as Any95[]);
const q = (a: number[], u: number) => [...a].sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(a.length * u))];
for (const w of who) {
  const all = Array.from({ length: N }, (_, n) => play95(s, w, 11 + 7919 * n, { tell: has('--tell'), help, longest: w === 'blind' || w === 'right' ? 600 : 900 })), L = all.map((p) => p.lost), at: Record<string, number> = {};
  for (const p of all) for (const k of p.where) { const z = k[0] === 'r' ? k.replace(/:.*?(B?)$/, '$1') : k; at[z] = (at[z] ?? 0) + 1; }
  if (has('--each')) all.forEach((p, n) => console.log(n, p.home ? 'HOME' : p.over ? 'OVER' : 'NOT HOME', p.s.toFixed(0), 's, lost', p.lost, p.where.join(' '), '|', p.parts.map((z) => z.toFixed(0)).join(' ')));
  const S = all.filter((p) => p.home).map((p) => p.s);
  console.log(`${s}${help ? `, helped ${help}` : ''}, ${w.padEnd(9)} home ${all.filter((p) => p.home).length} of ${N}${S.length ? `; half in ${q(S, 0.5).toFixed(0)} s, 1 of 10 under ${q(S, 0.1).toFixed(0)}, 9 of 10 in ${q(S, 0.9).toFixed(0)}` : ''}; falls half ${q(L, 0.5)}, 9 of 10 ${q(L, 0.9)}, 3 or fewer ${Math.round((100 * L.filter((z) => z <= 3).length) / N)} of 100; a play: ${Object.entries(at).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${(n / N).toFixed(2)}`).join(' ')}`);
}
