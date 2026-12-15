// ENG-WIND job 6: the platforms, trunks (vines) and ropes of a stage seed in a box (BOX=x0,x1,y0,y1), as castBots' run builds them
import './src/game/headlessDom.ts';
import { FirstTimerRun } from './tools/inspect/firsttimer.ts';
import { CAST_BOTS } from './tools/inspect/castBots.ts';
const [stage, bot, setting, seedA] = process.argv.slice(2);
const [X0, X1, Y0, Y1] = (process.env.BOX ?? '0,1e9,-1e9,1e9').split(',').map(Number);
const run: any = new FirstTimerRun(stage, Number(seedA), (CAST_BOTS as any)[bot][setting], { cap: 1, dotSetting: true });
const s = run.sim;
s.platforms.forEach((pl: any, i: number) => { if (pl.x < X1 && pl.x + pl.width > X0 && pl.y > Y0 && pl.y < Y1) console.log(`plat i${i} id ${pl.id} x ${Math.round(pl.x)}-${Math.round(pl.x + pl.width)} y ${Math.round(pl.y)} h ${pl.height} ${pl.type ?? ''}${pl.crumble ? ' crumble' : ''}${pl.catch ? ' catch' : ''} ${pl.role ?? ''}`); });
s.vines.forEach((v: any) => { if (v.x > X0 && v.x < X1 && v.bottomY > Y0 && v.topY < Y1) console.log(`trunk x ${Math.round(v.x)} y ${Math.round(v.topY)}-${Math.round(v.bottomY)} ${v.kind ?? ''}`); });
(s.ropes ?? []).forEach((r: any) => { console.log(`rope ${JSON.stringify(r).slice(0, 140)}`); });
console.log('KAPOK width', s.stage?.width ?? s.e?.currentStage?.width);
