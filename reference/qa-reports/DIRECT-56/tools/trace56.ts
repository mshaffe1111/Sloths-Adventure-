/** one bot's way through a stretch: npx tsx trace56.ts <bot> <seed> <setting> <x0> <x1> */
import '../../../../src/game/headlessDom.ts';
const [bot, seed, set, a, b] = [process.argv[2], +process.argv[3], process.argv[4] as 'normal' | 'easy', +process.argv[5], +process.argv[6]];
const { firstTimer } = await import('../../../../tools/inspect/firsttimer.ts');
const { CAST_BOTS } = await import('../../../../tools/inspect/castBots.ts');
let n = 0, lines = 0;
const o: any = firstTimer('5-6', seed, (CAST_BOTS as any)[bot][set], { cap: 700, dotSetting: true, onFrame: (sim: any) => {
  n++; const p = sim.p; if (p.x < a || p.x > b || n % +(process.argv[7] ?? 6) || lines++ > 90) return;
  const v = sim.e.w5?.rude?.view; console.log((n / 30).toFixed(1), 'x', p.x.toFixed(0), 'y', p.y.toFixed(0), 'vx', p.vx.toFixed(0), 'vy', p.vy.toFixed(0), p.grounded ? 'G' : '-', 'tugs', v?.tugs.map((t: any) => t.phase).join(','), 'under', v?.under);
} });
console.log(o.end, 'rescues', o.rescues);
