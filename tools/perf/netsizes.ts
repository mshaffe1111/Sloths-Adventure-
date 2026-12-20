/**
 * The nets of every stage, both settings, and the bytes of each net's bake (ENG-FALLFRAME): at world size (1 px a world px, the old bake)
 * and at a device scale k (dpr x zoom, the new one). `npx tsx tools/perf/netsizes.ts [k,k..]`. Prints the largest per stage.
 */
import '../../src/game/headlessDom.ts';
import { generateStage } from '../../src/game/stageGenerator.ts';
import { generateAllLevels } from '../../src/game/worldsData.ts';
import { NET_BAKE_PAD } from '../../src/game/netArt.ts';

const ks = (process.argv[2] ?? '1').split(',').map(Number);
const levels = generateAllLevels();
for (const cfg of levels) {
  for (const s of ['easy', 'normal'] as const) {
    let st: { nets?: Array<{ x0: number; x1: number; top: number; bottom: number }> };
    try { st = generateStage(cfg, s) as typeof st; } catch { continue; }
    const nets = st.nets ?? [];
    if (!nets.length) continue;
    const big = nets.map((n) => ({ w: n.x1 - n.x0 + NET_BAKE_PAD * 2, h: n.bottom - n.top + NET_BAKE_PAD * 2 })).sort((a, b) => b.w * b.h - a.w * a.h)[0];
    const row = ks.map((k) => { const w = Math.ceil(big.w * k), h = Math.ceil(big.h * k); return `k ${k}: ${w}x${h} ${(w * h * 4 / 2 ** 20).toFixed(2)} MiB`; });
    console.log(`${cfg.id} ${s}: ${nets.length} nets; largest box ${big.w}x${big.h} world; ${row.join('; ')}`);
  }
}
// the total, every net of 4-5 baked at world size (the old bake keeps every net it has drawn)
for (const cfg of levels.filter((c) => (process.argv[3] ?? '4-5').split(',').includes(c.id))) {
  const st = generateStage(cfg, 'normal') as { nets?: Array<{ x0: number; x1: number; top: number; bottom: number }> };
  const all = (st.nets ?? []).map((n) => (n.x1 - n.x0 + NET_BAKE_PAD * 2) * (n.bottom - n.top + NET_BAKE_PAD * 2) * 4);
  console.log(`${cfg.id} normal: every net baked at world size ${(all.reduce((a, b) => a + b, 0) / 2 ** 20).toFixed(2)} MiB; sizes ${(st.nets ?? []).map((n) => `${n.x1 - n.x0}x${n.bottom - n.top}`).join(' ')}`);
}
