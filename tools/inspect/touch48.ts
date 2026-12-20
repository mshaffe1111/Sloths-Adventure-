// DIRECT-48: castBots' bots on 4-8 itself through the TOUCH layer with the punch as a tap (castRun taps, as bots48.ts runs the toys;
// castBots' own command line never sets taps, so its --input touch drops every punch and no lookout's fruit is knocked down)
//   npx tsx tools/inspect/touch48.ts [--seeds 1-4] [--shapes sideways,upright]
import '../../src/game/headlessDom.ts';
import { castRun, CAST_BOTS } from './castBots.ts';
const arg = (k: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
const [a, b] = (arg('--seeds') ?? '1-4').split('-').map(Number);
const shapes = (arg('--shapes') ?? 'sideways,upright').split(',');
let runs = 0, pass = 0, under = 0;
for (const bot of Object.keys(CAST_BOTS)) for (const setting of ['normal', 'easy'] as const) {
  if (!CAST_BOTS[bot][setting]) continue;
  for (const shape of shapes) for (let seed = a; seed <= (b ?? a); seed++) {
    const r = castRun(bot, setting, '4-8', seed, 'touch', shape === 'upright', true);
    runs++; if (r.pass) pass++; if (r.pass && r.time < 120) under++;
    console.log(JSON.stringify({ bot, setting, shape, seed, end: r.end, pass: r.pass, time: r.time, rescues: r.rescues, lives: r.lives, hitBy: r.hitBy, stuck: r.stuck.slice(0, 3) }));
  }
}
console.log(`touch48 4-8 seeds ${a}-${b ?? a} input touch (taps): ${pass}/${runs} PASS, ${under} under 2:00`);
