import '../../../../src/game/headlessDom.ts';
import { MARKS_56 } from '../../../../src/game/direct/level56.ts';
const { firstTimer } = await import('../../../../tools/inspect/firsttimer.ts');
const { CAST_BOTS } = await import('../../../../tools/inspect/castBots.ts');
const [bot, seed, set] = [process.argv[2], +process.argv[3], (process.argv[4] ?? 'normal') as 'normal' | 'easy'];
const A = MARKS_56[set].at, t = A.map(() => 0); let last = 0;
const o: any = firstTimer('5-6', seed, (CAST_BOTS as any)[bot][set], { cap: 700, dotSetting: true, onFrame: (sim: any) => { let i = A.findIndex((a) => a.x > sim.p.x); i = (i < 0 ? A.length : i) - 1; t[Math.max(0, i)] += 1 / 30; last = sim.p.x; } });
console.log(bot, seed, set, o.end, 'rescues', o.rescues, 'harms', o.harms.length, 'total', t.reduce((a, b) => a + b, 0).toFixed(0), '\n ' + A.map((a, i) => `${a.name.slice(0, 26)}=${t[i].toFixed(1)}`).join(' | '));
