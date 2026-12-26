/** every line the engine hands Dot on one bot's play, with its x and second */
import '../../../../src/game/headlessDom.ts';
const { firstTimer } = await import('../../../../tools/inspect/firsttimer.ts');
const { CAST_BOTS } = await import('../../../../tools/inspect/castBots.ts');
const [bot, seed, set] = [process.argv[2] ?? 'adult', +(process.argv[3] ?? 1), (process.argv[4] ?? 'normal') as 'normal' | 'easy'];
let sim: any; firstTimer('5-6', seed, (CAST_BOTS as any)[bot][set], { cap: 700, dotSetting: true, onFrame: (s: any) => { sim = s; } } as any);
for (const q of sim.said) console.log(Math.round(q.x), (q.t ?? 0).toFixed?.(1), JSON.stringify(q).slice(0, 170));
