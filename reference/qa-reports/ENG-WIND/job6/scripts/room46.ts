// ENG-WIND job 6: 4-6's kit rooms, and the platforms/trunks near the pinwheel-lift room, as castBots' run builds them
import './src/game/headlessDom.ts';
import { FirstTimerRun } from './tools/inspect/firsttimer.ts';
import { CAST_BOTS } from './tools/inspect/castBots.ts';
const [stage, bot, setting, seedA] = process.argv.slice(2);
const who = (CAST_BOTS as any)[bot][setting];
const run: any = new FirstTimerRun(stage, Number(seedA), who, { cap: 1, dotSetting: true });
const e: any = run.sim.e;
for (const [ri, room] of (e.kit?.rooms ?? []).entries()) {
  console.log(`room ${ri} ${room.spec.id} box ${JSON.stringify(room.box)} beyond ${JSON.stringify(room.beyond)} pieces ${room.spec.pieces.map((q: any) => q.kind + ':' + q.id).join(',')}`);
}
const plats = e.platforms ?? e.level?.platforms;
plats.forEach((pl: any, i: number) => { if (pl.x < 2900 && pl.x + pl.width > 2000 && pl.y > 6900 && pl.y < 7700) console.log(`plat ${i} ${pl.id ?? ''} x ${Math.round(pl.x)}-${Math.round(pl.x + pl.width)} y ${Math.round(pl.y)} h ${pl.height} ${pl.type ?? ''} ${pl.kind ?? ''}`); });
