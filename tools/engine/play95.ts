// 9-5 WHOLE, PLAYED WITH NO SCREEN by the hands of hand95.ts: how long it takes, what is lost and where.
//   npx tsx tools/engine/play95.ts [plays] [sure|child] [easy] [--tell]
import { play95 } from './whole95.ts';
const N = Number(process.argv[2] ?? 5), sure = process.argv.includes('sure'), s = process.argv.includes('easy') ? 'easy' : 'normal', all: ReturnType<typeof play95>[] = [];
for (let n = 0; n < N; n++) {
  const p = play95(s, sure, 11 + 7919 * n, process.argv.includes('--tell')); all.push(p);
  if (n < 6 || !p.home) console.log(p.home ? 'HOME' : 'NOT HOME', p.s.toFixed(0), 's, lost', p.lost, p.where.join(' '), '| parts', p.parts.map((q) => q.toFixed(0)).join(' '), '| petals', p.petals);
}
const q = (a: number[], u: number) => [...a].sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(a.length * u))], S = all.map((p) => p.s), L = all.map((p) => p.lost);
console.log(`${s}, ${sure ? 'sure' : 'child'}: home ${all.filter((p) => p.home).length} of ${N}; half in ${q(S, 0.5).toFixed(0)} s, 9 of 10 in ${q(S, 0.9).toFixed(0)}; lost half ${q(L, 0.5)}, 9 of 10 ${q(L, 0.9)}; parts (half) ${all[0].parts.map((_, i) => q(all.map((p) => p.parts[i] ?? 0), 0.5).toFixed(0)).join(' ')}`);
