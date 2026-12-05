// scratch (ENG-PERCH-a step 1): every perch drawPerchArt draws, found by data on the real stage builds, and where each kit's walk line lands
import '/home/user/Sloths-Adventure-/src/game/headlessDom.ts';
import { generateAllLevels } from '/home/user/Sloths-Adventure-/src/game/worldsData.ts';
import { generateStage, setLayoutVariant } from '/home/user/Sloths-Adventure-/src/game/stageGenerator.ts';
import { easyStage } from '/home/user/Sloths-Adventure-/src/game/easyMode.ts';
import { withGoals } from '/home/user/Sloths-Adventure-/src/game/goals.ts';
import { KIT_FRAMES } from '/home/user/Sloths-Adventure-/src/game/kitAtlasData.ts';
const N = Number(process.argv[2] ?? 16);
const [SI, SN] = (process.argv[3] ?? '0/1').split('/').map(Number);
const W1 = { w: 443, h: 368 };
// inventory footing (src/game/art/inventory/*.json, the '<kit>#perch' rows); kit 1 = props-atlas#perch
const FOOT: Record<number, { wy: number; x0: number; x1: number }> = {
  1: { wy: 72, x0: 2, x1: 149 }, 2: { wy: 252, x0: 7, x1: 352 }, 3: { wy: 3, x0: 67, x1: 177 }, 4: { wy: 144, x0: 101, x1: 251 },
  6: { wy: 154, x0: 9, x1: 253 }, 7: { wy: 170, x0: 145, x1: 381 }, 8: { wy: 9, x0: 33, x1: 169 }, 9: { wy: 10, x0: 76, x1: 233 }, 10: { wy: 97, x0: 1, x1: 240 },
};
const rows: string[] = [];
for (const c of generateAllLevels().filter((c: any) => !c.secret && String(c.id).startsWith(process.env.WORLD ?? '8-')).filter((_: any, i: number) => i % SN === SI)) {
  const world = Number(String(c.id).split('-')[0]);
  const kit = (KIT_FRAMES as any)[world]?.perch ? world : 1;
  const f = kit === 1 ? W1 : (KIT_FRAMES as any)[world].perch;
  const ft = FOOT[kit];
  for (const setting of ['normal', 'easy'] as const) for (let v = 1; v <= N; v++) {
    setLayoutVariant(v);
    let st: any;
    try { st = setting === 'easy' ? easyStage(withGoals(generateStage({ ...c, unlocked: true }, 'easy'))) : withGoals(generateStage({ ...c, unlocked: true }, 'normal')); }
    catch { setLayoutVariant(null); continue; }
    setLayoutVariant(null);
    const platforms = st.platforms ?? [], vines = st.vines ?? [];
    const tops = vines.filter((v: any) => v.vineType === 'tree_climb' && !v.rope && !v.pair && !v.field);
    for (const p of platforms) {
      if (p.push || p.art || p.height >= 50 || p.style !== 'branch') continue; // (own-kit thin pieces of other styles: listed separately below)
      const trunk = tops.find((t: any) => t.x >= p.x && t.x <= p.x + p.width && Math.abs(t.topY + 2 - p.y) < 4);
      if (!trunk || p.width > 220 || p.type === 'fragile') continue;
      const w = Math.max(120, p.x + p.width - trunk.x + 70), h = (w * f.h) / f.w, k = w / f.w, left = trunk.x - w * 0.2;
      const walk = p.y - h * 0.42 + ft.wy * k;
      console.log([c.id, setting, v, world, kit, p.id, p.x, p.x + p.width, p.y, trunk.x, Math.round(w), Math.round(h), (walk - p.y).toFixed(1), Math.round(left + ft.x0 * k), Math.round(left + ft.x1 * k)].join('\t'));
    }
    // own-kit thin non-branch pieces at a trunk top also go through drawPerchArt (protoArt.ts 2289: ownKit() && thinKit(p))
    if (world !== 1) for (const p of platforms) {
      if (p.style === 'branch' || p.push || p.art || p.height >= 50 || p.lily || p.soil || p.type === 'drift' || p.type === 'bouncy') continue;
      if (p.style === 'fungus_shelf' || p.style === 'roost_branch') continue;
      const trunk = tops.find((t: any) => t.x >= p.x && t.x <= p.x + p.width && Math.abs(t.topY + 2 - p.y) < 4);
      if (!trunk || p.width > 220 || p.type === 'fragile') continue;
      console.log(['THIN', c.id, setting, v, p.style, p.id, p.x, p.y].join('\t'));
    }
  }
  process.stderr.write(c.id + ' ');
}
if (SI === 0) console.log('id\tsetting\tlayout\tworld\tkit\tpiece\tx0\tx1\ty\ttrunkX\tw\th\twalkOffset\tspanL\tspanR');
for (const r of rows) console.log(r);
console.log('EXIT 0');
