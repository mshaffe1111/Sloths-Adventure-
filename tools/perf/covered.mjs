/**
 * What ONE spot's frame draws and then covers (ENG-47DRAW), from a draw check run played with PERF_COVER=1 (run.mjs: each drawImage onto
 * the game's canvas left out in turn and the frame compared with the whole one, pixel for pixel):
 *
 *   PERF_COVER=1 PERF_SPOT_AT=2350:1400 DRAWCHECK_SCENARIOS=4-42 node tools/perf/drawcheck.mjs   (prints "raw results in <dir>")
 *   node tools/perf/covered.mjs <dir> <scenario> <port|land> [spot]
 *
 * Per call site: its draws, its area on screen in screens (device px / the canvas), the pixels it changes (screens) and the share of its
 * area it changes. A site that changes far less than it covers draws what is never seen (covered by later draws, or clear).
 */
import fs from 'node:fs';
import path from 'node:path';

const [dir, scen, orient, spotArg] = process.argv.slice(2);
if (!dir || !scen || !orient) { console.error('usage: node tools/perf/covered.mjs <results dir> <scenario> <port|land> [spot]'); process.exit(2); }
const { results } = JSON.parse(fs.readFileSync(path.join(dir, `${orient}.json`), 'utf8'));
const r = results.find((x) => x.scenario === scen);
if (!r) { console.error(`no ${scen} in ${orient}.json`); process.exit(2); }
for (let si = 0; si < r.spots.length; si++) {
  if (spotArg !== undefined && Number(spotArg) !== si) continue;
  const sp = r.spots[si];
  if (!sp.cover) { console.error('this run has no cover rows: play it with PERF_COVER=1'); process.exit(2); }
  const { W, H, control, rows } = sp.cover, px = W * H;
  console.log(`${scen} ${orient} spot ${si} (x ${sp.x}, y ${sp.y}, camera ${sp.cam}): ${rows.length} draws, control ${control} (the frame drawn twice: must be 0)`);
  const by = new Map();
  for (const w of rows) {
    const k = w.site.replace(/:\d+$/, '') === w.site ? w.site : w.site;
    const s = by.get(k) || { n: 0, area: 0, changed: 0, sizes: new Set() };
    s.n++; s.area += w.area; s.changed += w.changed; s.sizes.add(`${w.w}x${w.h}`);
    by.set(k, s);
  }
  const list = [...by.entries()].sort((a, b) => b[1].area - a[1].area);
  let tA = 0, tC = 0;
  for (const [site, s] of list) {
    tA += s.area; tC += s.changed;
    console.log(`  ${(s.area / px).toFixed(3)} screens drawn  ${(s.changed / px).toFixed(3)} changed  (${s.area ? Math.round((100 * s.changed) / s.area) : 0}%)  ${s.n} draws  ${site}  [${[...s.sizes].slice(0, 4).join(' ')}]`);
  }
  console.log(`  total ${(tA / px).toFixed(3)} screens drawn, ${(tC / px).toFixed(3)} changed by leaving one out`);
  if (sp.cover.cost) {
    const c = sp.cover.cost;
    console.log(`  the frame's time (ms, median, flushed): ${c.base.toFixed(2)} (again at the end ${c.base2.toFixed(2)}); each site's draws left out saves:`);
    for (const q of c.sites.slice().sort((a, b) => b.ms - a.ms)) console.log(`    ${q.ms.toFixed(2).padStart(7)} ms  ${(by.get(q.site)?.area / px || 0).toFixed(3)} screens  ${q.site}`);
  }
  if (sp.cover.groups) {
    console.log('  each site left out whole (its draws together):');
    for (const g of sp.cover.groups.slice().sort((a, b) => (by.get(b.site)?.area || 0) - (by.get(a.site)?.area || 0))) {
      const s = by.get(g.site);
      console.log(`    ${(s.area / px).toFixed(3)} drawn  ${(g.changed / px).toFixed(3)} changed  (${s.area ? Math.round((100 * g.changed) / s.area) : 0}%)  box ${g.bbox ? g.bbox.join(',') : '-'} of ${W}x${H}  ${g.site}`);
    }
  }
}
