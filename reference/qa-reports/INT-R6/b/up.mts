// R-165.574 search: 2-1, Normal, SKILLS.upstream on / off, castRun exactly as tools/inspect/riverRide.test.ts calls it
import { SKILLS } from '/home/user/wt/s6b/tools/inspect/firsttimer.ts';
import { castRun } from '/home/user/wt/s6b/tools/inspect/castBots.ts';
const [bot, a, b] = [process.argv[2], Number(process.argv[3]), Number(process.argv[4])];
const clean = (r: ReturnType<typeof castRun>) => r.end === 'shrine' && r.rescues === 0;
for (let seed = a; seed <= b; seed++) {
  SKILLS.upstream = true;
  const on = castRun(bot, 'normal', '2-1', seed);
  SKILLS.upstream = false;
  const off = castRun(bot, 'normal', '2-1', seed);
  SKILLS.upstream = true;
  console.log(`${bot} seed ${seed} on ${clean(on) ? 'CLEAN' : 'not'} res ${on.rescues} lives ${on.lives} end ${on.end} | off ${clean(off) ? 'CLEAN' : 'not'} res ${off.rescues} lives ${off.lives} end ${off.end} | more ${off.lives - on.lives}`);
}
