import { BOULDER, FLIP } from '/home/user/Sloths-Adventure-/src/game/flipStep.ts';
import { play95 } from '/home/user/Sloths-Adventure-/tools/engine/whole95.ts';
const [bn, be, hn, he, sl] = process.argv.slice(2, 7), N = Number(process.argv[7] ?? 60);
Object.assign(BOULDER.beat, { normal: +bn, easy: +be }); Object.assign(FLIP.hold, { normal: +hn, easy: +he }); Object.assign(BOULDER, { slows: sl.split('/').map(Number) });
const q = (a: number[], u: number) => [...a].sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(a.length * u))];
console.log('##', process.argv.slice(2).join(' '));
for (const s of ['normal', 'easy'] as const) for (const w of (process.argv[8] ?? 'sure,child,late,finger,finger17,impatient,rests').split(',') as any[]) { const all = Array.from({ length: N }, (_, n) => play95(s, w, 11 + 7919 * n)), at: Record<string, number> = {}; for (const p of all) for (const k of p.where) { const z = k[0] === 'r' ? k.replace(/:.*?(B?)$/, '$1') : k.slice(0, 6); at[z] = (at[z] ?? 0) + 1; }
  const L = all.map((p) => p.lost), S = all.filter((p) => p.home).map((p) => p.s); console.log(s.padEnd(6), w.padEnd(9), 'home', S.length, `s ${S.length ? [0.1, 0.5, 0.9].map((u) => q(S, u).toFixed(0)).join('/') : '-'}`, 'falls', q(L, 0.5), q(L, 0.9), `<=3: ${Math.round(100 * L.filter((z) => z <= 3).length / N)}`, Object.entries(at).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, n]) => `${k} ${(n / N).toFixed(2)}`).join(' ')); }
