// probe: moonBots.test.ts's fixture with every flower's clocks set by hand (engine and bot alike): a SHORT window (too short for the
// climb with his reaction) then a LONG one. Run from the tree's root: npx tsx reference/qa-reports/ENG-LINE31-c/probe/moontoy.mts <shortFrom> <shortLen> <longFrom>
import '../../../../src/game/headlessDom.ts';
import { buildGen2Stage, keptFoes } from '../../../../src/game/gen2/pipeline.ts';
import { towerCfg, upManifest } from '../../../../src/game/gen2/toyTower.ts';
import { withTestStage } from '../../../../src/game/gen2/listed.ts';
import { packPlan, plantSeedList } from '../../../../src/game/gen2/seedList.ts';
import { withFixtureConfig } from '../../../../src/game/realPlay.ts';
import { setDifficulty } from '../../../../src/game/difficulty.ts';
import { moonFlowers } from '../../../../src/game/moon.ts';
const [sF, sL, lF] = process.argv.slice(2).map(Number);
const ID = '5-94';
const storey: any = {
  id: 'moon-bot', name: "the moon's storey (rise), for the bot", archetypes: 'any', phases: ['ki', 'sho', 'ten', 'ketsu'], difficulty: 2, content: 'climb',
  pieces: [
    { key: 'foot', shape: 'stone', w: [600, 620], place: { kind: 'start' } },
    { key: 'top', shape: 'stone', w: [240, 260], place: { kind: 'over', on: 'foot', at: [1, 1], dy: [-400, -400] }, landing: true },
  ],
  entry: { piece: 'foot', kind: 'ledge' }, exit: { piece: 'top', kind: 'ledge' }, exitDy: -400, sockets: [],
  zones: [{ kind: 'moon', on: 'foot', n: 3, rise: 100, step: 120, w: 120, band: 'rise' }],
  mirrorable: false,
};
const kit: any = { manifest: { ...upManifest, name: 'Toy tower, moon bot', sections: [...upManifest.sections, storey], verdicts: ['moon'] }, emit: {} };
const cfg = towerCfg(ID, 'ascent');
let seed = 0, st: any;
for (seed = 1; seed <= 12; seed++) { st = buildGen2Stage({ config: cfg, kit, seed, difficulty: 'normal' }); if (!st.gen2.errors.length && moonFlowers(st, 'normal').length) break; }
const dict: string[] = [];
const packed = packPlan({ seed: st.gen2.seed, rerolls: st.gen2.rerolls, plan: st.gen2.plan, foes: [...keptFoes(st)] }, dict);
const { firstTimer, FT_ADULT, SKILLS } = await import('../../../../tools/inspect/firsttimer.ts');
const C = [{ period: 1000, from: sF, len: sL, offset: 0 }, { period: 1000, from: lF, len: 900, offset: 0 }];
for (const skill of [true, false]) {
  setDifficulty('normal'); (SKILLS as any).waitForLight = skill;
  withTestStage({ [ID]: { kit: () => kit, seeds: [] } } as any, () => {
    const undo = plantSeedList(ID, { dict, seeds: [seed], plans: [packed] });
    try {
      withFixtureConfig(cfg as any, () => {
        let placed = false, set = false, f = 0, through = 0, lastY = NaN, waits = 0; const path: string[] = [];
        const run = firstTimer(ID, seed, { ...FT_ADULT, setting: 'normal' } as any, { cap: 30, onFrame(sim: any, b: any) {
          if (!set) { set = true; for (const fl of sim.e.moonSteps) fl.clocks = C; b.moonFl = moonFlowers(sim.stage, 'normal'); for (const fl of b.moonFl) fl.clocks = C; }
          const fl2 = sim.platforms.filter((q: any) => q.moonflower);
          if (!placed) { const lo = fl2.reduce((a: any, q: any) => (q.y > a.y ? q : a)); if (!lo.broken) return; placed = true; b.placeAt(lo.x - 200, lo.y + 100); lastY = sim.p.y; return; }
          for (const q of fl2) if (q.broken && lastY <= q.y && sim.p.y > q.y && sim.p.x >= q.x && sim.p.x <= q.x + q.width) through++;
          lastY = sim.p.y; waits = b.moonWaitFrames;
          if (++f % 6 === 0 && f < 360) path.push(`${(sim.e.gameTime).toFixed(1)}s ${Math.round(sim.p.x)},${Math.round(sim.p.y)}${sim.p.grounded ? 'g' : ''} [${fl2.map((q: any) => (q.broken ? 'c' : 'o')).join('')}]`);
        } });
        console.log(`skill ${skill}: end ${run.end} progress ${run.progress} through ${through} waits ${waits}`);
        console.log('  ' + path.join(' | '));
      });
    } finally { undo(); (SKILLS as any).waitForLight = true; }
  });
}
