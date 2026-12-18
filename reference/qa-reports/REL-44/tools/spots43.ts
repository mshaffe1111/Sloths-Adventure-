// REL-44 (12-17, for freeze 4): 4-3's fern fronds and mist stands, read off the generated stage at the checked-out head (recording only), as the
// x spans pagebot44.mjs films (PB_SHOT_X): each frond from its spot to the far end of the bridge it unrolls into; each mist stand from its spot
// to the far end of the last ledge it hides. Run from the checkout under test: npx tsx reference/qa-reports/REL-44/tools/spots43.ts [setting] [stage] [page layout, 1]
// (stage: 4-3 by default; 4-6 and 4-9 for their mist stands, the lead 8:16 PM: the fix reaches every mist)
import '../../../../src/game/headlessDom.ts';
import { generateAllLevels } from '../../../../src/game/worldsData.ts';
import { generateStage, setLayoutVariant } from '../../../../src/game/stageGenerator.ts';
const setting = (process.argv[2] ?? 'normal') as 'normal';
const stage = process.argv[3] ?? '4-3';
const c = generateAllLevels().find((l) => l.id === stage)!;
// (the page's ?layout=N is variant |N|+1, stageGenerator.ts rollLayoutVariant; the plays load layout=1, so variant 2 by default: a
//  generated stage (4-6, 4-9) differs by layout; my first 4-9 numbers came off the default layout and missed the page's stand, 8:31 PM)
const pageLayout = Number(process.argv[4] ?? 1);
setLayoutVariant(Math.abs(pageLayout | 0) + 1);
const st: any = generateStage({ ...c, unlocked: true }, setting);
const plat = (id: number) => st.platforms.find((p: any) => p.id === id);
const spans: string[] = [];
for (const s of st.proto?.w4?.patience ?? []) {
  if (s.kind === 'frond') {
    const p = plat(s.platformId);
    const a = Math.round(Math.min(s.x0, p?.x ?? s.x0) - 60), b = Math.round(Math.max(s.x1, p ? p.x + p.width : s.x1) + 60);
    console.log(JSON.stringify({ kind: 'frond', id: s.id, x0: s.x0, x1: s.x1, dir: s.dir, bridge: p && { x: p.x, w: p.width, y: p.y, art: p.art }, span: `${a}-${b}` }));
    spans.push(`${a}-${b}`);
  } else if (s.kind === 'mist') {
    const ls = (s.hides ?? []).map(plat).filter(Boolean);
    const b = Math.round(Math.max(s.x1, ...ls.map((p: any) => p.x + p.width)) + 120);
    console.log(JSON.stringify({ kind: 'mist', id: s.id, x0: s.x0, x1: s.x1, y: s.y, fill: s.fill, ledges: ls.map((p: any) => ({ x: p.x, w: p.width, y: p.y })), area: s.area, span: `${Math.round(s.x0 - 60)}-${b}` }));
    spans.push(`${Math.round(s.x0 - 60)}-${b}`);
  }
}
console.log('PB_SHOT_X=' + spans.join(','));
