// EVERY PIECE OF THE JOIN ON ONE STAGE: 5-1's trolley, ENG-W5C's chairs and cushion, ENG-W5E's web, ENG-LIGHT's light, laid end to end from their own
// toys (each moved along by its place), so what they share is played together: the soft seat, the moments, the bots' skills in their order.
// Every cast bot, both settings, the seeds given; one JSON line a run, then COUNTS. bad = not a clean pass (the shrine, no rescue), a life lost,
// a sit that never ended, or a piece whose moment never came.
//   npx tsx reference/qa-reports/ENG-W5JOIN/tools/jointbar.ts 1-2 [bot,bot]
import '../../../../src/game/headlessDom.ts';
import { DIRECT_LEVELS } from '../../../../src/game/direct/registry.ts';
import { withFixtureConfig, type RealPlay } from '../../../../src/game/realPlay.ts';
import { setDifficulty } from '../../../../src/game/difficulty.ts';
import { threadFixtureLevel } from '../../../../src/game/threadFixtureStage.ts';
import { TROLLEY_TOY, trolleyToyLayout } from '../../../../src/game/direct/trolleyHarness.ts';
import { chairsToyLayout, cushionToyLayout } from '../../../../src/game/direct/chairsHarness.ts';
import { webToyLayout } from '../../../../src/game/direct/webHarness.ts';
import type { DirectLayout, Setting } from '../../../../src/game/direct/lay.ts';
const { castRun, CAST_BOTS } = await import('../../../../tools/inspect/castBots.ts');
const { firstTimer } = await import('../../../../tools/inspect/firsttimer.ts');

/** a toy's beats moved `dx` along: every x of a row, and a stretch of chairs' `at` (plain numbers) */
const X = new Set(['x', 'x0', 'x1']);
const move = (v: unknown, dx: number, k = ''): unknown => typeof v === 'number' ? (X.has(k) || k === 'at' ? v + dx : v)
  : Array.isArray(v) ? v.map((q) => move(q, dx, typeof q === 'number' ? k : '')) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([n, q]) => [n, move(q, dx, n)])) : v;
export function jointLayout(s: Setting): DirectLayout {
  const parts = [chairsToyLayout(s), trolleyToyLayout(s), webToyLayout(s), cushionToyLayout(s)];
  let at = 0;
  const beats: DirectLayout['beats'] = [];
  parts.forEach((p, i) => {
    beats.push(...p.beats.map((b) => ({ ...(move(b, at) as typeof b), name: `${i}${b.name}` })));
    at += p.width;
  });
  const [c, t] = parts;
  beats[0] = { ...beats[0], firefly: { x: c.width, when: 'light:dusk' } };
  return { width: at, height: Math.max(...parts.map((p) => p.height)), spawn: c.spawn, exit: { x: at - 250, floor: 900 }, waterY: 990, light: [{ x: 0, mood: 'gold' }, { x: c.width + t.width + 600, mood: 'dusk' }], beats };
}
if (process.argv[1]?.endsWith('jointbar.ts')) {
  const [a, b] = (process.argv[2] ?? '1').split('-').map(Number), bots = process.argv[3]?.split(',') ?? Object.keys(CAST_BOTS);
  let runs = 0, bad = 0;
  const toy = TROLLEY_TOY;
  DIRECT_LEVELS[toy] = { id: toy, layouts: [{ normal: jointLayout('normal'), easy: jointLayout('easy') }] };
  withFixtureConfig(threadFixtureLevel(toy), () => {
    for (const bot of bots) for (const s of Object.keys(CAST_BOTS[bot]) as Setting[]) for (let seed = a; seed <= (b ?? a); seed++) {
      setDifficulty(s);
      let sits = 0, was = false, held = 0, most = 0, dusk = false, fly = false;
      const seen = new Set<string>();
      firstTimer(toy, seed, CAST_BOTS[bot][s]!, { cap: 1200, dotSetting: true, onFrame: (sim: RealPlay) => {
        const w5 = sim.e.w5 as unknown as { held: boolean; fireflyAt: number; moment(m: string): boolean };
        if (w5.held && !was) sits++;
        was = w5.held;
        held = was ? held + 1 / 30 : 0;
        most = Math.max(most, held);
        dusk ||= w5.moment('light:dusk');
        fly ||= w5.fireflyAt >= 0;
        for (const m of sim.e.moments as string[]) seen.add(m);
      } });
      const r = castRun(bot, s, toy, seed);
      const crossed = [...seen].filter((m) => m.endsWith(':crossed')).length;
      const ok = r.pass && r.rescues === 0 && r.lives === 0 && !was && dusk && fly && crossed === 4;
      runs++;
      if (!ok) bad++;
      console.log(JSON.stringify({ bot, setting: s, seed, end: r.end, pass: r.pass, rescues: r.rescues, lives: r.lives, hits: r.hits, time: +r.time.toFixed(1), sits, held: +most.toFixed(2), crossed, dusk, fly, ok, ...(ok ? {} : { stuck: r.stuck.slice(0, 3) }) }));
    }
  });
  console.log(`COUNTS runs ${runs} bad ${bad}`);
}
