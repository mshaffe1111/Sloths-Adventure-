// probe: for toy-tower seeds 1-40 (the moonBots fixture), the clean rolls that lay the moon storey, and every non-flower piece that lies
// over one of its flowers (overlapping it in x, its top less than a jump's height (TOWER-free: 250 px) over the flower's top)
import '../../../../src/game/headlessDom.ts';
import { buildGen2Stage } from '../../../../src/game/gen2/pipeline.ts';
import { towerCfg, upManifest } from '../../../../src/game/gen2/toyTower.ts';
import { moonFlowers } from '../../../../src/game/moon.ts';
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
const cfg = towerCfg('5-94', 'ascent');
for (let seed = 1; seed <= 40; seed++) {
  const st: any = buildGen2Stage({ config: cfg, kit, seed, difficulty: 'normal' });
  if (st.gen2.errors.length || !moonFlowers(st, 'normal').length) continue;
  const fl = st.platforms.filter((q: any) => q.moonflower);
  const low = fl.reduce((a: any, q: any) => (q.y > a.y ? q : a));
  const stair = fl.filter((q: any) => Math.abs(q.y - low.y) <= 200 && Math.abs(q.x - low.x) <= 400);
  const over = st.platforms.filter((p: any) => !p.moonflower && stair.some((q: any) => p.x < q.x + q.width && p.x + p.width > q.x && p.y < q.y && q.y - p.y < 250));
  console.log(`seed ${seed}: clean, lowest stair ${stair.map((q: any) => `${Math.round(q.x)}-${Math.round(q.x + q.width)}@${Math.round(q.y)}`).join(' ')}; over it: ${over.map((p: any) => `${p.id} ${Math.round(p.x)}-${Math.round(p.x + p.width)}@${Math.round(p.y)}`).join(', ') || 'NONE'}`);
}
