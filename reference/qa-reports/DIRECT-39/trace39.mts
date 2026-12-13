import '/home/user/Sloths-Adventure-/src/game/headlessDom.ts';
import { CAST_BOTS } from '/home/user/Sloths-Adventure-/tools/inspect/castBots.ts';
import { firstTimer } from '/home/user/Sloths-Adventure-/tools/inspect/firsttimer.ts';
import { setDifficulty } from '/home/user/Sloths-Adventure-/src/game/difficulty.ts';
const [bot, setting, seed, cap, every] = [process.argv[2], process.argv[3] as 'normal', +process.argv[4], +(process.argv[5] ?? 400), +(process.argv[6] ?? 30)];
setDifficulty(setting);
let f = 0;
const r = firstTimer('3-9', seed, CAST_BOTS[bot][setting]!, { cap, dotSetting: true, onFrame: (sim: any) => {
  if (f++ % every) return;
  const p = sim.p ?? sim.engine?.player; const e = sim.engine ?? sim.e;
  const carry = e?.kit?.carrying?.('pup') ?? 'nokit';
  console.log(`t ${(f / 30).toFixed(1)} x ${Math.round(p.x)} y ${Math.round(p.y)} g ${p.grounded ? 1 : 0} cl ${p.climbing ? 1 : 0} vx ${Math.round(p.vx)} carry ${JSON.stringify(carry)?.slice(0, 40)}`);
} });
console.log(r.end, r.time, JSON.stringify(r.gives), JSON.stringify(r.stuck));
