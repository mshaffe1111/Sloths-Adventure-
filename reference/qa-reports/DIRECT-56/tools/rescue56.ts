/** where one bot was helped: a jump of his x forward with no hop, or the runner's own record: rescue56.ts <bot> <seed> <setting> */
import '../../../../src/game/headlessDom.ts';
const { firstTimer } = await import('../../../../tools/inspect/firsttimer.ts');
const { CAST_BOTS } = await import('../../../../tools/inspect/castBots.ts');
const [bot, seed, set] = [process.argv[2], +process.argv[3], process.argv[4] as 'normal' | 'easy'];
let px = 0, py = 0, hp = 5; const log: string[] = [];
const o: any = firstTimer('5-6', seed, (CAST_BOTS as any)[bot][set], { cap: 700, dotSetting: true, onFrame: (sim: any) => { const p = sim.p;
  if (Math.abs(p.x - px) > 40 && px) log.push(`t ${sim.t.toFixed(1)} moved ${px.toFixed(0)},${py.toFixed(0)} -> ${p.x.toFixed(0)},${p.y.toFixed(0)} hp ${p.hp}`); if (p.hp !== hp) log.push(`t ${sim.t.toFixed(1)} hp ${hp} -> ${p.hp} at ${p.x.toFixed(0)},${p.y.toFixed(0)}`);
  px = p.x; py = p.y; hp = p.hp; } } as any);
console.log(log.join('\n')); for (const k of Object.keys(o)) { const v = JSON.stringify(o[k]); if (v && v.length < 900 && !/^(\[\]|0|null|\{\})$/.test(v)) console.log(k, v.slice(0, 500)); }
