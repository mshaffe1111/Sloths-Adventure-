// DIRECT-39's plants on 3-9 (scratch, not shipped): --off <skill> (SKILLS[skill] false) or --never <steps|root|light> (that chimney piece on
// a Wire never on). Every bot/setting line must FAIL: no run reaches the door without a rescue.
import '/home/user/Sloths-Adventure-/src/game/headlessDom.ts';
import { castRun, CAST_BOTS } from '/home/user/Sloths-Adventure-/tools/inspect/castBots.ts';
import { SKILLS } from '/home/user/Sloths-Adventure-/tools/inspect/firsttimer.ts';
import { DIRECT_LEVELS } from '/home/user/Sloths-Adventure-/src/game/direct/registry.ts';
const arg = (k: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
const [a, b] = (arg('--seeds') ?? '1-3').split('-').map(Number);
const seeds = Array.from({ length: (b ?? a) - a + 1 }, (_, i) => a + i);
const off = arg('--off'); const never = arg('--never');
if (off) { if (!(off in SKILLS)) throw new Error(`no skill ${off}`); (SKILLS as unknown as Record<string, boolean>)[off] = false; }
if (never) {
  const L = DIRECT_LEVELS['3-9'].layouts[0];
  for (const s of ['normal', 'easy'] as const) for (const beat of L[s].beats) if (beat.friends)
    beat.friends = { ...beat.friends, pieces: beat.friends.pieces.map((p) => (p.kind === never ? { ...p, on: { all: ['want:bat', { not: 'want:bat' }] } } : p)) };
}
let passLines = 0, lines = 0;
for (const bot of Object.keys(CAST_BOTS)) for (const setting of ['normal', 'easy'] as const) {
  if (!CAST_BOTS[bot]?.[setting]) continue;
  lines++;
  let ok = 0;
  for (const seed of seeds) {
    const r = castRun(bot, setting, '3-9', seed);
    if (r.pass) ok++;
    console.log(JSON.stringify({ bot, setting, seed, end: r.end, pass: r.pass, time: +r.time.toFixed(1), rescues: r.rescues, wants: r.wants, leads: (r as any).leads, gives: (r as any).gives, friends: r.friends ? { landed: r.friends.landed, used: r.friends.used } : null, stuck: r.stuck?.slice(0, 2) }));
  }
  if (ok) passLines++;
  console.log(`${bot} ${setting}: ${ok}/${seeds.length} ${ok ? 'SOME PASS (plant not caught)' : 'all FAIL'}`);
}
console.log(`3-9 plant ${off ? `off:${off}` : `never:${never}`}: ${lines - passLines}/${lines} bot/setting lines FAIL ${passLines ? 'NOT CAUGHT' : '(caught)'}`);
