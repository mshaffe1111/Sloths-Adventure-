// trace45: 4-5 child easy seed 37, his place every 0.5 s of game time and every life/hit, the bot of this tree (ENG-BREATH job 2)
import './src/game/headlessDom.ts';
import { firstTimer } from './tools/inspect/firsttimer.ts';
import { CAST_BOTS } from './tools/inspect/castBots.ts';
const out: string[] = [];
let next = 0;
const r = firstTimer('4-5', 37, CAST_BOTS.child.easy!, { cap: 1200, dotSetting: true, onFrame: (sim: any) => {
  const e = sim.e; const t = e.gameTime ?? e.clock?.time?.() ?? 0;
  if (t >= next) { next = t + 0.5; out.push(`${t.toFixed(1)}\t${Math.round(e.player.x)}\t${Math.round(e.player.y)}\t${e.player.grounded ? 'g' : 'a'}\t${e.player.vx?.toFixed?.(0)}`); }
} } as any);
console.log(`end ${r.end} time ${r.time} harms ${r.harms.length} rescues ${r.rescues}`);
console.log(out.join('\n'));
