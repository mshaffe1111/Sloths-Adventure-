/**
 * THE BOTS ON THE FIREFLIES' TOYS (ENG-W6LIGHTS: 6-79, 6-80; direct/firefliesHarness.ts): castBots' tier bots and first-timers on the real engine, both
 * settings. PASS: at the shrine with no rescue. One line a run that is not clean, a line a bot and setting, the counts.
 *   --nostill   the control: they know nothing of standing still (firefliesSkill.ts off)
 *   --stops     and what a NEWCOMER would find: with the skill off, how each lantern came to be lit, if it did: by a stop of the bot's own, or
 *               only after a fall had set him down beside it
 *   --trace     where he is, twice a second
 *   npx tsx tools/inspect/firefliesBots.ts [--toy 6-79] [--seeds 1-12] [--bots kid,adult,child,middle,expert] [--setting both] [--input touch] [--cap 240]
 */
import '../../src/game/headlessDom.ts';
import { CAST_BOTS, realInputOf, type CastInput } from './castBots.ts';
import { firstTimer } from './firsttimer.ts';
import { withFixtureConfig, type RealPlay } from '../../src/game/realPlay.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import { GLOW_TOYS } from '../../src/game/direct/firefliesHarness.ts';
import type { FirefliesPiece } from '../../src/game/pieces/firefliesPiece.ts';
import { FIREFLIES_SKILL } from './firefliesSkill.ts';

const arg = (k: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; }, has = (k: string) => process.argv.includes(k);
const [a, b] = (arg('--seeds') ?? '1-12').split('-').map(Number), seeds = Array.from({ length: (b ?? a) - a + 1 }, (_, i) => a + i);
const bots = (arg('--bots') ?? Object.keys(CAST_BOTS).join(',')).split(','), only = arg('--toy')?.split(','), set = arg('--setting') ?? 'both', cap = Number(arg('--cap') ?? 240);
if (has('--nostill') || has('--stops')) FIREFLIES_SKILL.on = false;
let runs = 0, passes = 0, clean = 0;
for (const [id, lay] of GLOW_TOYS) {
  if (only && !only.includes(id)) continue;
  DIRECT_LEVELS[id] = { id, layouts: [{ normal: lay('normal'), easy: lay('easy') }] };
  withFixtureConfig(threadFixtureLevel(id), () => {
    for (const bot of bots) for (const setting of ['normal', 'easy'] as const) {
      const who = CAST_BOTS[bot]?.[setting];
      if (!who || (set !== 'both' && set !== setting)) continue;
      const got = { n: 0, pass: 0, clean: 0, times: [] as number[] }, first: Record<number, { self: number; fall: number; never: number; past: number }> = {};
      for (const seed of seeds) {
        const lit: Record<number, 'self' | 'fall'> = {}, seen = new Set<number>();
        let falls = 0, scat = 0, far = 0, tick = 0, n = 0;
        const fell: number[] = [];
        const real = realInputOf((arg('--input') ?? 'touch') as CastInput);
        const r = firstTimer(id, seed, who, {
          cap, dotSetting: true, ...(real !== undefined ? { realInput: real } : {}),
          onFrame: (sim: RealPlay) => {
            const w = (sim.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'fireflies') as FirefliesPiece | undefined, p = sim.p;
            if (!w) return;
            n = w.lanterns.length; far = Math.max(far, p.x);
            const at = w.byLantern(p.x, p.y);
            if (at >= 0) seen.add(at);
            w.lanterns.forEach((l, i) => { if (l.lit && !lit[i]) { const x = l.row.x; lit[i] = fell.some((f) => Math.abs(f - x) < 700) ? 'fall' : 'self'; } });
            scat = Math.max(scat, w.bunches.filter((q) => !q.home).length);
            if (has('--trace') && tick++ % 15 === 0) console.log(`${(tick / 30).toFixed(1)} x ${Math.round(p.x)} y ${Math.round(p.y)} v ${Math.round(p.vx)} ${p.swim ? 'swims' : p.grounded ? 'on ' + (sim.standingOn ?? '') : 'air'} ${w.mode} seat ${w.seat} hp ${p.hp} lit ${w.lanterns.map((l) => l.k.toFixed(1) + (l.to !== undefined ? '@' + Math.round(l.x) : '')).join('/')} away ${w.bunches.filter((q) => !q.home).length}`);
            const now = p.invincibleTimer > 1.5 ? 1 : 0;
            if (now && !falls) fell.push(p.x);
            falls = now;
          },
        });
        const back = r.softFallXs.length, hurt = r.harms.length, goal = !r.goal || r.goal.got >= r.goal.need, ok = r.end === 'shrine' && goal && r.rescues === 0, neat = ok && !hurt && !back;
        runs++; got.n++; got.times.push(Math.round(r.time));
        if (ok) { passes++; got.pass++; }
        if (neat) { clean++; got.clean++; }
        for (let i = 0; i < n; i++) { const q = (first[i] ??= { self: 0, fall: 0, never: 0, past: 0 }); if (lit[i]) q[lit[i]]++; else if (seen.has(i)) q.never++; else q.past++; }
        if (!neat && !has('--stops')) console.log(JSON.stringify({ toy: id, bot, setting, seed, end: r.end, time: Math.round(r.time), rescues: r.rescues, at: r.rescueXs, backs: r.softFallXs.map(Math.round).slice(0, 12), hits: r.harms.map((h) => `${h.cause}@${Math.round(h.x)}`).slice(0, 6), far: Math.round(far) }));
      }
      console.log(`${id} ${bot} ${setting}: ${got.pass}/${got.n} PASS, ${got.clean}/${got.n} CLEAN, times ${got.times.join(',')} s`);
      if (has('--stops')) console.log(`   ${Object.entries(first).map(([i, q]) => `lantern ${Number(i) + 1}: his own stop ${q.self}, after a fall ${q.fall}, stood there never ${q.never}, not reached ${q.past}`).join('\n   ')}`);
    }
  });
  delete DIRECT_LEVELS[id];
}
console.log(`firefliesBots seeds ${seeds[0]}-${seeds[seeds.length - 1]}${FIREFLIES_SKILL.on ? '' : ' SKILL OFF'}: ${passes}/${runs} PASS, ${clean}/${runs} CLEAN`);
console.log(`EXIT ${passes === runs ? 0 : 1}`);
