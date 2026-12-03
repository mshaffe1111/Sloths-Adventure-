// probe: the moonBots.test.ts fixture's roll, the pieces by the moon stair, and the plant's (skill off) path. Run from a tree's root:
//   npx tsx reference/qa-reports/ENG-LINE31-b/probe/moon.mts [noWalkOff]
import '../../../../src/game/headlessDom.ts';
import { buildGen2Stage, keptFoes } from '../../../../src/game/gen2/pipeline.ts';
import { towerCfg, upManifest } from '../../../../src/game/gen2/toyTower.ts';
import { withTestStage } from '../../../../src/game/gen2/listed.ts';
import { packPlan, plantSeedList } from '../../../../src/game/gen2/seedList.ts';
import { withFixtureConfig } from '../../../../src/game/realPlay.ts';
import { setDifficulty } from '../../../../src/game/difficulty.ts';
import { moonFlowers } from '../../../../src/game/moon.ts';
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
const SEED = Number(process.argv[3]); let seed = 0, st: any;
for (seed = SEED; seed <= SEED; seed++) { st = buildGen2Stage({ config: cfg, kit, seed, difficulty: 'normal' }); if (!st.gen2.errors.length && moonFlowers(st, 'normal').length) break; }
const fl = st.platforms.filter((q: any) => q.moonflower);
const low = fl.reduce((a: any, q: any) => (q.y > a.y ? q : a));
console.log('seed', seed, 'pieces', st.platforms.length, 'flowers', fl.map((q: any) => `${Math.round(q.x)}-${Math.round(q.x + q.width)}@${Math.round(q.y)}`).join(' '));
const near = st.platforms.filter((q: any) => q.y > low.y - 600 && q.y < low.y + 400 && q.x < low.x + 800 && q.x + q.width > low.x - 800);
for (const q of near.sort((a: any, b: any) => a.y - b.y)) console.log('  piece', q.id, q.type, q.moonflower ? 'MOON' : '', `${Math.round(q.x)}-${Math.round(q.x + q.width)} y ${Math.round(q.y)}`, q.cut ?? '');
const dict: string[] = [];
const packed = packPlan({ seed: st.gen2.seed, rerolls: st.gen2.rerolls, plan: st.gen2.plan, foes: [...keptFoes(st)] }, dict);
const { firstTimer, FT_ADULT, SKILLS } = await import('../../../../tools/inspect/firsttimer.ts');
for (const skill of [false]) {
  setDifficulty('normal'); (SKILLS as any).waitForLight = skill;
  withTestStage({ [ID]: { kit: () => kit, seeds: [] } } as any, () => {
    const undo = plantSeedList(ID, { dict, seeds: [seed], plans: [packed] });
    try {
      withFixtureConfig(cfg as any, () => {
        let placed = false, f = 0, through = 0, lastY = NaN; const path: string[] = [];
        const CLEAR = process.argv[2] === 'clear';
        const run = firstTimer(ID, seed, { ...FT_ADULT, setting: 'normal' } as any, { cap: 30, onFrame(sim: any, b: any) {
          const fl2 = sim.platforms.filter((q: any) => q.moonflower);
          if (!placed) { const lo = fl2.reduce((a: any, q: any) => (q.y > a.y ? q : a)); if (!lo.broken) return; placed = true;
            // ('clear': every non-flower piece over a flower of this stair within 250 px taken out, the stair as 0cf2f2622 laid it)
            if (CLEAR) { const st2 = fl2.filter((q: any) => Math.abs(q.y - lo.y) <= 200 && Math.abs(q.x - lo.x) <= 400); for (let i = sim.platforms.length - 1; i >= 0; i--) { const p = sim.platforms[i]; if (!p.moonflower && st2.some((q: any) => p.x < q.x + q.width && p.x + p.width > q.x && p.y < q.y && q.y - p.y < 250)) { console.log('  cleared', p.id, p.x, p.x + p.width, p.y); sim.platforms.splice(i, 1); } } }
            b.placeAt(lo.x - 200, lo.y + 100); lastY = sim.p.y; return; }
          for (const q of fl2) if (q.broken && lastY <= q.y && sim.p.y > q.y && sim.p.x >= q.x && sim.p.x <= q.x + q.width) through++;
          lastY = sim.p.y;
          if (++f % 15 === 0) path.push(`${(f / 30).toFixed(1)}s ${Math.round(sim.p.x)},${Math.round(sim.p.y)}${sim.p.grounded ? 'g' : ''}${sim.p.onVine ? 'v' : ''} [${fl2.map((q: any) => (q.broken ? 'c' : 'o')).join('')}]`);
        } });
        console.log(`skill ${skill}: end ${run.end} progress ${run.progress} through ${through} waits ${(run as any).moonWaitFrames ?? '?'}`);
        console.log('  ' + path.slice(0, 60).join(' | '));
      });
    } finally { undo(); (SKILLS as any).waitForLight = true; }
  });
}
