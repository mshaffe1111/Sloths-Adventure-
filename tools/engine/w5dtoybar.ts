// The toy bar for ENG-W5D's toys (5-65 jelly, 5-66 the cake hill, 5-67 cookies, 5-68 sniffs and the ribbon, 5-69 the big table with LET IT
// BREAK): every cast bot (castBots.ts castRun), both settings, the seeds given; one JSON line a run, then a COUNTS line. bad = not a clean
<<<<<<< HEAD
// pass (the shrine, its goal, no rescue, no life and no heart lost: `hearts`, the engine's own count; on 5-96, a real drop, those on Normal are
// the piece at work, not bad), or set down in a sit past SOFT.easyUp on Easy, or a fall while the sniff has him.
=======
// pass (on 5-96, a real drop, a life lost on Normal is the piece at work, not bad;
// the shrine, its goal, no rescue, no life lost), or set down in a sit past SOFT.easyUp on Easy, or a fall while the sniff has him.
>>>>>>> 88d80496dd59e30cd42f8ec00318cedcddba80fa
//   npx tsx tools/engine/w5dtoybar.ts 5-65,5-66,5-67,5-68,5-69 1-12
import '../../src/game/headlessDom.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { withFixtureConfig, type RealPlay } from '../../src/game/realPlay.ts';
import { setDifficulty } from '../../src/game/difficulty.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import { SOFT } from '../../src/game/w5Kit.ts';
import { FEAST_TOYS, RUN_TOY } from '../../src/game/direct/feastHarness.ts';
import type { DirectLayout, Setting } from '../../src/game/direct/lay.ts';
const { castRun, CAST_BOTS } = await import('../inspect/castBots.ts');
const { firstTimer } = await import('../inspect/firsttimer.ts');

const LAYOUTS: Record<string, (s: Setting) => DirectLayout> = FEAST_TOYS;
const range = (s: string) => s.split(',').flatMap((p) => { const [a, b] = p.split('-').map(Number); return Array.from({ length: (b ?? a) - a + 1 }, (_, i) => a + i); });
const toys = (process.argv[2] ?? Object.keys(LAYOUTS).join(',')).split(',');
const seeds = range(process.argv[3] ?? '1-12');
let runs = 0, bad = 0;
const badBy: Record<string, number> = {};
for (const toy of toys) {
  DIRECT_LEVELS[toy] = { id: toy, layouts: [{ normal: LAYOUTS[toy]('normal'), easy: LAYOUTS[toy]('easy') }] };
  withFixtureConfig(threadFixtureLevel(toy), () => {
    for (const bot of Object.keys(CAST_BOTS)) for (const s of Object.keys(CAST_BOTS[bot]) as Setting[]) for (const seed of seeds) {
      setDifficulty(s);
<<<<<<< HEAD
      let sits = 0, was = false, held = 0, most = 0, sniffs = 0, sniffed = false, air = 0, flung = 0, flying = false, hearts = 0;
      firstTimer(toy, seed, CAST_BOTS[bot][s]!, { cap: 1200, dotSetting: true, onFrame: (sim: RealPlay) => {
        hearts = Math.max(hearts, (sim.e as unknown as { statHeartsLost: number }).statHeartsLost);
=======
      let sits = 0, was = false, held = 0, most = 0, sniffs = 0, sniffed = false, air = 0, flung = 0, flying = false;
      firstTimer(toy, seed, CAST_BOTS[bot][s]!, { cap: 1200, dotSetting: true, onFrame: (sim: RealPlay) => {
>>>>>>> 88d80496dd59e30cd42f8ec00318cedcddba80fa
        const w5 = (sim.e as unknown as { w5: { held: boolean; softNow: { phase: string }; feast: { held: boolean; st: { fling: unknown } } | null } | null }).w5;
        if (!w5) return;
        const h = w5.held && w5.softNow.phase !== 'pop';
        if (h && !was) sits++;
        was = h;
        held = h ? held + 1 / 30 : 0;
        most = Math.max(most, held);
        const sn = !!w5.feast?.held, fl = !!w5.feast?.st.fling;
        if (sn && !sniffed) sniffs++;
        if (sn && !sim.p.grounded) air++;
        sniffed = sn;
        if (fl && !flying) flung++;
        flying = fl;
      } });
      const r = castRun(bot, s, toy, seed);
<<<<<<< HEAD
      const ok = r.pass && r.rescues === 0 && ((r.lives === 0 && hearts === 0) || (toy === RUN_TOY && s === 'normal')) && r.hits === 0 && air === 0 && !(s === 'easy' && most > SOFT.easyUp + 0.1);
      runs++;
      if (!ok) { bad++; badBy[toy] = (badBy[toy] ?? 0) + 1; }
      console.log(JSON.stringify({ toy, bot, setting: s, seed, end: r.end, pass: r.pass, rescues: r.rescues, lives: r.lives, hits: r.hits, hearts, time: +r.time.toFixed(1), sits, held: +most.toFixed(2), sniffs, air, flung, ok }));
=======
      const ok = r.pass && r.rescues === 0 && (r.lives === 0 || (toy === RUN_TOY && s === 'normal')) && r.hits === 0 && air === 0 && !(s === 'easy' && most > SOFT.easyUp + 0.1);
      runs++;
      if (!ok) { bad++; badBy[toy] = (badBy[toy] ?? 0) + 1; }
      console.log(JSON.stringify({ toy, bot, setting: s, seed, end: r.end, pass: r.pass, rescues: r.rescues, lives: r.lives, hits: r.hits, time: +r.time.toFixed(1), sits, held: +most.toFixed(2), sniffs, air, flung, ok }));
>>>>>>> 88d80496dd59e30cd42f8ec00318cedcddba80fa
    }
  });
  delete DIRECT_LEVELS[toy];
}
console.log(`COUNTS runs ${runs} bad ${bad}${Object.keys(badBy).length ? ` (bad by toy ${JSON.stringify(badBy)})` : ''}`);
