// ENG-WIND job 6: the lines the bot's own Dot queue put up (run.dot.shown: t0, how long, text) in one castBots run, and when 'still' was
// in his learned set (sampled each 10 s)
import './src/game/headlessDom.ts';
import { firstTimer } from './tools/inspect/firsttimer.ts';
import { CAST_BOTS } from './tools/inspect/castBots.ts';
const [stage, bot, setting, seedA, capA] = process.argv.slice(2);
let last = -10, R: any = null;
const marks: string[] = [];
firstTimer(stage, Number(seedA), (CAST_BOTS as any)[bot][setting], {
  cap: Number(capA ?? 400), dotSetting: true,
  onFrame: (sim: any, run: any) => { R = run; if (run.t - last >= 10) { last = run.t; marks.push(`${Math.round(run.t)}:${run.learned.has('still') ? 'S' : '-'}${run.learned.has('freeze') ? 'F' : '-'}`); } },
});
for (const s of R.dot.shown) console.log(`shown t0 ${s.t0.toFixed(1)} up ${s.t1 === null ? 'still up' : (s.t1 - s.t0).toFixed(1)} move ${s.move ?? '-'} | ${s.text}`);
console.log('learned still/freeze each 10 s:', marks.join(' '));
