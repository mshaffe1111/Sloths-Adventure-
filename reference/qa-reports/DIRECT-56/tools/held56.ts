/** what holds a bot at a place: held56.ts <bot> <seed> <setting> <x0> <x1> [every n frames] : his x, y, pad, and the tugs' state there */
import '../../../../src/game/headlessDom.ts';
const { firstTimer } = await import('../../../../tools/inspect/firsttimer.ts');
const { CAST_BOTS } = await import('../../../../tools/inspect/castBots.ts');
const [bot, seed, set, x0, x1, n] = [process.argv[2], +process.argv[3], process.argv[4], +process.argv[5], +process.argv[6], +(process.argv[7] ?? 6)];
let k = 0, last = '';
const o: any = firstTimer('5-6', seed, (CAST_BOTS as any)[bot][set], { cap: 700, dotSetting: true, onFrame: (s: any) => {
  const p = s.p; if (p.x < x0 || p.x > x1) return; k++;
  const g = s.e.w5?.rude?.view?.tugs?.[0], fl = s.e.w5?.rude?.view?.thirsty?.[0], line = `${p.x.toFixed(0)},${(p.y + p.height).toFixed(0)} ${p.grounded ? 'g' : 'a'} vx${p.vx.toFixed(0)} hp${p.hp} under${s.e.w5?.rude?.view?.under} sat${s.e.w5?.rude?.dozing ? 1 : 0} flower ${fl ? `${fl.drunk} up${(fl.up ?? 0).toFixed?.(1)} near${fl.near.toFixed(1)}` : "-"} tug ${g ? JSON.stringify(g).slice(0, 110) : '-'}`;
  if (k % n === 0 && line !== last) { console.log(s.t.toFixed(1), line); last = line; }
} } as any);
console.log(o.end, 'rescues', o.rescues);
