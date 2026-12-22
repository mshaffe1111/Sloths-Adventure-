// The toy bar for ENG-W5C's toys (5-60 one chair, 5-61 three in a row and the stump, 5-62 the dining room, 5-63 the cushion and the
// napkin, 5-64 bring a chair): every cast bot (castBots.ts castRun), both settings, the seeds given; one JSON line a run, then COUNTS.
// bad = not a clean pass (the shrine, its goal, no rescue), a heart or a life lost, two sits by one stretch's own catch, him inside a chair's
// solid, a chair outside its stretch or into another, or a ladder's ledge topped with no chair under it on Normal.
//   npx tsx tools/engine/w5ctoybar.ts 5-60,5-61 1-12
import '../../src/game/headlessDom.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { withFixtureConfig, type RealPlay } from '../../src/game/realPlay.ts';
import { setDifficulty } from '../../src/game/difficulty.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import { chairParts, CHAIRS, onRoad, type ChairStretch, type StretchState } from '../../src/game/w5Chairs.ts';
import * as H from '../../src/game/direct/chairsHarness.ts';
import type { DirectLayout, Setting } from '../../src/game/direct/lay.ts';
const { castRun, CAST_BOTS } = await import('../inspect/castBots.ts');
const { firstTimer } = await import('../inspect/firsttimer.ts');

const LAYOUTS: Record<string, (s: Setting) => DirectLayout> = { [H.CHAIR_TOY]: H.chairToyLayout, [H.CHAIRS_TOY]: H.chairsToyLayout, [H.DINING_TOY]: H.diningToyLayout, [H.CUSHION_TOY]: H.cushionToyLayout, [H.LADDER_TOY]: (s) => H.ladderToyLayout(s), [H.CARRY_TOY]: H.carryToyLayout, [H.LIP_TOY]: (s) => H.lipToyLayout(s) };
const range = (s: string) => s.split(',').flatMap((p) => { const [a, b] = p.split('-').map(Number); return Array.from({ length: (b ?? a) - a + 1 }, (_, i) => a + i); });
const toys = (process.argv[2] ?? Object.keys(LAYOUTS).join(',')).split(',');
const seeds = range(process.argv[3] ?? '1-12');
let runs = 0, bad = 0;
const badBy: Record<string, number> = {};
type View = ReadonlyArray<{ row: ChairStretch; st: StretchState }>;
for (const toy of toys) {
  DIRECT_LEVELS[toy] = { id: toy, layouts: [{ normal: LAYOUTS[toy]('normal'), easy: LAYOUTS[toy]('easy') }] };
  withFixtureConfig(threadFixtureLevel(toy), () => {
    for (const bot of Object.keys(CAST_BOTS)) for (const s of Object.keys(CAST_BOTS[bot]) as Setting[]) for (const seed of seeds) {
      setDifficulty(s);
      let sits = 0, was = false, inside = 0, strayed = 0, ladder = 0, alone = 0, up = false;
      firstTimer(toy, seed, CAST_BOTS[bot][s]!, { cap: 600, dotSetting: true, onFrame: (sim: RealPlay) => {
        const w5 = (sim.e as unknown as { w5: { held: boolean; chairs: { view: View } | null } | null }).w5;
        if (!w5?.chairs) return;
        const plats = (sim.e as unknown as { platforms: Array<{ id: number; broken?: boolean }> }).platforms;
        if (w5.held && !was) sits++;
        was = w5.held;
        const p = sim.p;
        for (const { row, st } of w5.chairs.view) st.chairs.forEach((c, i) => {
          if (c.x - CHAIRS.w / 2 < row.x0 - 0.5 || c.x + CHAIRS.w / 2 > row.x1 + 0.5) strayed++;
          for (const o of st.chairs.slice(i + 1)) if (onRoad(c) && onRoad(o) && Math.abs(o.x - c.x) < CHAIRS.w) strayed++;
          if (plats.find((q) => q.id === row.ids![i].back)?.broken) return;
          const { seat, back } = chairParts(row, c);
          for (const b of [seat, back]) if (p.y <= row.y + 2 && p.y > b.y + 8 && p.x > b.x0 && p.x < b.x1) inside++;
        });
        for (const { row, st } of w5.chairs.view) if (row.ladder) {
          if (st.chairs.some((c) => c.latched) && !ladder) ladder = +sim.t.toFixed(1);
          if (!up && p.grounded && Math.abs(p.y - row.ladder.y) < 2 && p.x > row.ladder.x - 20) { up = true; if (!ladder) alone++; }
        }
      } });
      const r = castRun(bot, s, toy, seed);
      const ok = r.pass && r.rescues === 0 && r.lives === 0 && r.hits === 0 && inside === 0 && strayed === 0 && !(alone && s === 'normal');
      runs++;
      if (!ok) { bad++; badBy[toy] = (badBy[toy] ?? 0) + 1; }
      console.log(JSON.stringify({ toy, bot, setting: s, seed, end: r.end, pass: r.pass, rescues: r.rescues, lives: r.lives, hits: r.hits, time: +r.time.toFixed(1), sits, inside, strayed, ...(ladder || up ? { ladder, alone } : {}), ok, ...(ok ? {} : { stuck: r.stuck.slice(0, 3) }) }));
    }
  });
  delete DIRECT_LEVELS[toy];
}
console.log(`COUNTS runs ${runs} bad ${bad}${Object.keys(badBy).length ? ` (bad by toy ${JSON.stringify(badBy)})` : ''}`);
