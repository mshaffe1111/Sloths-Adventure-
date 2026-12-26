/** where the time goes, by touch: for each seed the longest stay within `w` px of one place, and what he did there: slow56.ts <bot> <setting> <from-to> [w] */
import '../../../../src/game/headlessDom.ts';
const { firstTimer } = await import('../../../../tools/inspect/firsttimer.ts');
const { CAST_BOTS } = await import('../../../../tools/inspect/castBots.ts');
const [bot, set] = process.argv.slice(2), [a, b] = process.argv[4].split('-').map(Number), W = +(process.argv[5] ?? 150);
for (let seed = a; seed <= b; seed++) {
  const T: Array<[number, number]> = [];
  firstTimer('5-6', seed, (CAST_BOTS as any)[bot][set], { cap: 700, dotSetting: true, realInput: true, knows: ['double', 'jump', 'glide'], onFrame: (s: any) => { T.push([s.t, s.p.x]); } } as any);
  const best: Array<[number, number, number]> = []; let i = 0;
  while (i < T.length) { let j = i; while (j < T.length && Math.abs(T[j][1] - T[i][1]) <= W) j++; best.push([T[Math.min(j, T.length - 1)][0] - T[i][0], T[i][1], T[i][0]]); i = Math.max(i + 1, j); }
  console.log(bot, set, seed, best.sort((p, q) => q[0] - p[0]).slice(0, 4).map((q) => `${q[0].toFixed(1)}s at ${Math.round(q[1])} (t ${q[2].toFixed(0)})`).join(' | '));
}
