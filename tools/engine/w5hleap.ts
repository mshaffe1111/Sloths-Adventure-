// THE FULL LEAP under every bot (ENG-W5H; LEAP_SKILL in tools/inspect/firsttimer.ts): each toy shape (leapHarness.ts), both settings, the seeds given:
// how often each bot is over at the first go, its misses, and any run that needed a rescue. `off`: the skill planted off.
//   npx tsx tools/engine/w5hleap.ts 1-12 [off] [shape's words]
import '../../src/game/headlessDom.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { LEAPS, leapToy } from '../../src/game/direct/leapHarness.ts';
import { MOON_TOY } from '../../src/game/direct/moonHarness.ts';
import { withFixtureConfig, type RealPlay } from '../../src/game/realPlay.ts';
import { setDifficulty } from '../../src/game/difficulty.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import type { Setting } from '../../src/game/direct/lay.ts';
const { CAST_BOTS } = await import('../inspect/castBots.ts');
const { firstTimer, LEAP_SKILL } = await import('../inspect/firsttimer.ts');
const [a, b] = (process.argv[2] ?? '1-12').split('-').map(Number), off = process.argv.includes('off'), only = process.argv.slice(3).find((q) => q !== 'off');
LEAP_SKILL.on = !off;
let runs = 0, bad = 0;
for (const [name, shape] of Object.entries(LEAPS)) {
  if (only && !name.includes(only)) continue;
  const L = leapToy(shape), far = L.beats[1].x1;
  DIRECT_LEVELS[MOON_TOY] = { id: MOON_TOY, layouts: [{ normal: L, easy: L }] };
  withFixtureConfig(threadFixtureLevel(MOON_TOY), () => {
    const row: string[] = [];
    for (const bot of Object.keys(CAST_BOTS)) for (const s of Object.keys(CAST_BOTS[bot]) as Setting[]) {
      let first = 0, misses = 0, rescued = 0;
      for (let seed = a; seed <= (b ?? a); seed++) {
        setDifficulty(s);
        let miss = 0, low = false, was = 0;
        const r = firstTimer(MOON_TOY, seed, CAST_BOTS[bot][s]!, { cap: 240, dotSetting: true, onFrame: (sim: RealPlay) => {
          const rooms = (sim.e as unknown as { w5: { rooms: { misses: number } | null } | null }).w5?.rooms;
          if (rooms) { miss += rooms.misses - was; was = rooms.misses; return; }
          if (shape.valley) { miss = (sim.e as unknown as { statLivesLost: number }).statLivesLost; return; }
          const inIt = sim.p.grounded && sim.p.y > 1400 + 60 && sim.p.x < far;
          if (inIt && !low) miss++;
          low = inIt || (low && !sim.p.grounded) || (low && sim.p.y > 1401);
        } });
        runs++;
        if (!miss && !r.rescues) first++;
        misses += miss;
        if (r.end !== 'shrine' || r.rescues) { rescued++; bad++; }
      }
      row.push(`${bot} ${s} ${first}/${(b ?? a) - a + 1} first go, ${misses} misses${rescued ? `, RESCUED ${rescued}` : ''}`);
    }
    console.log(`${name} (${shape.gap} across, ${shape.up} up)\n  ${row.join('\n  ')}`);
  });
}
console.log(`COUNTS runs ${runs} rescued ${bad}`);
