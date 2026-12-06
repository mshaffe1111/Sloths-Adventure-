// ENG-31FIX probe (needs the TEMP __towerDump hook): the first listed 3-1 entry whose NORMAL build's tower input lays clean on Normal with
// no rule-4d run-on and clean on Easy WITH one (towerWallNormal.test.ts's shape, its own wallRunOns), as dumped and mirrored -> <out>
import fs from 'node:fs';
import '../../../../src/game/headlessDom.ts';
import { buildListed, listedEntries } from '../../../../tools/engine/libstage.ts';
import { openEnds, TOWER, towerCatches } from '../../../../src/game/gen2/tower.ts';
const [from, to, out] = [Number(process.argv[2]), Number(process.argv[3]), process.argv[4]];
const mirror = (d: any) => ({ ...d, platforms: d.platforms.map((p: any) => ({ ...p, x: d.width - p.x - p.width })), vines: d.vines.map((v: any) => ({ ...v, x: d.width - v.x })), gaps: d.gaps.map((g: any) => ({ ...g, x0: d.width - g.x1, x1: d.width - g.x0 })), keepOut: d.keepOut.map((k: any) => ({ ...k, x0: d.width - k.x1, x1: d.width - k.x0 })) });
const lay = (d: any, setting: 'normal' | 'easy') => { const lv = new Map(d.platforms.map((p: any, k: number) => [p.id, d.levels[k]])); const sealed = new Set(d.sealed); return towerCatches('down', d.platforms, d.vines, d.floorY, d.width, d.gaps, (p: any) => (lv.get(p.id) as number) ?? 0, (p: any) => sealed.has(p.id), d.keepOut, d.turns, setting); };
const wallRunOns = (d: any, cs: readonly any[]) => cs.filter((c) => {
  const left = c.x <= 0, right = c.x + c.w >= d.width;
  if (left === right || c.into?.length) return false;
  const len = left ? c.x + c.w : d.width - c.x;
  if (len > TOWER.catchW) return false;
  const inner = left ? c.x + c.w : c.x;
  const wood: any[] = [...d.platforms, ...cs.filter((o) => o !== c).map((o, k) => ({ id: -1 - k, x: o.x, y: o.y, width: o.w, height: 24, type: 'solid' }))];
  return wood.some((w) => {
    if (w.y !== c.y || Math.abs((left ? w.x : w.x + w.width) - inner) > 2) return false;
    const end = openEnds([w], d.floorY, TOWER.see, d.width).find((o) => (left ? o.x < w.x : o.x > w.x + w.width));
    return !!end && (left ? end.x >= TOWER.wall + 40 : end.x <= d.width - TOWER.wall - 40);
  });
});
let tried = 0;
for (let i = from; i < Math.min(to, listedEntries('3-1').length); i++) {
  const dump: any[] = ((globalThis as any).__towerDump = []);
  let st: any;
  try { st = buildListed('3-1', i, 'normal'); } catch { continue; }
  (globalThis as any).__towerDump = undefined;
  const key = (p: any) => `${Math.round(p.x)},${Math.round(p.y)},${Math.round(p.width)}`;
  const have = new Set(st.platforms.map(key));
  const q = dump.filter((x) => x.setting === 'normal').map((x) => ({ x, n: x.platforms.filter((p: any) => have.has(key(p))).length })).sort((a, b) => b.n - a.n)[0]?.x;
  if (!q) continue;
  tried++;
  let ok = true; const notes: string[] = [];
  for (const [name, d] of [['as dumped', q], ['mirrored', mirror(q)]] as const) {
    try { const n = lay(d, 'normal'), e = lay(d, 'easy'); const onE = wallRunOns(d, e), onN = wallRunOns(d, n); notes.push(`${name}: easy 4d ${onE.length}, normal 4d ${onN.length}`); if (!onE.length || onN.length) ok = false; } catch (x) { ok = false; notes.push(`${name}: THROWS ${String((x as Error).message).slice(0, 70)}`); }
  }
  console.log(`entry ${i} seed ${st.gen2.seed}: ${notes.join('; ')}${ok ? '  <== FITS' : ''}`);
  if (ok) { const { flow: _f, setting: _s, ...rest } = q; fs.writeFileSync(out, JSON.stringify({ ...rest, gaps: rest.gaps.map((g: any) => ({ x0: g.x0, x1: g.x1, y: g.y })), from: `3-1 list entry ${i} (Normal build), t-eng-31fix d2f285f59: the towerCatches call of the built stage` })); console.log(`FIND4D counts: ${tried} listed Normal builds tried, entry ${i} dumped -> ${out}`); process.exit(0); }
}
console.log(`FIND4D counts: ${tried} listed Normal builds tried, none fits`);
process.exit(1);
