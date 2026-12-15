// ENG-WIND job 6: 4-6's still spots (patience), knots, eaglets and flags, as castBots' run builds them
import './src/game/headlessDom.ts';
import { FirstTimerRun } from './tools/inspect/firsttimer.ts';
import { CAST_BOTS } from './tools/inspect/castBots.ts';
const [stage, bot, setting, seedA] = process.argv.slice(2);
const run: any = new FirstTimerRun(stage, Number(seedA), (CAST_BOTS as any)[bot][setting], { cap: 1, dotSetting: true });
const e: any = run.sim.e, w4 = e.proto?.w4;
for (const s of w4?.patience ?? []) console.log(`still ${s.kind} x ${Math.round(s.x0)}-${Math.round(s.x1)} y ${Math.round(s.y ?? s.y0 ?? NaN)} ${JSON.stringify(Object.keys(s))}`);
for (const k of w4?.eaglets ?? w4?.nests ?? []) console.log(`eaglet ${JSON.stringify(k).slice(0, 160)}`);
for (const c of e.checkpoints ?? run.sim.stage.checkpoints ?? []) console.log(`flag x ${Math.round(c.x)} y ${Math.round(c.y)}`);
console.log('w4 keys', Object.keys(w4 ?? {}).join(','));
